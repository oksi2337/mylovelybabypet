import { NextResponse } from 'next/server'

// 이메일 기능은 추후 추가 예정
export async function POST() {
  return NextResponse.json({ error: '이메일 기능은 준비 중입니다.' }, { status: 503 })
}
