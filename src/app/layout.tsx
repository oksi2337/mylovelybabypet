import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })

export const metadata: Metadata = {
  title: 'BabyPet — 내 반려동물의 아기 시절을 AI로',
  description: '반려동물 사진 한 장으로 아기 시절의 모습을 AI가 사실적으로 만들어드립니다.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={geist.variable}>
      <body className="min-h-screen bg-white antialiased">{children}</body>
    </html>
  )
}
