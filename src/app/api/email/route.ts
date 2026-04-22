import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendRedownloadEmail } from '@/lib/email'
import { z } from 'zod'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const Schema = z.object({
  token: z.string().uuid(),
  email: z.string().email(),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = Schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: '이메일 주소가 올바르지 않습니다.' }, { status: 400 })
  }

  const { token, email } = parsed.data

  const { data: generation } = await supabase
    .from('generations')
    .select('id, status, expires_at')
    .eq('token', token)
    .eq('status', 'completed')
    .gt('expires_at', new Date().toISOString())
    .single()

  if (!generation) {
    return NextResponse.json({ error: '유효하지 않은 링크입니다.' }, { status: 404 })
  }

  await Promise.all([
    sendRedownloadEmail(email, token),
    supabase.from('generations').update({ email }).eq('id', generation.id),
  ])

  return NextResponse.json({ success: true })
}
