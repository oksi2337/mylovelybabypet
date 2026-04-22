const TOSS_SECRET_KEY = process.env.TOSS_SECRET_KEY!

export async function confirmTossPayment(paymentKey: string, orderId: string, amount: number) {
  const response = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${TOSS_SECRET_KEY}:`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ paymentKey, orderId, amount }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message ?? '결제 확인에 실패했습니다.')
  }

  return data
}

export { GENERATION_PRICE } from '@/lib/toss-client'
