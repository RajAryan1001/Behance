import mongoose from 'mongoose'
import { ApiError } from './ApiError.js'

export const slugify = (s) =>
  String(s ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'untitled'

/** Escape user input before using it inside a RegExp (prevents ReDoS / regex injection). */
export const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
export const searchRegex = (q) => new RegExp(escapeRegex(String(q).trim()), 'i')

export const isObjectId = (v) => mongoose.isValidObjectId(v) && String(new mongoose.Types.ObjectId(v)) === String(v)

/** Throw 404 instead of a CastError when an id in the URL is malformed. */
export const assertObjectId = (v, what = 'Resource') => {
  if (!isObjectId(v)) throw ApiError.notFound(`${what} not found`)
  return v
}

export const sameId = (a, b) => a != null && b != null && String(a) === String(b)

/** Parse ?page=&limit= with sane bounds. */
export function paginate(query, { defaultLimit = 24, maxLimit = 100 } = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1)
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit))
  return { page, limit, skip: (page - 1) * limit }
}

export const pageMeta = ({ page, limit }, total) => ({ page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) })

export const randomSuffix = (n = 5) => Math.random().toString(36).slice(2, 2 + n)

/** Pick only the listed keys that are not undefined. */
export const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]))
