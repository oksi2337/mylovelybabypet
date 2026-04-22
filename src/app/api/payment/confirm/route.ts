import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { confirmTossPayment, GENERATION_PRICE } from '@/lib/toss'
import { generateBabyImages } from '@/lib/replicate'
import { uploadToR2 } from '@/lib/r2'
import { randomUUID } from 'crypto'
import { z } from 'zod'
import type { Species } from '@/types'

export const maxDuration = 60

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const Schema = z.object({
  paymentKey: z.string(),
  orderId: z.string().uuid(),
  amount: z.number(),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = Schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 })
  }

  const { paymentKey, orderId, amount } = parsed.data

  if (amount !== GENERATION_PRICE) {
    return NextResponse.json({ error: '결제 금액이 올바르지 않습니다.' }, { status: 400 })
  }

  const { data: generation } = await supabase
    .from('generations')
    .select('*')
    .eq('id', orderId)
    .eq('status', 'pending')
    .single()

  if (!generation) {
    return NextResponse.json({ error: '유효하지 않은 주문입니다.' }, { status: 404 })
  }

  // 토스 결제 확인
  await confirmTossPayment(paymentKey, orderId, amount)

  await supabase
    .from('generations')
    .update({ status: 'processing', payment_key: paymentKey, payment_amount: amount })
    .eq('id', orderId)

  try {
    const resultUrls = await generateBabyImages(
      generation.original_url,
      generation.species as Species,
      generation.breed ?? 'Unknown'
    )

    const savedUrls: string[] = []
    for (const url of resultUrls) {
      const res = await fetch(url)
      const buffer = Buffer.from(await res.arrayBuffer())
      const key = `results/${orderId}/${randomUUID()}.webp`
      const savedUrl = await uploadToR2(key, buffer, 'image/webp')
      savedUrls.push(savedUrl)
    }

    await supabase
      .from('generations')
      .update({ result_urls: savedUrls, status: 'completed' })
      .eq('id', orderId)

    const { data: updated } = await supabase
      .from('generations')
      .select('token')
      .eq('id', orderId)
      .single()

    return NextResponse.json({ resultUrls: savedUrls, token: updated?.token })
  } catch (error) {
    await supabase.from('generations').update({ status: 'failed' }).eq('id', orderId)
    console.error('Generation failed:', error)
    return NextResponse.json({ error: '이미지 생성에 실패했습니다. 고객센터로 문의해주세요.' }, { status: 500 })
  }
}
