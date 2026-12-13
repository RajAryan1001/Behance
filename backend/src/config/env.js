// Central, validated configuration. Everything else imports from here instead of process.env.
import fs from 'node:fs'
import { z } from 'zod'

// Load backend/.env when present (Node 20.12+). Real environment variables always win.
if (process.env.NODE_ENV !== 'test' && fs.existsSync('.env') && typeof process.loadEnvFile === 'function') process.loadEnvFile('.env')

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  // Empty = start a bundled MongoDB (temporary in production — set an Atlas URI to keep data)
  MONGODB_URI: z.string().trim().default('mongodb://127.0.0.1:27017/creativehub'),
  // Development only: start a local MongoDB automatically when MONGODB_URI can't be reached
  MONGO_AUTO_START: z.enum(['true', 'false']).default('true').transform((v) => v === 'true'),
  MONGO_AUTO_PORT: z.coerce.number().int().positive().default(27018),
  // Development only: load the demo data automatically when the database is empty
  AUTO_SEED: z.enum(['true', 'false']).default('true').transform((v) => v === 'true'),

  // Comma-separated list of allowed frontend origins (Vite dev server by default)
  CLIENT_URL: z.string().default('http://localhost:5173'),
  // Public base URL of this API, used to build absolute links for uploaded files
  // Public base URL for uploaded-image links. Empty = relative links (/uploads/x.jpg), which work
  // when the website proxies /uploads to the API (Vite in development, vercel.json in production).
  SERVER_URL: z.string().default(''),
  // How many proxies sit in front of the API (for correct client IPs in rate limiting)
  TRUST_PROXY: z.coerce.number().int().min(0).default(1),
  // Refresh-token cookie SameSite. 'lax' when the website proxies /api (same site); 'none' only if
  // the browser calls the API on another domain directly (then HTTPS is required).
  COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).default('lax'),

  JWT_ACCESS_SECRET: z.string().min(16).default('dev-access-secret-change-me-please'),
  JWT_REFRESH_SECRET: z.string().min(16).default('dev-refresh-secret-change-me-please'),
  JWT_ACCESS_EXPIRES: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_DAYS: z.coerce.number().int().positive().default(7),

  // Password-reset OTP
  OTP_EXPIRES_MIN: z.coerce.number().int().positive().default(10),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),

  // SMTP. When SMTP_HOST is empty, emails are printed to the log instead of being sent.
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  MAIL_FROM: z.string().default('CreativeHub <no-reply@creativehub.local>'),

  UPLOAD_STORAGE: z.enum(['disk', 'mongo']).default('disk'),
  UPLOAD_DIR: z.string().default('uploads'),
  MAX_UPLOAD_MB: z.coerce.number().positive().default(10),

  // Marketplace
  PLATFORM_FEE_RATE: z.coerce.number().min(0).max(1).default(0.3),
  PRO_TRIAL_DAYS: z.coerce.number().int().positive().default(30),

  // How often ended auctions are settled (ms)
  AUCTION_SWEEP_MS: z.coerce.number().int().positive().default(60_000),
})

const parsed = schema.safeParse(process.env)
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors)
  process.exit(1)
}

export const env = parsed.data
export const isProd = env.NODE_ENV === 'production'
export const isTest = env.NODE_ENV === 'test'
export const clientOrigins = env.CLIENT_URL.split(',').map((s) => s.trim()).filter(Boolean)

const placeholder = (s) => s.startsWith('dev-') || s.startsWith('change-me')
if (isProd && (placeholder(env.JWT_ACCESS_SECRET) || placeholder(env.JWT_REFRESH_SECRET))) {
  console.error('Set real JWT_ACCESS_SECRET and JWT_REFRESH_SECRET values in production.')
  process.exit(1)
}
