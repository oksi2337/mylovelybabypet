import { NextRequest, NextResponse } from 'next/server'
import { confirmTossPayment, GENERATION_PRICE } from '@/lib/toss'
import { generateBabyImages } from '@/lib/replicate'
import { z } from 'zod'
import type { Species } from '@/types'

export const maxDuration = 60

const Schema = z.object({
  paymentKey: z.string(),
  orderId: z.string().uuid(),
  amount: z.number(),
  imageBase64: z.string().min(100),
  species: z.enum(['dog', 'cat', 'rabbit', 'hamster', 'other']),
  breed: z.string().max(100).optional(),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = Schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 })
  }

  const { paymentKey, orderId, amount, imageBase64, species, breed } = parsed.data

  if (amount !== GENERATION_PRICE) {
    return NextResponse.json({ error: '결제 금액이 올바르지 않습니다.' }, { status: 400 })
  }

  await confirmTossPayment(paymentKey, orderId, amount)

  const resultUrls = await generateBabyImages(imageBase64, species as Species, breed ?? 'Unknown')

  return NextResponse.json({ resultUrls })
}
