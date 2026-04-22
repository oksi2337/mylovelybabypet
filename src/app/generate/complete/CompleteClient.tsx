'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, AlertCircle, RefreshCw, CheckCircle } from 'lucide-react'

interface Props {
  paymentKey: string
  orderId: string
  amount: number
}

type Status = 'generating' | 'done' | 'error'

export default function CompleteClient({ paymentKey, orderId, amount }: Props) {
  const [status, setStatus] = useState<Status>('generating')
  const [resultUrls, setResultUrls] = useState<string[]>([])
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')
  const called = useRef(false)

  useEffect(() => {
    if (called.current) return
    called.current = true

    const stored = sessionStorage.getItem(`babypet_${orderId}`)
    if (!stored) {
      setErrorMsg('이미지 정보를 찾을 수 없습니다. 다시 시도해 주세요.')
      setStatus('error')
      return
    }

    const { imageBase64, species, breed } = JSON.parse(stored)

    fetch('/api/payment/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentKey, orderId, amount, imageBase64, species, breed }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setErrorMsg(data.error)
          setStatus('error')
        } else {
          setResultUrls(data.resultUrls)
          setStatus('done')
          sessionStorage.removeItem(`babypet_${orderId}`)
        }
      })
      .catch(() => {
        setErrorMsg('네트워크 오류가 발생했습니다.')
        setStatus('error')
      })
  }, [paymentKey, orderId, amount])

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

      <div className="mx-auto max-w-2xl px-5 py-12">
        <AnimatePresence mode="wait">
          {status === 'generating' && (
            <motion.div key="gen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-5 py-20">
              <div className="relative">
                <div className="h-20 w-20 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
                <span className="absolute inset-0 flex items-center justify-center text-2xl">🐾</span>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-gray-800">아기 모습을 만들고 있어요...</p>
                <p className="mt-1 text-sm text-gray-500">보통 30~60초 정도 걸려요.</p>
              </div>
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl bg-white p-8 shadow-sm text-center">
              <AlertCircle className="mx-auto mb-3 h-12 w-12 text-red-400" />
              <h2 className="text-lg font-bold text-gray-900">생성에 실패했습니다</h2>
              <p className="mt-2 text-sm text-gray-500">{errorMsg}</p>
              <p className="mt-1 text-sm text-gray-400">결제 문의: support@babypet.kr</p>
              <a href="/generate" className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600">
                <RefreshCw className="h-4 w-4" />
                다시 시도하기
              </a>
            </motion.div>
          )}

          {status === 'done' && (
            <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  <span className="text-sm font-semibold">아기 모습 3장이 완성됐어요!</span>
                </div>

                <div className="overflow-hidden rounded-xl">
                  <img
                    src={resultUrls[selectedIdx]}
                    alt={`아기 모습 ${selectedIdx + 1}`}
                    className="h-72 w-full object-cover"
                  />
                </div>

                <div className="mt-3 flex gap-2">
                  {resultUrls.map((url, i) => (
                    <button key={i} onClick={() => setSelectedIdx(i)}>
                      <img
                        src={url}
                        alt={`결과 ${i + 1}`}
                        className={`h-16 w-16 rounded-lg object-cover ring-2 transition-all
                          ${selectedIdx === i ? 'ring-orange-500' : 'ring-transparent opacity-60 hover:opacity-100'}`}
                      />
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex gap-2.5">
                  <a
                    href={resultUrls[selectedIdx]}
                    download={`babypet-${selectedIdx + 1}.jpg`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-500 py-3 text-sm font-bold text-white hover:bg-orange-600"
                  >
                    <Download className="h-4 w-4" />
                    다운로드
                  </a>
                  <a href="/generate" className="flex flex-1 items-center justify-center rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50">
                    새 사진 만들기
                  </a>
                </div>
              </div>

              <div className="rounded-2xl bg-green-50 px-5 py-4 text-center text-sm text-green-700">
                🏠 이번 결제의 5%가 유기동물 보호단체에 기부됩니다. 감사해요.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  )
}
