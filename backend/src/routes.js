import { Router } from 'express'
import mongoose from './config/mongoose.js'
import { dbMode } from './config/db.js'
import authRoutes from './modules/auth/auth.routes.js'
import userRoutes from './modules/users/user.routes.js'
import projectRoutes from './modules/projects/project.routes.js'
import moodboardRoutes from './modules/moodboards/moodboard.routes.js'
import messageRoutes from './modules/messages/message.routes.js'
import notificationRoutes from './modules/notifications/notification.routes.js'
import jobRoutes from './modules/jobs/job.routes.js'
import { servicesRouter, hireRouter } from './modules/services/service.routes.js'
import auctionRoutes from './modules/auctions/auction.routes.js'
import resourceRoutes from './modules/resources/resource.routes.js'
import searchRoutes from './modules/search/search.routes.js'
import marketplaceRoutes from './modules/marketplace/marketplace.routes.js'
import metaRoutes from './modules/meta/meta.routes.js'
import uploadRoutes from './modules/uploads/upload.routes.js'

const api = Router()

api.get('/health', (_req, res) =>
  res.json({ success: true, data: { status: 'ok', db: mongoose.connection.readyState === 1 ? 'up' : 'down', storage: dbMode, time: new Date().toISOString() } }),
)

api.use('/auth', authRoutes)
api.use('/users', userRoutes)
api.use('/projects', projectRoutes)
api.use('/moodboards', moodboardRoutes)
api.use('/conversations', messageRoutes)
api.use('/notifications', notificationRoutes)
api.use('/jobs', jobRoutes)
api.use('/services', servicesRouter)
api.use('/hire', hireRouter)
api.use('/auctions', auctionRoutes)
api.use('/resources', resourceRoutes)
api.use('/search', searchRoutes)
api.use('/marketplace', marketplaceRoutes)
api.use('/meta', metaRoutes)
api.use('/uploads', uploadRoutes)

export default api
