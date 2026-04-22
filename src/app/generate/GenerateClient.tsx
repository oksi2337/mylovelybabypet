'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CreditCard, ChevronRight } from 'lucide-react'
import { loadTossPayments } from '@tosspayments/payment-sdk'
import UploadZone from '@/components/upload/UploadZone'
import SpeciesSelector from '@/components/generate/SpeciesSelector'
import type { Species } from '@/types'
import { GENERATION_PRICE } from '@/lib/toss-client'

type Step = 'upload' | 'configure'

function compressImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const MAX = 1024
      let { width, height } = img
      if (width > MAX || height > MAX) {
        if (width > height) { height = Math.round((height / width) * MAX); width = MAX }
        else { width = Math.round((width / height) * MAX); height = MAX }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.src = url
  })
}

export default function GenerateClient() {
  const [step, setStep] = useState<Step>('upload')
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [species, setSpecies] = useState<Species>('dog')
  const [breed, setBreed] = useState('')
  const [petName, setPetName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleUpload = (uploadedFile: File, preview: string) => {
    setFile(uploadedFile)
    setPreviewUrl(preview)
    setStep('configure')
  }

  const handlePay = async () => {
    if (!file) return
    setLoading(true)
    setError(null)

    try {
      const imageBase64 = await compressImage(file)
      const orderId = crypto.randomUUID()

      sessionStorage.setItem(`babypet_${orderId}`, JSON.stringify({
        imageBase64,
        species,
        breed: breed || '',
        petName: petName || '',
      }))

      const tossPayments = await loadTossPayments(process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!)
      await tossPayments.requestPayment('카드', {
        amount: GENERATION_PRICE,
        orderId,
        orderName: 'BabyPet 아기 모습 생성 (3장)',
        successUrl: `${window.location.origin}/generate/complete`,
        failUrl: `${window.location.origin}/generate?error=payment_failed`,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.')
      setLoading(false)
    }
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <AnimatePresence mode="wait">
        {step === 'upload' && (
          <motion.div key="upload" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <UploadZone onUpload={handleUpload} />
          </motion.div>
        )}

        {step === 'configure' && (
          <motion.div key="configure" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            {previewUrl && (
              <div className="relative">
                <img src={previewUrl} alt="업로드 사진" className="h-48 w-full rounded-xl object-cover" />
                <button
                  onClick={() => setStep('upload')}
                  className="absolute right-2 top-2 rounded-full bg-black/50 px-2.5 py-1 text-xs font-medium text-white hover:bg-black/70"
                >
                  다시 선택
                </button>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">반려동물 이름 (선택)</label>
              <input
                type="text"
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                placeholder="예: 몽이, 코코"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
              />
            </div>

            <SpeciesSelector value={species} onChange={setSpecies} />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">품종 (선택)</label>
              <input
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="예: 골든리트리버, 페르시안"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
            )}

            <button
              onClick={handlePay}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  결제하고 생성하기
                  <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs">
                    {GENERATION_PRICE.toLocaleString()}원
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-gray-400">
              결제 후 AI가 아기 모습 3장을 생성합니다 · 30~60초 소요
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
