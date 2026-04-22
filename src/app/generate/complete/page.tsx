import type { Metadata } from 'next'
import CompleteClient from './CompleteClient'

export const metadata: Metadata = { title: '생성 중... | BabyPet' }

export default async function CompletePage({
  searchParams,
}: {
  searchParams: Promise<{ paymentKey?: string; orderId?: string; amount?: string }>
}) {
  const { paymentKey, orderId, amount } = await searchParams

  if (!paymentKey || !orderId || !amount) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">잘못된 접근입니다.</p>
      </main>
    )
  }

  return (
    <CompleteClient
      paymentKey={paymentKey}
      orderId={orderId}
      amount={Number(amount)}
    />
  )
}
