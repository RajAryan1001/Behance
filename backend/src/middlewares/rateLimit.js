import { rateLimit } from 'express-rate-limit'
import { isProd, isTest } from '../config/env.js'

// Production limits are per IP. In development everything comes from localhost (and the website
// loads ~25 lists on each full page load), so the limits there are much higher.
const make = (windowMs, limit, message, devLimit = limit * 20) =>
  rateLimit({
    windowMs,
    limit: isTest ? 10_000 : isProd ? limit : devLimit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message },
  })

export const apiLimiter = make(60 * 1000, 600, 'Too many requests, slow down a little')
export const authLimiter = make(15 * 60 * 1000, 20, 'Too many sign-in attempts, try again in a few minutes')
export const otpLimiter = make(15 * 60 * 1000, 5, 'Too many reset requests, try again later')
