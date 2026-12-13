// The Redux store wired to the API layer. The HTTP client is mocked: these tests check that the
// slices send the right requests, map responses into the shapes the pages read, and roll back
// optimistic updates when the server says no.
import { beforeEach, describe, expect, it, vi } from 'vitest'

const calls = []
const routes = new Map() // "METHOD /path" → handler(body) | value
const route = (key, value) => routes.set(key, value)
const respond = async (method, url, body) => {
  calls.push({ method, url, body })
  const handler = routes.get(`${method} ${url}`)
  if (handler === undefined) throw Object.assign(new Error(`No mock for ${method} ${url}`), { status: 404 })
  const v = typeof handler === 'function' ? await handler(body) : handler
  if (v instanceof Error) throw v
  return structuredClone(v)
}

vi.mock('../api/client', async (importOriginal) => {
  const real = await importOriginal()
  return {
    ...real,
    api: {
      get: (url, params) => respond('GET', url, params),
      post: (url, body) => respond('POST', url, body),
      put: (url, body) => respond('PUT', url, body),
      patch: (url, body) => respond('PATCH', url, body),
      delete: (url, body) => respond('DELETE', url, body),
      page: async (url, params) => ({ data: await respond('GET', url, params), meta: { page: 1, pages: 1 } }),
    },
    getAll: (url, params) => respond('GET', url, params),
    http: { post: async (url, body) => ({ data: { data: await respond('POST', url, body) } }) },
    ensureUploaded: async (x) => (Array.isArray(x) ? x.map((u) => (u.startsWith('data:') ? 'https://api/uploads/x.jpg' : u)) : x?.startsWith?.('data:') ? 'https://api/uploads/x.jpg' : x),
    refreshSession: async () => {
      throw new Error('no session')
    },
  }
})

const { makeTestStore } = await import('../test/testStore')
const { setSession, clearSession, toClient, serverId, ApiError } = await import('../api/client')
const { reloadData } = await import('./bootstrap')
const { login } = await import('../features/auth/authSlice')
const { selectAllUsers, selectIsFollowing, toggleFollow } = await import('../features/users/usersSlice')
const { selectAppreciationCount, toggleAppreciate } = await import('../features/social/socialSlice')
const { createProject } = await import('../features/projects/projectsSlice')
const { placeJobBid, selectAllJobs } = await import('../features/hiring/hiringSlice')
const { selectLiveEventById, selectCommissionById } = await import('../features/catalog/catalogSlice')

const REAL_ME = '64b000000000000000000001'
const publicRoutes = () => {
  route('GET /users', [{ id: 'u1', name: 'Mira', username: 'mira', location: 'Oslo, Norway', skills: [] }])
  route('GET /users/follow-graph', [['u1', 'u2']])
  route('GET /projects', [{ id: 'p1', slug: 'p-1', title: 'P1', ownerId: 'u1', status: 'published', visibility: 'public', appreciations: 10, appreciatedByMe: false, coOwnerIds: [] }])
  route('GET /jobs', [{ id: 'j1', title: 'Logo', type: 'Freelance', postedBy: null, budgetMin: 100, budgetMax: 200 }])
  route('GET /services', [{ id: 's1', title: 'Logo', ownerId: 'u1', owner: { id: 'u1' } }])
  route('GET /auctions', [])
  route('GET /resources/articles', [{ slug: 'a', title: 'A' }])
  route('GET /resources/courses', [])
  route('GET /resources/live', [{ key: 'lv1', title: 'Live' }])
  route('GET /resources/events', [])
  route('GET /resources/commissions', [{ key: '510201', title: 'Wristband', status: 'open' }])
  route('GET /resources/apprenticeship', { employers: [], mentors: [], openPositions: [{ key: 'op1', title: 'Apprentice' }], faq: [] })
  route('GET /moodboards/community', [])
}

beforeEach(() => {
  calls.length = 0
  routes.clear()
  clearSession()
  publicRoutes()
})

describe('API client helpers', () => {
  it('translates the signed-in user id to "me" in responses only', () => {
    setSession({ token: 't', userId: REAL_ME })
    expect(toClient({ ownerId: REAL_ME, list: [REAL_ME, 'u2'], nested: { by: REAL_ME }, text: 'hello' })).toEqual({ ownerId: 'me', list: ['me', 'u2'], nested: { by: 'me' }, text: 'hello' })
    expect(serverId('me')).toBe(REAL_ME)
    expect(serverId('u2')).toBe('u2')
    clearSession()
    expect(toClient({ ownerId: REAL_ME })).toEqual({ ownerId: REAL_ME })
  })

  it('carries field errors on ApiError', () => {
    const e = new ApiError('Bad', { status: 400, fieldErrors: { email: 'Taken' } })
    expect(e.fieldErrors.email).toBe('Taken')
  })
})

