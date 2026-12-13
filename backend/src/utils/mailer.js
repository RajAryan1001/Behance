import nodemailer from 'nodemailer'
import { env, isTest } from '../config/env.js'
import { logger } from '../config/logger.js'

let transport = null
if (env.SMTP_HOST) {
  transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
  })
}

/** Send an email. Without SMTP configured (local dev), the message is written to the log instead. */
export async function sendMail({ to, subject, text, html }) {
  if (!transport) {
    if (!isTest) logger.info(`[mail:dev] to=${to} subject="${subject}"\n${text}`)
    return { dev: true }
  }
  return transport.sendMail({ from: env.MAIL_FROM, to, subject, text, html })
}

export const otpEmail = (name, otp, minutes) => ({
  subject: 'Your CreativeHub password reset code',
  text: `Hi ${name},\n\nYour password reset code is ${otp}. It expires in ${minutes} minutes.\n\nIf you didn't ask for this, you can ignore this email.\n\n— CreativeHub`,
  html: `<p>Hi ${name},</p><p>Your password reset code is</p><p style="font-size:28px;font-weight:700;letter-spacing:6px">${otp}</p><p>It expires in ${minutes} minutes. If you didn't ask for this, you can ignore this email.</p><p>— CreativeHub</p>`,
})
