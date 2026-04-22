'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Download, RefreshCw, Heart } from 'lucide-react'
import UploadZone from '@/components/upload/UploadZone'
import SpeciesSelector from '@/components/generate/SpeciesSelector'
import type { Species } from '@/types'

interface GeneratePanelProps {
  credits: number
  onCreditsChange: (newBalance: number) => void
}

type Step = 'upload' | 'configure' | 'generating' | 'result'

export default function GeneratePanel({ credits, onCreditsChange }: GeneratePanelProps) {
  const [step, setStep] = useState<Step>('upload')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [publicUrl, setPublicUrl] = useState<string | null>(null)
  const [petName, setPetName] = useState('')
  const [species, setSpecies] = useState<Species>('dog')
  const [breed, setBreed] = useState('')
  const [resultUrls, setResultUrls] = useState<string[]>([])
  const [selectedResult, setSelectedResult] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const handleUpload = (file: File, preview: string) => {
    setUploadedFile(file)
    setPreviewUrl(preview)
    setStep('configure')
  }

  const handleGenerate = async () => {
    if (!uploadedFile || !previewUrl) return
    setError(null)
    setStep('generating')

    try {
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType: uploadedFile.type, fileSize: uploadedFile.size }),
      })

      if (!uploadRes.ok) {
        const { error: msg } = await uploadRes.json()
        throw new Error(msg)
      }

      const { presignedUrl, publicUrl: pubUrl } = await uploadRes.json()

      await fetch(presignedUrl, {
        method: 'PUT',
        body: uploadedFile,
        headers: { 'Content-Type': uploadedFile.type },
      })

      setPublicUrl(pubUrl)

      const genRes = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl: pubUrl,
          petName: petName || undefined,
          species,
          breed: breed || undefined,
        }),
      })

      if (!genRes.ok) {
        const { error: msg } = await genRes.json()
        throw new Error(msg)
      }

      const { resultUrls: urls, credits: newCredits } = await genRes.json()
      setResultUrls(urls)
      if (newCredits !== undefined) onCreditsChange(newCredits)
      setStep('result')
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.')
      setStep('configure')
    }
  }

  const handleReset = () => {
    setStep('upload')
    setUploadedFile(null)
    setPreviewUrl(null)
    setPublicUrl(null)
    setResultUrls([])
    setError(null)
    setPetName('')
    setBreed('')
  }

  return (
    <div className="mx-auto max-w-2xl">
      <AnimatePresence mode="wait">
        {step === 'upload' && (
          <motion.div key="upload" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <UploadZone onUpload={handleUpload} />
          </motion.div>
        )}

        {step === 'configure' && (
          <motion.div key="configure" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
            {previewUrl && (
              <img src={previewUrl} alt="업로드 사진" className="h-48 w-full rounded-xl object-cover" />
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
                placeholder="예: 골든리트리버, 페르시안, 말티즈"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
              />
            </div>

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 rounded-xl border border-gray-300 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                다시 선택
              </button>
              <button
                onClick={handleGenerate}
                disabled={credits < 1}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                아기 모습 생성 (1크레딧)
              </button>
            </div>

            {credits < 1 && (
              <p className="text-center text-sm text-red-500">
                크레딧이 부족합니다.{' '}
                <a href="/credits" className="underline">크레딧 충전하기</a>
              </p>
            )}
          </motion.div>
        )}

        {step === 'generating' && (
          <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-4 py-20">
            <div className="relative">
              <div className="h-20 w-20 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
              <Heart className="absolute inset-0 m-auto h-8 w-8 text-orange-400" />
            </div>
            <p className="text-lg font-semibold text-gray-700">아기 모습을 만들고 있어요...</p>
            <p className="text-sm text-gray-500">보통 30~60초 정도 걸려요</p>
          </motion.div>
        )}

        {step === 'result' && (
          <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="mb-1.5 text-center text-xs font-medium text-gray-500">지금</p>
                {previewUrl && (
                  <img src={previewUrl} alt="현재 모습" className="h-52 w-full rounded-xl object-cover" />
                )}
              </div>
              <div>
                <p className="mb-1.5 text-center text-xs font-medium text-orange-500">아기 시절</p>
                {resultUrls[selectedResult] && (
                  <img src={resultUrls[selectedResult]} alt="아기 모습" className="h-52 w-full rounded-xl object-cover" />
                )}
              </div>
            </div>

            {resultUrls.length > 1 && (
              <div className="flex justify-center gap-2">
                {resultUrls.map((url, i) => (
                  <button key={i} onClick={() => setSelectedResult(i)}>
                    <img
                      src={url}
                      alt={`결과 ${i + 1}`}
                      className={`h-14 w-14 rounded-lg object-cover ring-2 transition-all ${selectedResult === i ? 'ring-orange-500' : 'ring-transparent'}`}
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-300 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                <RefreshCw className="h-4 w-4" />
                새 사진 만들기
              </button>
              <a
                href={resultUrls[selectedResult]}
                download="babypet.webp"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-500 py-3 text-sm font-semibold text-white hover:bg-orange-600"
              >
                <Download className="h-4 w-4" />
                HD 다운로드
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
