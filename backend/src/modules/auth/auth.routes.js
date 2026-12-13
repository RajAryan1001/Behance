import { Router } from 'express'
import { validate } from '../../middlewares/validate.js'
import { requireAuth } from '../../middlewares/auth.js'
import { authLimiter, otpLimiter } from '../../middlewares/rateLimit.js'
import * as c from './auth.controller.js'
import * as v from './auth.validation.js'

const r = Router()

r.post('/register', authLimiter, validate({ body: v.registerSchema }), c.register)
r.post('/login', authLimiter, validate({ body: v.loginSchema }), c.login)
r.post('/refresh', validate({ body: v.refreshSchema }), c.refresh)
r.post('/logout', c.logout)
r.post('/logout-all', requireAuth, c.logoutAll)
r.get('/me', requireAuth, c.me)

r.post('/forgot-password', otpLimiter, validate({ body: v.forgotSchema }), c.forgotPassword)
r.post('/verify-reset-otp', authLimiter, validate({ body: v.verifyOtpSchema }), c.verifyResetOtp)
r.post('/reset-password', authLimiter, validate({ body: v.resetSchema }), c.resetPassword)
r.post('/change-password', requireAuth, validate({ body: v.changePasswordSchema }), c.changePassword)

export default r
