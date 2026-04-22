import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { detectBreed, generateBabyImages } from '@/lib/replicate'
import { uploadToR2 } from '@/lib/r2'
import { randomUUID } from 'crypto'
import { z } from 'zod'
import type { Species } from '@/types'

const GenerateSchema = z.object({
  imageUrl: z.string().url(),
  petName: z.string().max(50).optional(),
  species: z.enum(['dog', 'cat', 'rabbit', 'hamster', 'other']).optional(),
  breed: z.string().max(100).optional(),
})

const GENERATION_COST = 1

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })
  }

  const body = await request.json()
  const parsed = GenerateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 })
  }

  const { imageUrl, petName, species: inputSpecies, breed: inputBreed } = parsed.data

  const adminClient = await createAdminClient()
  const { data: profile } = await adminClient
    .from('users')
    .select('credits_balance')
    .eq('id', user.id)
    .single()

  if (!profile || profile.credits_balance < GENERATION_COST) {
    return NextResponse.json({ error: '크레딧이 부족합니다.' }, { status: 402 })
  }

  const generationId = randomUUID()

  await adminClient.from('generations').insert({
    id: generationId,
    user_id: user.id,
    pet_name: petName ?? null,
    species: inputSpecies ?? 'other',
    breed: inputBreed ?? null,
    original_url: imageUrl,
    result_urls: [],
    status: 'processing',
    cost_credits: GENERATION_COST,
  })

  await adminClient.rpc('deduct_credits', {
    p_user_id: user.id,
    p_amount: GENERATION_COST,
    p_ref_id: generationId,
  })

  try {
    let species: Species = inputSpecies ?? 'other'
    let breed = inputBreed ?? 'Unknown'

    if (!inputSpecies) {
      const detected = await detectBreed(imageUrl)
      species = detected.species
      breed = detected.breed
    }

    const resultUrls = await generateBabyImages(imageUrl, species, breed)

    const savedUrls: string[] = []
    for (const url of resultUrls) {
      const res = await fetch(url)
      const buffer = Buffer.from(await res.arrayBuffer())
      const key = `results/${user.id}/${generationId}/${randomUUID()}.webp`
      const savedUrl = await uploadToR2(key, buffer, 'image/webp')
      savedUrls.push(savedUrl)
    }

    await adminClient
      .from('generations')
      .update({ result_urls: savedUrls, status: 'completed', species, breed })
      .eq('id', generationId)

    return NextResponse.json({ generationId, resultUrls: savedUrls, species, breed })
  } catch (error) {
    await adminClient
      .from('generations')
      .update({ status: 'failed' })
      .eq('id', generationId)

    await adminClient.rpc('refund_credits', {
      p_user_id: user.id,
      p_amount: GENERATION_COST,
      p_ref_id: generationId,
    })

    console.error('Generation failed:', error)
    return NextResponse.json({ error: '이미지 생성에 실패했습니다. 크레딧이 환불되었습니다.' }, { status: 500 })
  }
}
