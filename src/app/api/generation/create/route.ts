import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getPresignedUploadUrl } from '@/lib/r2'
import { randomUUID } from 'crypto'
import { z } from 'zod'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const Schema = z.object({
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  fileSize: z.number().max(10 * 1024 * 1024),
  species: z.enum(['dog', 'cat', 'rabbit', 'hamster', 'other']),
  breed: z.string().max(100).optional(),
  petName: z.string().max(50).optional(),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = Schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 })
  }

  const { contentType, species, breed, petName } = parsed.data
  const ext = contentType.split('/')[1]
  const fileKey = `originals/${randomUUID()}.${ext}`

  const [presignedUrl, { data: generation }] = await Promise.all([
    getPresignedUploadUrl(fileKey, contentType),
    supabase
      .from('generations')
      .insert({
        original_url: `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${fileKey}`,
        species,
        breed: breed ?? null,
        pet_name: petName ?? null,
        status: 'pending',
      })
      .select('id')
      .single(),
  ])

  if (!generation) {
    return NextResponse.json({ error: '생성 기록 저장에 실패했습니다.' }, { status: 500 })
  }

  return NextResponse.json({ generationId: generation.id, presignedUrl })
}
