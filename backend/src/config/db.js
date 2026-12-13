import fs from 'node:fs'
import path from 'node:path'
import mongoose from './mongoose.js'
import { env, isProd } from './env.js'
import { logger } from './logger.js'

let localServer = null

/**
 * Connect to MONGODB_URI. In development, if nothing answers there (MongoDB not installed or not
 * running), start a local MongoDB automatically with mongodb-memory-server. Its data is kept in
 * backend/.mongo-data, so it survives restarts. The first start downloads MongoDB once (~1–2 min).
 * Set MONGO_AUTO_START=false to turn this off.
 */
export async function connectDB(uri = env.MONGODB_URI) {
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'))
  mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'))
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: isProd ? 10_000 : 3_000 })
  } catch (err) {
    if (isProd || !env.MONGO_AUTO_START) throw err
    logger.warn(`No MongoDB at ${uri} (${err.message.split('\n')[0]}).`)
    logger.warn('Starting a local development MongoDB instead — the first run downloads it, please wait…')
    await mongoose.disconnect().catch(() => {})
    const { MongoMemoryServer } = await import('mongodb-memory-server')
    const dbPath = path.resolve('.mongo-data')
    fs.mkdirSync(dbPath, { recursive: true })
    localServer = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: 'wiredTiger', port: env.MONGO_AUTO_PORT } })
    await mongoose.connect(localServer.getUri(), { dbName: 'creativehub' })
    logger.info(`Local MongoDB running at ${localServer.getUri()} (data in ${dbPath})`)
  }
  logger.info(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`)
  return mongoose.connection
}

export async function disconnectDB() {
  await mongoose.disconnect()
  if (localServer) {
    await localServer.stop({ doCleanup: false }) // keep .mongo-data
    localServer = null
  }
}
