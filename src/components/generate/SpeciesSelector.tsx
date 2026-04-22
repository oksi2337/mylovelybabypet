'use client'

import type { Species } from '@/types'

const OPTIONS: { value: Species; label: string; emoji: string }[] = [
  { value: 'dog', label: '강아지', emoji: '🐶' },
  { value: 'cat', label: '고양이', emoji: '🐱' },
  { value: 'rabbit', label: '토끼', emoji: '🐰' },
  { value: 'hamster', label: '햄스터', emoji: '🐹' },
  { value: 'other', label: '기타', emoji: '🐾' },
]

interface SpeciesSelectorProps {
  value: Species
  onChange: (v: Species) => void
}

export default function SpeciesSelector({ value, onChange }: SpeciesSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">동물 종류</label>
      <div className="flex flex-wrap gap-2">
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all
              ${value === opt.value ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-orange-50'}`}
          >
            <span>{opt.emoji}</span>
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
