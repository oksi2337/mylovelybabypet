import { Heart } from 'lucide-react'
import type { Metadata } from 'next'
import GenerateClient from './GenerateClient'

export const metadata: Metadata = { title: '아기 모습 생성 | BabyPet' }

export default function GeneratePage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-5 py-3">
          <a href="/" className="flex items-center gap-1.5">
            <span className="text-xl">🐾</span>
            <span className="font-bold text-gray-900">BabyPet</span>
          </a>
          <div className="flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
            <Heart className="h-3 w-3" />
            수익 5% 기부 중
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-5 py-10">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-extrabold text-gray-900">아기 시절 모습 만들기</h1>
          <p className="mt-1.5 text-sm text-gray-500">
            사진 업로드 → 결제 → AI 생성 · 로그인 없이 바로 사용
          </p>
        </div>
        <GenerateClient />
      </div>
    </main>
  )
}
