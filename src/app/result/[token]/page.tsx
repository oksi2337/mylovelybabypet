import type { Metadata } from 'next'

export const metadata: Metadata = { title: '준비 중 | BabyPet' }

export default function ResultPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 text-center px-5">
      <span className="text-5xl">🐾</span>
      <h1 className="text-xl font-bold text-gray-800">이메일 재다운로드 기능은 준비 중이에요</h1>
      <p className="text-sm text-gray-500">곧 업데이트될 예정입니다.</p>
      <a href="/generate" className="mt-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600">
        새 사진 만들기
      </a>
    </main>
  )
}
