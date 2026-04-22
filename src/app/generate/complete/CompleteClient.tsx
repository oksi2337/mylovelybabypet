'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, Mail, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react'

interface Props {
  paymentKey: string
  orderId: string
  amount: number
}

type Status = 'generating' | 'done' | 'error'

export default function CompleteClient({ paymentKey, orderId, amount }: Props) {
  const [status, setStatus] = useState<Status>('generating')
  const [resultUrls, setResultUrls] = useState<string[]>([])
  const [token, setToken] = useState<string | null>(null)
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [email, setEmail] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [emailLoading, setEmailLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const called = useRef(false)

  useEffect(() => {
    if (called.current) return
    called.current = true

    fetch('/api/payment/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setErrorMsg(data.error)
          setStatus('error')
        } else {
          setResultUrls(data.resultUrls)
          setToken(data.token)
          setStatus('done')
        }
      })
      .catch(() => {
        setErrorMsg('네트워크 오류가 발생했습니다.')
        setStatus('error')
      })
  }, [paymentKey, orderId, amount])

  const handleSendEmail = async () => {
    if (!token || !email) return
    setEmailLoading(true)
    const res = await fetch('/api/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, email }),
    })
    setEmailLoading(false)
    if (res.ok) {
      setEmailSent(true)
    }
  }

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
          {/* 생성 중 */}
          {status === 'generating' && (
            <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-5 py-20">
              <div className="relative">
                <div className="h-20 w-20 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
                <span className="absolute inset-0 flex items-center justify-center text-2xl">🐾</span>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-gray-800">아기 모습을 만들고 있어요...</p>
                <p className="mt-1 text-sm text-gray-500">보통 30~60초 정도 걸려요. 잠시만 기다려 주세요.</p>
              </div>
            </motion.div>
          )}

          {/* 오류 */}
          {status === 'error' && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl bg-white p-8 shadow-sm text-center">
              <AlertCircle className="mx-auto mb-3 h-12 w-12 text-red-400" />
              <h2 className="text-lg font-bold text-gray-900">생성에 실패했습니다</h2>
              <p className="mt-2 text-sm text-gray-500">{errorMsg}</p>
              <p className="mt-1 text-sm text-gray-400">결제는 완료되었습니다. 환불 문의: support@babypet.kr</p>
              <a href="/generate" className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600">
                <RefreshCw className="h-4 w-4" />
                다시 시도하기
              </a>
            </motion.div>
          )}

          {/* 결과 */}
          {status === 'done' && (
            <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  <span className="text-sm font-semibold">아기 모습 3장이 완성됐어요!</span>
                </div>

                {/* 메인 이미지 */}
                <div className="overflow-hidden rounded-xl">
                  <img
                    src={resultUrls[selectedIdx]}
                    alt={`아기 모습 ${selectedIdx + 1}`}
                    className="h-72 w-full object-cover"
                  />
                </div>

                {/* 썸네일 선택 */}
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

                {/* 다운로드 */}
                <div className="mt-4 flex gap-2.5">
                  <a
                    href={resultUrls[selectedIdx]}
                    download={`babypet-${selectedIdx + 1}.webp`}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-500 py-3 text-sm font-bold text-white hover:bg-orange-600"
                  >
                    <Download className="h-4 w-4" />
                    HD 다운로드
                  </a>
                  <a
                    href="/generate"
                    className="flex flex-1 items-center justify-center rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
                  >
                    새 사진 만들기
                  </a>
                </div>
              </div>

              {/* 이메일 재다운로드 */}
              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <p className="text-sm font-semibold text-gray-700">이메일로 다시 받기</p>
                </div>
                {emailSent ? (
                  <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2.5 text-sm text-green-700">
                    <CheckCircle className="h-4 w-4" />
                    전송 완료! 이메일함을 확인해주세요.
                  </div>
                ) : (
                  <>
                    <p className="mb-3 text-xs text-gray-500">
                      지금 브라우저를 닫아도 7일 이내에 이메일로 다시 다운로드할 수 있어요.
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="이메일 주소 입력"
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
                      />
                      <button
                        onClick={handleSendEmail}
                        disabled={emailLoading || !email}
                        className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700 disabled:opacity-50"
                      >
                        {emailLoading ? '전송 중...' : '전송'}
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* 기부 메시지 */}
              <div className="rounded-2xl bg-green-50 px-5 py-4 text-center text-sm text-green-700">
                🏠 이번 결제의 5%가 유기동물 보호단체에 기부됩니다. 함께해 주셔서 감사해요.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  )
}
