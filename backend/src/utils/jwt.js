import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export const signAccessToken = (user) =>
  jwt.sign({ sub: String(user._id ?? user.id), role: user.role || 'user' }, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES })

export const verifyAccessToken = (token) => jwt.verify(token, env.JWT_ACCESS_SECRET)

/** Refresh tokens are opaque random strings; only their SHA-256 hash is stored. */
export const newRefreshToken = () => crypto.randomBytes(48).toString('base64url')
export const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex')

export const refreshExpiry = () => new Date(Date.now() + env.JWT_REFRESH_EXPIRES_DAYS * 24 * 3600 * 1000)
