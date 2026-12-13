import http from 'node:http'
import { env } from './config/env.js'
import { logger } from './config/logger.js'
import { connectDB, disconnectDB, dbMode } from './config/db.js'
import { createApp } from './app.js'
import { initRealtime } from './realtime/socket.js'
import { settleEnded } from './modules/auctions/auction.service.js'
import { User } from './modules/users/user.model.js'
import { seedDatabase } from './seed/seed.js'
import { isProd } from './config/env.js'

async function main() {
  await connectDB()
  // Demo data on an empty database: on by default in development; in production only when AUTO_SEED=true is set
  const autoSeed = isProd ? process.env.AUTO_SEED === 'true' || dbMode === 'ephemeral' : env.AUTO_SEED
  if (autoSeed && (await User.estimatedDocumentCount()) === 0) {
    logger.info('Empty database — loading the demo data (same as npm run seed)…')
    await seedDatabase({ quiet: true })
    logger.info('Demo data loaded. Sign in with alex@creativehub.demo / Password@123')
  }
  const app = createApp()
  const server = http.createServer(app)
  initRealtime(server)

  // Settle auctions whose time ran out (winner + fee frozen, both sides notified)
  const sweep = setInterval(() => settleEnded().catch((e) => logger.error(e)), env.AUCTION_SWEEP_MS)
  settleEnded().catch((e) => logger.error(e))

  server.listen(env.PORT, () => logger.info(`CreativeHub API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`))

  const shutdown = (signal) => {
    logger.info(`${signal} received, shutting down…`)
    clearInterval(sweep)
    server.close(async () => {
      await disconnectDB()
      process.exit(0)
    })
    setTimeout(() => process.exit(1), 10_000).unref()
  }
  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('unhandledRejection', (e) => logger.error(e))
}

main().catch((e) => {
  logger.error(`Failed to start: ${e.message}`)
  process.exit(1)
})
