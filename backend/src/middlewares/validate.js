import { ApiError } from '../utils/ApiError.js'

/**
 * Validate and coerce request parts with Zod schemas: validate({ body, query, params }).
 * Parsed values replace the originals, so controllers only ever see clean data.
 */
export const validate = (schemas) => (req, _res, next) => {
  const errors = {}
  for (const part of ['params', 'query', 'body']) {
    const schema = schemas[part]
    if (!schema) continue
    const result = schema.safeParse(req[part] ?? {})
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || part
        errors[key] = errors[key] || issue.message
      }
      continue
    }
    // req.query is a getter in Express 5, so shadow it with an own property
    Object.defineProperty(req, part, { value: result.data, writable: true, configurable: true, enumerable: true })
  }
  if (Object.keys(errors).length) throw ApiError.badRequest('Please fix the highlighted fields', errors)
  next()
}
