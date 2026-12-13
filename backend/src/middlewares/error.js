import mongoose from 'mongoose'
import multer from 'multer'
import { ApiError } from '../utils/ApiError.js'
import { logger } from '../config/logger.js'
import { isProd } from '../config/env.js'

export const notFound = (req, _res, next) => next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`))

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  let status = err.status || err.statusCode || 500
  let message = err.message || 'Something went wrong'
  let details = err.details

  if (err instanceof mongoose.Error.ValidationError) {
    status = 400
    message = 'Please fix the highlighted fields'
    details = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]))
  } else if (err instanceof mongoose.Error.CastError) {
    status = 404
    message = 'Not found'
  } else if (err?.code === 11000) {
    status = 409
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0]
    message = field ? `That ${field} is already taken` : 'Duplicate value'
    details = field ? { [field]: message } : undefined
  } else if (err instanceof multer.MulterError) {
    status = 400
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large' : err.message
  } else if (err?.type === 'entity.parse.failed') {
    status = 400
    message = 'Malformed JSON body'
  } else if (err instanceof mongoose.Error.VersionError) {
    status = 409
    message = 'This item changed while you were editing it — please retry'
  }

  if (status >= 500) logger.error(err)
  const body = { success: false, message: status >= 500 && isProd ? 'Internal server error' : message }
  if (details) body.errors = details
  if (!isProd && status >= 500 && !(err instanceof ApiError)) body.stack = err.stack
  res.status(status).json(body)
}
