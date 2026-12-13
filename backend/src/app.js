import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import compression from 'compression'
import morgan from 'morgan'
import { clientOrigins, env, isProd, isTest } from './config/env.js'
import { httpLogStream } from './config/logger.js'
import { apiLimiter } from './middlewares/rateLimit.js'
import { UPLOAD_ROOT, USE_MONGO, serveFromMongo } from './middlewares/upload.js'
import { errorHandler, notFound } from './middlewares/error.js'
import api from './routes.js'

export function createApp() {
  const app = express()

  app.set('trust proxy', env.TRUST_PROXY) // number of proxies in front (Render = 1, Vercel rewrite → Render = 2)
  app.disable('x-powered-by')

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })) // let the SPA load /uploads images
  app.use(
    cors({
      origin: (origin, cb) => (!origin || clientOrigins.includes(origin) ? cb(null, true) : cb(null, false)),
      credentials: true, // refresh-token cookie
    }),
  )
  app.use(compression())
  app.use(express.json({ limit: '1mb' }))
  app.use(express.urlencoded({ extended: false, limit: '1mb' }))
  app.use(cookieParser())
  if (!isTest) app.use(morgan(isProd ? 'combined' : 'dev', { stream: httpLogStream }))

  if (USE_MONGO) app.get('/uploads/:name', serveFromMongo)
  else app.use('/uploads', express.static(UPLOAD_ROOT, { maxAge: '7d', index: false }))
  app.get('/', (_req, res) => res.json({ success: true, data: { name: 'CreativeHub API', docs: '/api/health' } }))
  app.use('/api', apiLimiter, api)

  app.use(notFound)
  app.use(errorHandler)
  return app
}
