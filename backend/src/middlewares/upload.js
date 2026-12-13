import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { Readable } from 'node:stream'
import multer from 'multer'
import mongoose from '../config/mongoose.js'
import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

/**
 * Image storage, chosen with UPLOAD_STORAGE:
 *  • "disk"  (default in development) — files in backend/uploads, served by express.static
 *  • "mongo" (use on Render/Heroku/Railway, whose disks are wiped on restart) — files in MongoDB
 *    GridFS (bucket "uploads"), streamed by GET /uploads/:name
 * Either way the public URL is `${SERVER_URL}/uploads/<name>` (relative when SERVER_URL is empty).
 */
export const USE_MONGO = env.UPLOAD_STORAGE === 'mongo'
export const UPLOAD_ROOT = path.resolve(env.UPLOAD_DIR)
if (!USE_MONGO) fs.mkdirSync(UPLOAD_ROOT, { recursive: true })

const IMAGE_TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' }
const MIME_BY_EXT = Object.fromEntries(Object.entries(IMAGE_TYPES).map(([m, e]) => [e, m]))
const newName = (mimetype) => `${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}${IMAGE_TYPES[mimetype]}`

const storage = USE_MONGO
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, UPLOAD_ROOT),
      filename: (_req, file, cb) => cb(null, newName(file.mimetype)),
    })

export const imageUpload = multer({
  storage,
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024, files: 12 },
  fileFilter: (_req, file, cb) =>
    IMAGE_TYPES[file.mimetype] ? cb(null, true) : cb(ApiError.badRequest(`${file.originalname}: only JPG, PNG, WEBP or GIF images are allowed`)),
})

export const publicUrlFor = (filename) => `${env.SERVER_URL.replace(/\/$/, '')}/uploads/${filename}`

const bucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' })

/** Persist multer's files and return their public descriptions. */
export async function storeUploads(files) {
  const out = []
  for (const f of files) {
    let filename = f.filename
    if (USE_MONGO) {
      filename = newName(f.mimetype)
      await new Promise((resolve, reject) => {
        Readable.from(f.buffer)
          .pipe(bucket().openUploadStream(filename, { metadata: { contentType: f.mimetype, originalName: f.originalname } }))
          .on('finish', resolve)
          .on('error', reject)
      })
    }
    out.push({ url: publicUrlFor(filename), name: f.originalname, size: f.size, type: f.mimetype })
  }
  return out
}

/** GET /uploads/:name when files live in GridFS. */
export async function serveFromMongo(req, res, next) {
  const name = String(req.params.name || '')
  if (!/^[a-z0-9-]+\.(jpg|png|webp|gif)$/i.test(name)) return next()
  const file = await bucket().find({ filename: name }).limit(1).next()
  if (!file) return next()
  res.set({
    'Content-Type': file.metadata?.contentType || MIME_BY_EXT[path.extname(name).toLowerCase()] || 'application/octet-stream',
    'Content-Length': String(file.length),
    'Cache-Control': 'public, max-age=31536000, immutable',
  })
  bucket().openDownloadStream(file._id).on('error', next).pipe(res)
}
