import { NextResponse } from 'next/server'

// 현재 미사용 — 클라이언트에서 crypto.randomUUID()로 직접 생성
export async function POST() {
  return NextResponse.json({ error: 'Not used' }, { status: 404 })
}