describe('loading data', () => {
  it('maps the API into the shapes the pages read (visitor)', async () => {
    const store = makeTestStore()
    await store.dispatch(reloadData()).unwrap()
    const s = store.getState()
    expect(s.projects.items[0]).toMatchObject({ id: 'p1', baseAppreciations: 10 })
    expect(selectAllUsers(s)).toHaveLength(1)
    expect(s.users.follows).toEqual([['u1', 'u2']])
    expect(selectAllJobs(s).map((j) => j.id)).toEqual(['j1'])
    expect(selectLiveEventById(s, 'lv1').title).toBe('Live') // server `key` → frontend `id`
    expect(selectCommissionById(s, '510201').title).toBe('Wristband')
    expect(s.catalog.apprenticeship.openPositions[0].id).toBe('op1')
    expect(s.catalog.services[0].owner).toBeUndefined()
    expect(calls.some((c) => c.url === '/conversations')).toBe(false) // no private calls for visitors
  })

  it('signs in, then loads the private data with my own id mapped to "me"', async () => {
    route('POST /auth/login', { user: { id: REAL_ME, name: 'Alex', username: 'alex', onboardingDone: true }, accessToken: 'tok' })
    route('GET /users/me', { id: 'me', name: 'Alex', username: 'alex', onboardingDone: true, savedJobs: ['j1'], savedCreatives: [] })
    route(`GET /projects/user/${REAL_ME}`, [{ id: 'p9', slug: 'draft', title: 'Draft', ownerId: 'me', status: 'draft', appreciations: 0 }])
    route('GET /moodboards/mine', [{ id: 'b1', ownerId: 'me', name: 'Mine', projectIds: ['p1'] }])
    route('GET /conversations', [{ id: 'c1', participantId: 'u1', unread: 2, lastMessage: { from: 'u1', text: 'Hi', at: '2026-01-01' } }])
    route('GET /notifications', [{ id: 'n1', type: 'follow', actorId: 'u1', read: false, createdAt: '2026-01-01' }])
    route('GET /jobs/mine/applications', [])
    route('GET /jobs/mine/bids', [{ id: 'b9', jobId: 'j1', bidderId: 'me', amount: 150, days: 3, status: 'pending', createdAt: '2026-01-01' }])
    route('GET /jobs/mine/posted', [])
    route('GET /hire/inquiries/sent', [])
    route('GET /services/requests/sent', [])
    route('GET /resources/me', { savedArticles: ['a'], completedCourses: [], registeredEvents: [], commissionApplications: [{ id: 'ca1', commissionKey: '510201', status: 'In review' }], payoutsConnected: true })

    const store = makeTestStore()
    const user = await store.dispatch(login({ email: 'alex@x.io', password: 'pw' })).unwrap()
    expect(user.id).toBe('me')
    const s = store.getState()
    expect(s.auth.user.name).toBe('Alex')
    expect(s.projects.items.map((p) => p.id).sort()).toEqual(['p1', 'p9'])
    expect(s.messages.conversations[0]).toMatchObject({ id: 'c1', unread: 2, loaded: false })
    expect(s.messages.conversations[0].messages[0].text).toBe('Hi')
    expect(s.notifications.items[0].at).toBe('2026-01-01')
    expect(s.hiring.savedJobs).toEqual(['j1'])
    expect(s.hiring.jobBids[0].at).toBe('2026-01-01')
    expect(s.resources.commissionApplications[0].id).toBe('510201')
    expect(s.resources.payoutsConnected).toBe(true)
    expect(selectAllUsers(s).some((u) => u.id === 'me')).toBe(true)
  })
})

describe('optimistic actions', () => {
  const signedInStore = async () => {
    const store = makeTestStore()
    await store.dispatch(reloadData()).unwrap()
    store.dispatch({ type: 'auth/sessionLoaded', payload: { id: 'me', name: 'Alex' } })
    return store
  }

  it('appreciate flips at once and calls the API', async () => {
    const store = await signedInStore()
    route('POST /projects/p1/appreciate', { appreciated: true, appreciations: 11 })
    const p = store.getState().projects.items[0]
    const pending = store.dispatch(toggleAppreciate('p1'))
    expect(selectAppreciationCount(p)(store.getState())).toBe(11) // before the server answers
    await pending
    expect(calls.at(-1)).toMatchObject({ method: 'POST', url: '/projects/p1/appreciate' })
  })

  it('rolls an appreciation back when the request fails', async () => {
    const store = await signedInStore()
    route('POST /projects/p1/appreciate', new ApiError('Project not found', { status: 404 }))
    const action = await store.dispatch(toggleAppreciate('p1'))
    expect(action.type).toMatch(/rejected$/)
    expect(action.payload.message).toBe('Project not found')
    expect(store.getState().social.appreciated.p1).toBeUndefined()
  })

  it('follow is optimistic and reversible', async () => {
    const store = await signedInStore()
    route('POST /users/u1/follow', { following: true })
    await store.dispatch(toggleFollow('u1'))
    expect(selectIsFollowing('u1')(store.getState())).toBe(true)
    route('DELETE /users/u1/follow', new ApiError('offline'))
    await store.dispatch(toggleFollow('u1'))
    expect(selectIsFollowing('u1')(store.getState())).toBe(true) // rolled back to "following"
  })
})

describe('writes', () => {
  it('uploads picked images before creating a project and stores the mapped result', async () => {
    const store = makeTestStore()
    route('POST /projects', (body) => ({ id: 'p2', slug: 'new', title: body.title, ownerId: 'me', status: 'published', appreciations: 0, images: body.images, cover: body.cover }))
    const p = await store.dispatch(createProject({ title: 'New', images: [{ id: 'local', url: 'data:image/png;base64,AAA', caption: '' }], cover: 'data:image/png;base64,AAA', status: 'published' })).unwrap()
    const sent = calls.find((c) => c.url === '/projects').body
    expect(sent.images).toEqual([{ url: 'https://api/uploads/x.jpg', caption: '' }])
    expect(sent.cover).toBe('https://api/uploads/x.jpg')
    expect(p.baseAppreciations).toBe(0)
    expect(store.getState().projects.items[0].id).toBe('p2')
  })

  it('surfaces server validation errors to forms via unwrap()', async () => {
    const store = makeTestStore()
    route('POST /jobs/j1/bids', new ApiError('That is far above the budget', { status: 400, fieldErrors: { amount: 'Too high' } }))
    await expect(store.dispatch(placeJobBid({ jobId: 'j1', amount: 99999, days: 3, note: 'x' })).unwrap()).rejects.toMatchObject({
      message: 'That is far above the budget',
      fieldErrors: { amount: 'Too high' },
    })
  })
})
