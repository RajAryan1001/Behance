import { Router } from 'express'
import { requireAuth } from '../../middlewares/auth.js'
import { imageUpload, storeUploads } from '../../middlewares/upload.js'
import { ApiError } from '../../utils/ApiError.js'
import { created } from '../../utils/response.js'

const r = Router()

// POST /api/uploads/images  (multipart/form-data, field name "images", up to 12 files)
// → [{ url, name, size, type }]. Use the URLs in project.images / avatar / cover / auction image.
r.post('/images', requireAuth, imageUpload.array('images', 12), async (req, res) => {
  if (!req.files?.length) throw ApiError.badRequest('Attach at least one image in the "images" field')
  created(res, await storeUploads(req.files))
})

export default r
