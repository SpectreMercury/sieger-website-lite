import { ApiError } from './cms-server.js'

// Mail goes out through whichever provider is configured:
//   RESEND_API_KEY                         → Resend HTTP API
//   SMTP_HOST / SMTP_USER / SMTP_PASSWORD  → SMTP (e.g. Google Workspace smtp.gmail.com:465)
export function mailProvider() {
  if (process.env.RESEND_API_KEY) return 'resend'
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) return 'smtp'
  return null
}

export async function sendMail({ to, from, replyTo, subject, text, html }) {
  const provider = mailProvider()
  if (provider === 'resend') {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject, text, html }),
    })
    if (!response.ok) throw new Error(`Resend responded ${response.status}: ${(await response.text()).slice(0, 300)}`)
    return
  }
  if (provider === 'smtp') {
    const { default: nodemailer } = await import('nodemailer')
    const port = Number(process.env.SMTP_PORT || 465)
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    })
    await transport.sendMail({ from, to, replyTo, subject, text, html })
    return
  }
  throw new ApiError(503, 'Mail delivery is not configured.', 'MAIL_NOT_CONFIGURED')
}
