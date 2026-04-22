'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, ImageIcon } from 'lucide-react'

interface UploadZoneProps {
  onUpload: (file: File, previewUrl: string) => void
  disabled?: boolean
}

export default function UploadZone({ onUpload, disabled }: UploadZoneProps) {
  const [preview, setPreview] = useState<string | null>(null)

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0]
      if (!file) return
      const url = URL.createObjectURL(file)
      setPreview(url)
      onUpload(file, url)
    },
    [onUpload]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    disabled,
  })

  return (
    <div
      {...getRootProps()}
      className={`
        relative cursor-pointer rounded-2xl border-2 border-dashed transition-all
        ${isDragActive ? 'border-orange-400 bg-orange-50' : 'border-gray-300 bg-gray-50 hover:border-orange-300 hover:bg-orange-50/50'}
        ${disabled ? 'cursor-not-allowed opacity-50' : ''}
      `}
    >
      <input {...getInputProps()} />

      {preview ? (
        <div className="relative overflow-hidden rounded-2xl">
          <img src={preview} alt="업로드된 반려동물" className="h-72 w-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
            <p className="text-sm font-medium text-white">클릭하여 다른 사진 선택</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center">
          {isDragActive ? (
            <ImageIcon className="h-12 w-12 text-orange-400" />
          ) : (
            <Upload className="h-12 w-12 text-gray-400" />
          )}
          <div>
            <p className="text-base font-semibold text-gray-700">
              {isDragActive ? '여기에 놓으세요!' : '반려동물 사진을 올려주세요'}
            </p>
            <p className="mt-1 text-sm text-gray-500">드래그&드롭 또는 클릭 · JPG, PNG, WEBP · 최대 10MB</p>
          </div>
        </div>
      )}
    </div>
  )
}
