// LocalStorage persistence for selected Redux slices (see listeners.js for when it runs).
// Bump STORAGE_VERSION whenever a persisted slice's shape changes so stale caches are dropped.
export const STORAGE_KEY = 'creativehub:state'
export const STORAGE_VERSION = 5

/**
 * Slices written to storage. Everything else comes from the API on each load (see bootstrap.js);
 * only local preferences (theme, layout, settings) and recent searches stay in the browser.
 */
export const PERSISTED_SLICES = ['ui', 'search']

const hasStorage = () => {
  try {
    return typeof localStorage !== 'undefined'
  } catch {
    return false
  }
}

/** Read the persisted slices for `preloadedState`; returns undefined when absent, stale or corrupt. */
export function loadState() {
  if (!hasStorage()) return undefined
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return undefined
    const { __v, ...parsed } = JSON.parse(raw)
    if (__v !== STORAGE_VERSION) return undefined
    // Transient UI state is never restored
    if (parsed.ui) parsed.ui = { ...parsed.ui, modal: null, toasts: [], mobileNavOpen: false }
    return Object.fromEntries(Object.entries(parsed).filter(([k]) => PERSISTED_SLICES.includes(k)))
  } catch {
    return undefined
  }
}

let latest = null
let quotaWarned = false
let disabled = false // set by clearState so a pending write cannot resurrect wiped data

/**
 * Write the persisted slices. Returns true on success, 'quota' the first time storage is full
 * (so the caller can warn once), false otherwise.
 */
export function writeState(state) {
  latest = state
  if (disabled || !hasStorage()) return false
  const out = { __v: STORAGE_VERSION }
  PERSISTED_SLICES.forEach((k) => (out[k] = state[k]))
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(out))
    quotaWarned = false
    latest = null
    return true
  } catch {
    if (quotaWarned) return false
    quotaWarned = true
    return 'quota'
  }
}

/** Remember the newest state so `flushState` can write it if the tab closes mid-debounce. */
export const trackState = (state) => {
  latest = state
}

export function flushState() {
  if (latest) writeState(latest)
}

export function clearState() {
  disabled = true
  latest = null
  if (hasStorage()) localStorage.removeItem(STORAGE_KEY)
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushState)
  window.addEventListener('beforeunload', flushState)
}
