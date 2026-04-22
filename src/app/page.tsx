import Link from 'next/link'
import { Heart, Sparkles, Shield, ArrowRight, HelpCircle } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'BabyPet — 내 반려동물의 아기 시절을 AI로',
  description: '지금 키우는 반려동물 사진 한 장으로 아기 시절의 모습을 사실적인 AI 이미지로 만들어드립니다.',
}

const EXAMPLE_BREEDS = [
  { breed: '골든리트리버', emoji: '🐶' },
  { breed: '페르시안 고양이', emoji: '🐱' },
  { breed: '말티즈', emoji: '🐶' },
  { breed: '시바이누', emoji: '🐕' },
  { breed: '코리안 숏헤어', emoji: '🐱' },
  { breed: '포메라니안', emoji: '🐶' },
]

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-1.5">
            <span className="text-2xl">🐾</span>
            <span className="text-lg font-bold text-gray-900">BabyPet</span>
          </div>
          <Link
            href="/generate"
            className="flex items-center gap-1.5 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
          >
            지금 시작하기
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-5 pt-20 pb-16 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-orange-50 px-3.5 py-1.5 text-sm font-medium text-orange-600">
          <Heart className="h-3.5 w-3.5" />
          수익의 5%가 유기동물 보호에 기부됩니다
        </div>

        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl">
          우리 아이가 아기였을 때
          <br />
          <span className="text-orange-500">어떤 모습이었을까요?</span>
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-lg text-gray-600">
          지금 키우는 반려동물 사진 한 장을 올리면,<br />
          AI가 아기 시절의 모습을 사실적으로 만들어드립니다.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/generate"
            className="flex items-center gap-2 rounded-2xl bg-orange-500 px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-orange-200 hover:bg-orange-600"
          >
            <Sparkles className="h-5 w-5" />
            아기 시절 모습 만들기
          </Link>
          <p className="text-sm text-gray-500">카카오 / 구글 로그인</p>
        </div>
      </section>

      {/* Pain Points */}
      <section className="bg-orange-50 py-16">
        <div className="mx-auto max-w-4xl px-5">
          <div className="mb-2 flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-600">
              <HelpCircle className="h-3.5 w-3.5" />
              유기견 보호자라면 한 번쯤 느꼈을 것
            </span>
          </div>
          <h2 className="mb-10 text-center text-2xl font-bold text-gray-900">
            아기 시절을 모른 채<br />함께 살아가고 있지 않나요?
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[
              {
                emoji: '🤷',
                title: '어릴 때 모습을 알 수 없어요',
                desc: '유기견 보호소에서 데려오면 아기 시절 사진이 없습니다. 우리 아이가 어떤 모습이었는지 영영 알 수 없다는 게 늘 아쉬워요.',
              },
              {
                emoji: '📷',
                title: '추억할 사진이 단 한 장도 없어요',
                desc: '다른 보호자들은 강아지 때부터 앨범이 가득한데, 우리 아이의 앨범은 입양일부터 시작됩니다. 그 이전의 빈 페이지가 마음에 걸려요.',
              },
              {
                emoji: '💭',
                title: '\'조금만 더 일찍 만났더라면\'',
                desc: '지금 이렇게 사랑스러운 아이인데, 아기였을 땐 얼마나 더 귀여웠을까. 그 시절을 함께하지 못했다는 아쉬움이 문득문득 찾아와요.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="mb-3 text-4xl">{item.emoji}</div>
                <h3 className="mb-2 text-base font-bold text-gray-900">{item.title}</h3>
                <p className="text-sm leading-relaxed text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-5 py-16">
        <h2 className="mb-10 text-center text-2xl font-bold text-gray-900">3단계로 간단하게</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            { icon: '📸', title: '사진 업로드', desc: '지금 키우는 반려동물 사진을 올려주세요' },
            { icon: '✨', title: 'AI 분석 & 생성', desc: 'AI가 품종을 분석하고 아기 시절 모습을 만들어요' },
            { icon: '💾', title: '저장 & 공유', desc: 'HD 이미지로 다운로드하거나 SNS에 공유하세요' },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl bg-gray-50 p-6 text-center">
              <div className="mb-3 text-4xl">{item.icon}</div>
              <h3 className="mb-1.5 text-base font-semibold text-gray-900">{item.title}</h3>
              <p className="text-sm text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Breed examples */}
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-5xl px-5">
          <h2 className="mb-8 text-center text-2xl font-bold text-gray-900">모든 품종 지원</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {EXAMPLE_BREEDS.map((item) => (
              <span key={item.breed} className="rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm">
                {item.emoji} {item.breed}
              </span>
            ))}
            <span className="rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-500 shadow-sm">+ 더 많은 품종</span>
          </div>
        </div>
      </section>

      {/* Donation banner */}
      <section className="bg-green-50 py-12">
        <div className="mx-auto max-w-3xl px-5 text-center">
          <div className="mb-3 text-4xl">🏠</div>
          <h2 className="text-xl font-bold text-gray-900">사용할수록 유기동물을 돕습니다</h2>
          <p className="mt-2 text-gray-600">
            BabyPet 수익의 <strong>5%</strong>는 매월 유기동물 보호단체에 정기 기부됩니다.<br />
            내 반려동물의 아기 시절을 만나는 동시에, 갈 곳 없는 아기 동물이 집을 찾게 됩니다.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Shield className="h-4 w-4 text-green-500" />
              기부 내역 투명 공개
            </span>
            <span className="flex items-center gap-1">
              <Heart className="h-4 w-4 text-red-400" />
              유기동물 후원단체 기부
            </span>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-5xl px-5 py-16">
        <h2 className="mb-2 text-center text-2xl font-bold text-gray-900">크레딧 요금제</h2>
        <p className="mb-8 text-center text-gray-500">결제금액의 5%는 유기동물 보호에 기부됩니다</p>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {[
            { name: '스타터', credits: 3, price: '2,900원', per: '967원/회', highlight: false },
            { name: '베이직', credits: 10, price: '7,900원', per: '790원/회', highlight: true },
            { name: '프리미엄', credits: 30, price: '19,900원', per: '663원/회', highlight: false },
          ].map((pkg) => (
            <div
              key={pkg.name}
              className={`rounded-2xl p-6 ${pkg.highlight ? 'bg-orange-500 text-white shadow-xl shadow-orange-200' : 'bg-gray-50'}`}
            >
              <h3 className={`text-lg font-bold ${pkg.highlight ? 'text-white' : 'text-gray-900'}`}>{pkg.name}</h3>
              <p className={`mt-1 text-3xl font-extrabold ${pkg.highlight ? 'text-white' : 'text-gray-900'}`}>{pkg.credits}크레딧</p>
              <p className={`mt-2 text-xl font-semibold ${pkg.highlight ? 'text-orange-100' : 'text-gray-700'}`}>{pkg.price}</p>
              <p className={`text-sm ${pkg.highlight ? 'text-orange-200' : 'text-gray-500'}`}>{pkg.per}</p>
              <Link
                href="/generate"
                className={`mt-5 block rounded-xl py-2.5 text-center text-sm font-semibold transition-all
                  ${pkg.highlight ? 'bg-white text-orange-500 hover:bg-orange-50' : 'bg-orange-500 text-white hover:bg-orange-600'}`}
              >
                시작하기
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        <p>© 2026 BabyPet · 수익의 5%는 유기동물 보호에 기부됩니다</p>
        <div className="mt-2 flex justify-center gap-4">
          <a href="/privacy" className="hover:text-gray-600">개인정보처리방침</a>
          <a href="/terms" className="hover:text-gray-600">이용약관</a>
          <a href="/donation" className="hover:text-gray-600">기부 현황</a>
        </div>
      </footer>
    </main>
  )
}
