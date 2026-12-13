import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Minimal in-memory localStorage for the Node test environment
function installStorage({ quota = Infinity } = {}) {
  const data = new Map()
  globalThis.localStorage = {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => {
      if (String(v).length > quota) throw new DOMException('full', 'QuotaExceededError')
      data.set(k, String(v))
    },
    removeItem: (k) => data.delete(k),
  }
  return data
}

describe('persistence', () => {
  beforeEach(() => vi.resetModules())
  afterEach(() => {
    delete globalThis.localStorage
    vi.useRealTimers()
  })

  it('round-trips persisted slices and drops transient UI state', async () => {
    installStorage()
    const { writeState, loadState, STORAGE_KEY } = await import('./persist')
    writeState({ auth: { user: { id: 'me' } }, search: { recent: ['logo'] }, ui: { theme: 'dark', toasts: [{ id: 1 }], modal: { type: 'x' } }, catalog: { big: true } })
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(raw.catalog).toBeUndefined() // server data is never stored
    expect(raw.auth).toBeUndefined() // the session lives in the API's httpOnly cookie, not in storage
    const loaded = loadState()
    expect(loaded.search.recent).toEqual(['logo'])
    expect(loaded.ui).toMatchObject({ theme: 'dark', toasts: [], modal: null })
  })

  it('ignores data written by another storage version or corrupt JSON', async () => {
    installStorage()
    const { loadState, STORAGE_KEY } = await import('./persist')
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ __v: -1, auth: {} }))
    expect(loadState()).toBeUndefined()
    localStorage.setItem(STORAGE_KEY, '{oops')
    expect(loadState()).toBeUndefined()
  })

  it('reports a full storage once, then stays quiet', async () => {
    installStorage({ quota: 10 })
    const { writeState } = await import('./persist')
    expect(writeState({ ui: { theme: 'dark' } })).toBe('quota')
    expect(writeState({ ui: { theme: 'dark' } })).toBe(false)
  })

  it('never writes again after clearState (reset cannot be undone by a pending save)', async () => {
    installStorage()
    const { writeState, clearState, STORAGE_KEY } = await import('./persist')
    clearState()
    expect(writeState({ auth: {} })).toBe(false)
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('debounces writes through the listener middleware', async () => {
    vi.useFakeTimers()
    installStorage()
    const { makeStore } = await import('./store')
    const { STORAGE_KEY } = await import('./persist')
    const { toggleTheme } = await import('../features/ui/uiSlice')
    const store = makeStore(undefined)
    store.dispatch(toggleTheme())
    store.dispatch(toggleTheme())
    store.dispatch(toggleTheme())
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    await vi.advanceTimersByTimeAsync(300)
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(saved.ui.theme).toBe(store.getState().ui.theme)
  })
})
