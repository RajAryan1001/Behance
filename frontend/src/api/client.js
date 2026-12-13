// Axios client for the CreativeHub API (../backend).
//
// • Access token lives in memory only; the refresh token is an httpOnly cookie set by the API.
//   On a 401 the client refreshes once (shared between parallel requests) and retries.
// • The signed-in user's real id is translated to the frontend's 'me' (ME_ID) on the way in and
//   back on the way out, so every `ownerId === ME_ID` check in the UI keeps working unchanged.
import axios from 'axios'

// Default '/api': same origin, forwarded to the backend by the Vite dev proxy (vite.config.js).
// Set VITE_API_URL to a full URL (https://api.example.com/api) when the API lives elsewhere.
export const API_URL = (import.meta.env?.VITE_API_URL || '/api').replace(/\/$/, '')
// Socket.IO: same origin when the API is proxied, otherwise the API's host
// VITE_SOCKET_URL: connect Socket.IO straight to the API host (needed on Vercel, whose rewrites
// don't carry WebSockets). Otherwise same origin when proxied, or the API's host.
export const SOCKET_URL = import.meta.env?.VITE_SOCKET_URL || (/^https?:/.test(API_URL) ? API_URL.replace(/\/api$/, '') : undefined)
export const ME = 'me'

let accessToken = null
let myId = null
let onSessionExpired = null

export const setSession = ({ token = accessToken, userId = myId } = {}) => {
  accessToken = token
  myId = userId ? String(userId) : null
}
export const clearSession = () => {
  accessToken = null
  myId = null
}
export const getAccessToken = () => accessToken
export const getMyId = () => myId
export const onExpired = (fn) => (onSessionExpired = fn)

// ---- id translation -------------------------------------------------------------------------
/** Replace the signed-in user's id with 'me' anywhere in a response. */
export function toClient(value) {
  if (!myId || value == null) return value
  if (typeof value === 'string') return value === myId ? ME : value
  if (Array.isArray(value)) return value.map(toClient)
  if (typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) out[k] = toClient(v)
    return out
  }
  return value
}

/** Replace 'me' with the real id (request bodies, params and URL segments). */
export function toServer(value) {
  if (value == null) return value
  if (value === ME) return myId
  if (Array.isArray(value)) return value.map(toServer)
  if (typeof value === 'object' && !(value instanceof FormData) && !(value instanceof Blob)) {
    const out = {}
    for (const [k, v] of Object.entries(value)) out[k] = toServer(v)
    return out
  }
  return value
}
export const serverId = (id) => (id === ME ? myId : id)

// ---- errors ---------------------------------------------------------------------------------
export class ApiError extends Error {
  constructor(message, { status = 0, fieldErrors = {} } = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function normalizeError(error) {
  if (error instanceof ApiError) return error
  const res = error.response
  if (!res) return new ApiError('Can’t reach the CreativeHub API. Is the backend running (npm run dev in the backend folder)?', { status: 0 })
  return new ApiError(res.data?.message || `Request failed (${res.status})`, { status: res.status, fieldErrors: res.data?.errors || {} })
}

// ---- axios instance ---------------------------------------------------------------------------
export const http = axios.create({ baseURL: API_URL, withCredentials: true, timeout: 30000 })

http.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  // Outgoing ids are translated explicitly with serverId() where needed — never automatically, so
  // free text such as a message saying "me" is sent untouched (and /users/me routes keep working).
  return config
})

let refreshing = null
/** POST /auth/refresh using the cookie. One in-flight refresh is shared by every caller. */
export function refreshSession() {
  if (!refreshing) {
    refreshing = axios
      .post(`${API_URL}/auth/refresh`, {}, { withCredentials: true, timeout: 15000 })
      .then((r) => {
        const { user, accessToken: token } = r.data.data
        setSession({ token, userId: user.id })
        return r.data.data
      })
      .catch((e) => {
        clearSession()
        throw normalizeError(e)
      })
      .finally(() => {
        refreshing = null
      })
  }
  return refreshing
}

http.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { config, response } = error
    const isAuthCall = config?.url?.startsWith('/auth/')
    if (response?.status === 401 && config && !config._retried && !isAuthCall && accessToken) {
      config._retried = true
      try {
        await refreshSession()
        return http(config)
      } catch {
        onSessionExpired?.()
      }
    }
    return Promise.reject(normalizeError(error))
  },
)

// ---- helpers: return `data` (ids translated), or `{ data, meta }` with withMeta -------------------
const unwrap = (res) => toClient(res.data.data)
export const api = {
  get: (url, params) => http.get(url, { params }).then(unwrap),
  post: (url, body) => http.post(url, body).then(unwrap),
  put: (url, body) => http.put(url, body).then(unwrap),
  patch: (url, body) => http.patch(url, body).then(unwrap),
  delete: (url, body) => http.delete(url, { data: body }).then((r) => (r.status === 204 ? null : unwrap(r))),
  page: (url, params) => http.get(url, { params }).then((r) => ({ data: toClient(r.data.data), meta: r.data.meta })),
}

/** Fetch every page of a paginated list (this app's datasets are small enough to hold in Redux). */
export async function getAll(url, params = {}, { limit = 60, maxPages = 50 } = {}) {
  const out = []
  for (let page = 1; page <= maxPages; page++) {
    const { data, meta } = await api.page(url, { ...params, page, limit })
    out.push(...data)
    if (!meta || page >= meta.pages) break
  }
  return out
}

// ---- uploads --------------------------------------------------------------------------------
const dataUrlToBlob = async (dataUrl) => (await fetch(dataUrl)).blob()

/**
 * Make sure every image is a server URL: data: / blob: URLs (from the upload pickers) are
 * uploaded to POST /uploads/images in one request; http(s) URLs pass through unchanged.
 */
export async function ensureUploaded(urls) {
  const list = [].concat(urls)
  const local = list.map((u, i) => [u, i]).filter(([u]) => typeof u === 'string' && /^(data|blob):/.test(u))
  if (!local.length) return Array.isArray(urls) ? list : list[0]
  const form = new FormData()
  for (const [u, i] of local) {
    const blob = await dataUrlToBlob(u)
    const ext = (blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg')
    form.append('images', blob, `image-${i}.${ext}`)
  }
  const uploaded = await http.post('/uploads/images', form).then(unwrap)
  const out = [...list]
  local.forEach(([, i], k) => (out[i] = uploaded[k].url))
  return Array.isArray(urls) ? out : out[0]
}
