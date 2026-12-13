import { z } from 'zod'

const email = z.string().trim().toLowerCase().email('Enter a valid email')
const password = z.string().min(8, 'Use at least 8 characters').max(128, 'Too long')

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Too short').max(80),
  email,
  password,
})

export const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required') })

export const forgotSchema = z.object({ email })

export const verifyOtpSchema = z.object({ email, otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code') })

export const resetSchema = verifyOtpSchema.extend({ password })

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: password,
})

export const refreshSchema = z.object({ refreshToken: z.string().optional() }).partial()
