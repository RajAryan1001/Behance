import { verifyAccessToken } from '../utils/jwt.js'
import { ApiError } from '../utils/ApiError.js'
import { User } from '../modules/users/user.model.js'

const bearer = (req) => {
  const h = req.headers.authorization || ''
  return h.startsWith('Bearer ') ? h.slice(7).trim() : null
}

async function resolveUser(token) {
  let payload
  try {
    payload = verifyAccessToken(token)
  } catch (e) {
    throw ApiError.unauthorized(e.name === 'TokenExpiredError' ? 'Session expired' : 'Invalid token')
  }
  const user = await User.findById(payload.sub).select('+passwordChangedAt')
  if (!user || user.deletedAt) throw ApiError.unauthorized('Account not found')
  // Tokens issued before a password change are no longer valid
  if (user.passwordChangedAt && payload.iat * 1000 < user.passwordChangedAt.getTime() - 1000) {
    throw ApiError.unauthorized('Session expired')
  }
  return user
}

/** Requires a valid access token. Sets `req.user` (Mongoose document) and `req.userId` (string). */
export async function requireAuth(req, _res, next) {
  const token = bearer(req)
  if (!token) throw ApiError.unauthorized()
  req.user = await resolveUser(token)
  req.userId = String(req.user._id)
  next()
}

/** Same as requireAuth but lets anonymous requests through (req.user stays undefined). */
export async function optionalAuth(req, _res, next) {
  const token = bearer(req)
  if (token) {
    try {
      req.user = await resolveUser(token)
      req.userId = String(req.user._id)
    } catch {
      // An expired token on a public endpoint simply means "anonymous"
    }
  }
  next()
}

export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) throw ApiError.forbidden()
  next()
}
