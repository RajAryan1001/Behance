import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import mongoose from './mongoose.js'
import { env, isProd } from './env.js'
import { logger } from './logger.js'

let localServer = null
/** 'atlas' (or any external MongoDB), 'local' (auto-started, kept on disk) or 'ephemeral' (in-memory, resets on restart) */
export let dbMode = 'external'

/**
 * Start a MongoDB inside this process's machine with mongodb-memory-server.
 *  • development: data kept in backend/.mongo-data, so it survives restarts
 *  • production without MONGODB_URI: temporary storage — the demo data is reloaded on every start
 */
async function startBundledMongo({ persistent }) {
  const { MongoMemoryServer } = await import('mongodb-memory-server')
  const dbPath = persistent ? path.resolve('.mongo-data') : fs.mkdtempSync(path.join(os.tmpdir(), 'creativehub-db-'))
  fs.mkdirSync(dbPath, { recursive: true })
  localServer = await MongoMemoryServer.create({
    instance: {
      dbPath,
      storageEngine: 'wiredTiger',
      port: persistent ? env.MONGO_AUTO_PORT : undefined,
      args: ['--wiredTigerCacheSizeGB', '0.25'], // small hosts (Render free = 512 MB RAM)
      launchTimeout: 120_000,
    },
  })
  await mongoose.connect(localServer.getUri(), { dbName: 'creativehub' })
  dbMode = persistent ? 'local' : 'ephemeral'
  logger.info(`Bundled MongoDB running at ${localServer.getUri()} (${persistent ? `data in ${dbPath}` : 'temporary storage'})`)
}

/**
 * Connect to MONGODB_URI.
 *  • If MONGODB_URI is empty: start a bundled MongoDB (works on Render with no setup; in production
 *    the data is temporary until you set MONGODB_URI to an Atlas connection string).
 *  • In development, if nothing answers at MONGODB_URI, start a bundled MongoDB kept in .mongo-data
 *    (set MONGO_AUTO_START=false to turn this off).
 */
export async function connectDB(uri = env.MONGODB_URI) {
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'))
  mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'))

  if (!uri) {
    logger.warn('MONGODB_URI is not set — starting a bundled MongoDB.' + (isProd ? ' Data is TEMPORARY: set MONGODB_URI (MongoDB Atlas) to keep it.' : ''))
    await startBundledMongo({ persistent: !isProd })
  } else {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: isProd ? 15_000 : 3_000 })
      dbMode = 'external'
    } catch (err) {
      if (isProd || !env.MONGO_AUTO_START) throw err
      logger.warn(`No MongoDB at ${uri} (${err.message.split('\n')[0]}).`)
      logger.warn('Starting a local development MongoDB instead — the first run downloads it, please wait…')
      await mongoose.disconnect().catch(() => {})
      await startBundledMongo({ persistent: true })
    }
  }
  logger.info(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name} (${dbMode})`)
  return mongoose.connection
}

export async function disconnectDB() {
  await mongoose.disconnect()
  if (localServer) {
    await localServer.stop({ doCleanup: dbMode === 'ephemeral' })
    localServer = null
  }
}
