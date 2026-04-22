import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)

export async function sendRedownloadEmail(to: string, token: string) {
  const url = `${process.env.NEXT_PUBLIC_BASE_URL}/result/${token}`

  await resend.emails.send({
    from: 'BabyPet <noreply@babypet.kr>',
    to,
    subject: '🐾 아기 모습 사진이 도착했어요!',
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
        <h2 style="color: #f97316; margin-bottom: 8px;">아기 시절 사진이 준비됐어요</h2>
        <p style="color: #4b5563; line-height: 1.6;">
          AI가 만든 반려동물의 아기 시절 모습을 아래 버튼으로 다시 확인하고 다운로드하세요.
        </p>
        <a href="${url}"
           style="display: inline-block; margin-top: 24px; background: #f97316; color: white;
                  padding: 12px 28px; border-radius: 12px; text-decoration: none; font-weight: bold;">
          사진 다운로드하기
        </a>
        <p style="margin-top: 24px; color: #9ca3af; font-size: 13px;">
          이 링크는 7일 후 만료됩니다.<br />
          수익의 5%는 유기동물 보호단체에 기부됩니다. 감사합니다 🐾
        </p>
      </div>
    `,
  })
}
