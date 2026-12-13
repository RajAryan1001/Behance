import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { env, isProd } from '../../config/env.js'
import { logger } from '../../config/logger.js'
import { ApiError } from '../../utils/ApiError.js'
import { hashToken, newRefreshToken, refreshExpiry, signAccessToken } from '../../utils/jwt.js'
import { otpEmail, sendMail } from '../../utils/mailer.js'
import { randomSuffix } from '../../utils/helpers.js'
import { User } from '../users/user.model.js'
import { RefreshToken } from './refreshToken.model.js'
import { notify } from '../notifications/notification.service.js'

// ---- Tokens ----------------------------------------------------------------------------------
async function issueTokens(user, meta = {}, family = crypto.randomUUID()) {
  const refreshToken = newRefreshToken()
  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    family,
    expiresAt: refreshExpiry(),
    userAgent: meta.userAgent?.slice(0, 300) || '',
    ip: meta.ip || '',
  })
  return { accessToken: signAccessToken(user), refreshToken }
}

/** Username from the email's local part, made unique with a short suffix when taken. */
async function uniqueUsername(base) {
  const clean = (base || 'creator').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24).padEnd(3, '0')
  if (!(await User.exists({ username: clean }))) return clean
  for (let i = 0; i < 5; i++) {
    const candidate = `${clean}-${randomSuffix(4)}`
    if (!(await User.exists({ username: candidate }))) return candidate
  }
  return `${clean}-${Date.now().toString(36)}`
}

// ---- Register / login ------------------------------------------------------------------------
export async function register({ name, email, password }, meta) {
  if (await User.exists({ email })) throw ApiError.conflict('An account with this email already exists')
  const user = await User.create({
    name,
    email,
    password,
    username: await uniqueUsername(email.split('@')[0]),
    avatar: `https://i.pravatar.cc/240?u=${encodeURIComponent(email)}`,
    cover: `https://picsum.photos/seed/cover-${encodeURIComponent(email)}/1600/420`,
  })
  await notify({ userId: user._id, type: 'custom', text: 'Welcome to CreativeHub! Complete your profile to get better recommendations.', link: '/onboarding' })
  return { user, ...(await issueTokens(user, meta)) }
}

export async function login({ email, password }, meta) {
  const user = await User.findOne({ email, deletedAt: null }).select('+password')
  // Same message for unknown email and wrong password (no account enumeration)
  if (!user || !(await user.comparePassword(password))) throw ApiError.unauthorized('Incorrect email or password')
  return { user, ...(await issueTokens(user, meta)) }
}

// ---- Refresh-token rotation ------------------------------------------------------------------
export async function refresh(token, meta) {
  if (!token) throw ApiError.unauthorized('Session expired')
  const record = await RefreshToken.findOne({ tokenHash: hashToken(token) })
  if (!record || record.expiresAt < new Date()) throw ApiError.unauthorized('Session expired')

  if (record.revokedAt) {
    // A rotated token was replayed: assume it was stolen and end every session of that family
    await RefreshToken.updateMany({ family: record.family, revokedAt: null }, { revokedAt: new Date() })
    throw ApiError.unauthorized('Session expired')
  }

  // Revoke atomically so two parallel refreshes can't both succeed
  const claimed = await RefreshToken.findOneAndUpdate({ _id: record._id, revokedAt: null }, { revokedAt: new Date() })
  if (!claimed) throw ApiError.unauthorized('Session expired')

  const user = await User.findById(record.userId)
  if (!user || user.deletedAt) throw ApiError.unauthorized('Account not found')
  return { user, ...(await issueTokens(user, meta, record.family)) }
}

export async function logout(token) {
  if (token) await RefreshToken.updateOne({ tokenHash: hashToken(token), revokedAt: null }, { revokedAt: new Date() })
}

export async function logoutAll(userId) {
  await RefreshToken.updateMany({ userId, revokedAt: null }, { revokedAt: new Date() })
}

// ---- Password reset with OTP -------------------------------------------------------------------
// Local development (NODE_ENV !== 'production'): no email is needed — the code is printed in the
// server terminal and returned in the API response as `devOtp`. In production it is emailed
// (configure SMTP_*) and never returned.
export async function forgotPassword({ email }) {
  const user = await User.findOne({ email, deletedAt: null })
  // Always respond the same way so the endpoint can't be used to discover accounts
  if (!user) return {}
  const otp = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0')
  user.passwordReset = {
    otpHash: await bcrypt.hash(otp, 10),
    expiresAt: new Date(Date.now() + env.OTP_EXPIRES_MIN * 60 * 1000),
    attempts: 0,
  }
  await user.save()
  if (!isProd) {
    logger.info(`[dev] Password reset code for ${user.email}: ${otp} (expires in ${env.OTP_EXPIRES_MIN} min)`)
    return { devOtp: otp }
  }
  await sendMail({ to: user.email, ...otpEmail(user.name, otp, env.OTP_EXPIRES_MIN) })
  return {}
}

async function checkOtp(email, otp) {
  const user = await User.findOne({ email, deletedAt: null }).select('+passwordReset.otpHash +passwordReset.expiresAt +passwordReset.attempts')
  const reset = user?.passwordReset
  if (!user || !reset?.otpHash || !reset.expiresAt || reset.expiresAt < new Date()) {
    throw ApiError.badRequest('This code has expired. Request a new one.')
  }
  if (reset.attempts >= env.OTP_MAX_ATTEMPTS) throw ApiError.tooMany('Too many wrong codes. Request a new one.')
  if (!(await bcrypt.compare(otp, reset.otpHash))) {
    await User.updateOne({ _id: user._id }, { $inc: { 'passwordReset.attempts': 1 } })
    throw ApiError.badRequest('That code is not correct', { otp: 'That code is not correct' })
  }
  return user
}

/** Lets a multi-step UI confirm the code before asking for the new password. */
export async function verifyResetOtp({ email, otp }) {
  await checkOtp(email, otp)
  return { valid: true }
}

export async function resetPassword({ email, otp, password }) {
  const user = await checkOtp(email, otp)
  user.password = password
  user.passwordReset = { otpHash: undefined, expiresAt: undefined, attempts: 0 }
  await user.save()
  await logoutAll(user._id) // sign out every device
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password')
  if (!(await user.comparePassword(currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect', { currentPassword: 'Current password is incorrect' })
  }
  user.password = newPassword
  await user.save()
  await logoutAll(user._id)
  return issueTokens(user) // keep the current device signed in
}
