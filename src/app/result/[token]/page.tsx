import { createClient } from '@supabase/supabase-js'
import { Download } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '아기 모습 다운로드 | BabyPet' }

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export default async function ResultPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params

  const { data: generation } = await supabase
    .from('generations')
    .select('result_urls, status, expires_at, pet_name')
    .eq('token', token)
    .eq('status', 'completed')
    .gt('expires_at', new Date().toISOString())
    .single()

  if (!generation) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 text-center px-5">
        <span className="text-5xl">🐾</span>
        <h1 className="text-xl font-bold text-gray-800">링크가 만료되었거나 존재하지 않아요</h1>
        <p className="text-sm text-gray-500">다운로드 링크는 발급 후 7일간 유효합니다.</p>
        <a href="/generate" className="mt-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600">
          새로 만들기
        </a>
      </main>
    )
  }

  const { result_urls, pet_name } = generation

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-2xl items-center px-5 py-3">
          <a href="/" className="flex items-center gap-1.5">
            <span className="text-xl">🐾</span>
            <span className="font-bold text-gray-900">BabyPet</span>
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-5 py-10">
        <h1 className="mb-1.5 text-xl font-extrabold text-gray-900">
          {pet_name ? `${pet_name}의 아기 시절` : '아기 시절 모습'}
        </h1>
        <p className="mb-6 text-sm text-gray-500">3장 모두 다운로드할 수 있어요.</p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {(result_urls as string[]).map((url, i) => (
            <div key={i} className="overflow-hidden rounded-xl bg-white shadow-sm">
              <img src={url} alt={`아기 모습 ${i + 1}`} className="h-52 w-full object-cover sm:h-40" />
              <div className="p-3">
                <a
                  href={url}
                  download={`babypet-${i + 1}.webp`}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-orange-500 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                >
                  <Download className="h-3.5 w-3.5" />
                  다운로드
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl bg-green-50 px-5 py-4 text-center text-sm text-green-700">
          🏠 이번 결제의 5%가 유기동물 보호단체에 기부됩니다. 함께해 주셔서 감사해요.
        </div>
      </div>
    </main>
  )
}
