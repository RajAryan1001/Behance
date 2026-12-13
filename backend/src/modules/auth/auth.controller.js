import { env, isProd } from '../../config/env.js'
import { ok, created } from '../../utils/response.js'
import * as auth from './auth.service.js'

export const REFRESH_COOKIE = 'ch_rt'

const cookieOptions = () => ({
  httpOnly: true,
  secure: isProd || env.COOKIE_SAMESITE === 'none',
  sameSite: env.COOKIE_SAMESITE, // 'lax' behind the website's /api proxy; 'none' for a cross-site API (HTTPS only)
  path: '/api/auth',
  maxAge: env.JWT_REFRESH_EXPIRES_DAYS * 24 * 3600 * 1000,
})

const meta = (req) => ({ userAgent: req.get('user-agent'), ip: req.ip })

// The refresh token travels in an httpOnly cookie (web). Native clients can send it in the body
// and receive it back by passing the header `X-Client: mobile`.
const respondWithSession = (req, res, { user, accessToken, refreshToken }, status = 200) => {
  res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions())
  const data = { user: user.toSelf(), accessToken }
  if (req.get('x-client') === 'mobile') data.refreshToken = refreshToken
  return status === 201 ? created(res, data) : ok(res, data)
}

const tokenFrom = (req) => req.cookies?.[REFRESH_COOKIE] || req.body?.refreshToken

export const register = async (req, res) => respondWithSession(req, res, await auth.register(req.body, meta(req)), 201)

export const login = async (req, res) => respondWithSession(req, res, await auth.login(req.body, meta(req)))

export const refresh = async (req, res) => {
  try {
    return respondWithSession(req, res, await auth.refresh(tokenFrom(req), meta(req)))
  } catch (e) {
    res.clearCookie(REFRESH_COOKIE, { ...cookieOptions(), maxAge: undefined })
    throw e
  }
}

export const logout = async (req, res) => {
  await auth.logout(tokenFrom(req))
  res.clearCookie(REFRESH_COOKIE, { ...cookieOptions(), maxAge: undefined })
  ok(res, { message: 'Signed out' })
}

export const logoutAll = async (req, res) => {
  await auth.logoutAll(req.userId)
  res.clearCookie(REFRESH_COOKIE, { ...cookieOptions(), maxAge: undefined })
  ok(res, { message: 'Signed out on every device' })
}

export const me = async (req, res) => ok(res, { user: req.user.toSelf() })

export const forgotPassword = async (req, res) => {
  const { devOtp } = await auth.forgotPassword(req.body)
  // devOtp is only present outside production (localhost testing without email)
  ok(res, { message: 'If an account exists for that email, we sent a 6-digit reset code.', ...(devOtp && { devOtp }) })
}

export const verifyResetOtp = async (req, res) => ok(res, await auth.verifyResetOtp(req.body))

export const resetPassword = async (req, res) => {
  await auth.resetPassword(req.body)
  res.clearCookie(REFRESH_COOKIE, { ...cookieOptions(), maxAge: undefined })
  ok(res, { message: 'Password updated. Please sign in with your new password.' })
}

export const changePassword = async (req, res) => {
  const tokens = await auth.changePassword(req.userId, req.body)
  return respondWithSession(req, res, { user: req.user, ...tokens })
}
