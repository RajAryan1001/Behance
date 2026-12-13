// Startup data loading: restore the session from the refresh cookie, then load everything the
// pages render into Redux in one go. Pages keep reading the store through the same selectors as
// before (this app's datasets are small, so holding them client-side keeps every page instant).
import { createAsyncThunk } from '@reduxjs/toolkit'
import { API_URL, api, getAll, getMyId, onExpired, refreshSession, toClient } from '../api/client'
import { dataLoaded, clearUserData } from './actions'
import { sessionLoaded, sessionEnded, setBootStatus } from '../features/auth/authSlice'
import { pushToast } from '../features/ui/uiSlice'
import { mapProject } from '../features/projects/projectsSlice'
import { mapBoard } from '../features/moodboards/moodboardsSlice'
import { mapConversation } from '../features/messages/messagesSlice'
import { mapNotification } from '../features/notifications/notificationsSlice'
import { mapApplication, mapBid, mapJob } from '../features/hiring/hiringSlice'
import { mapAuction } from '../features/auctions/auctionsSlice'
import { mapResourceState } from '../features/resources/resourcesSlice'
import { connectRealtime, disconnectRealtime } from './realtime'

export { dataLoaded, clearUserData }

const keyToId = ({ key, ...x }) => ({ ...x, id: key })
const stamp = ({ createdAt, ...x }) => ({ ...x, at: x.at || createdAt })

async function loadPublic() {
  const [users, follows, projects, jobs, services, auctions, articles, courses, liveEvents, events, commissions, apprenticeship, community] = await Promise.all([
    getAll('/users', { sort: 'popular' }, { limit: 100 }),
    api.get('/users/follow-graph'),
    getAll('/projects', { sort: 'recent' }),
    getAll('/jobs', { sort: 'recent' }, { limit: 100 }),
    getAll('/services', { sort: 'recommended' }, { limit: 100 }),
    getAll('/auctions', { status: 'all', sort: 'newest' }),
    api.get('/resources/articles'),
    api.get('/resources/courses'),
    api.get('/resources/live'),
    api.get('/resources/events'),
    api.get('/resources/commissions'),
    api.get('/resources/apprenticeship'),
    getAll('/moodboards/community', {}, { limit: 60 }),
  ])
  return { users, follows, projects, jobs, services, auctions, articles, courses, liveEvents, events, commissions, apprenticeship, community }
}

async function loadPrivate() {
  const myId = getMyId() // real id: API paths are not translated
  const [me, myProjects, myBoards, conversations, notifications, applications, myBids, posted, inquiries, serviceRequests, resources] = await Promise.all([
    api.get('/users/me'),
    getAll(`/projects/user/${myId}`),
    api.get('/moodboards/mine'),
    api.get('/conversations'),
    api.page('/notifications', { limit: 100 }).then((r) => r.data),
    api.get('/jobs/mine/applications'),
    api.get('/jobs/mine/bids'),
    api.get('/jobs/mine/posted'),
    api.get('/hire/inquiries/sent'),
    api.get('/services/requests/sent'),
    api.get('/resources/me'),
  ])
  // Bids other freelancers placed on my freelance jobs
  const bidsOnMine = (await Promise.all(posted.filter((j) => j.type === 'Freelance').map((j) => api.get(`/jobs/${j.id}/bids`)))).flat()
  return { me, myProjects, myBoards, conversations, notifications, applications, myBids, posted, inquiries, serviceRequests, resources, bidsOnMine }
}

/** Load public data (+ the signed-in user's data) and hand it to every slice via `dataLoaded`. */
export const reloadData = createAsyncThunk('app/reloadData', async (_arg, { getState, dispatch }) => {
  const authed = !!getState().auth.user && !!getMyId()
  const [pub, priv] = await Promise.all([loadPublic(), authed ? loadPrivate() : null])

  // Projects: the public list + my own drafts / private work. Appreciation flags come with them.
  const byId = new Map()
  const appreciated = {}
  for (const p of [...pub.projects, ...(priv?.myProjects || [])]) {
    byId.set(p.id, mapProject(p))
    if (p.appreciatedByMe) appreciated[p.id] = true
  }

  const postedIds = new Set((priv?.posted || []).map((j) => j.id))
  const bids = [...(priv?.myBids || []), ...(priv?.bidsOnMine || [])].map(mapBid)
  const boards = new Map()
  for (const b of [...pub.community, ...(priv?.myBoards || [])]) boards.set(b.id, mapBoard(b))

  if (priv) dispatch(sessionLoaded(priv.me))

  dispatch(
    dataLoaded({
      users: pub.users,
      follows: pub.follows,
      projects: [...byId.values()],
      appreciated,
      moodboards: [...boards.values()],
      auctions: pub.auctions.map(mapAuction),
      conversations: (priv?.conversations || []).map(mapConversation),
      notifications: (priv?.notifications || []).map(mapNotification),
      catalog: {
        jobs: pub.jobs.map(mapJob).filter((j) => !postedIds.has(j.id)),
        services: pub.services.map(({ owner, ...s }) => s),
        articles: pub.articles,
        courses: pub.courses,
        liveEvents: pub.liveEvents.map(keyToId),
        events: pub.events.map(keyToId),
        commissions: pub.commissions.map(keyToId),
        apprenticeship: { ...pub.apprenticeship, openPositions: (pub.apprenticeship.openPositions || []).map(keyToId) },
      },
      hiring: priv
        ? {
            postedJobs: priv.posted.map(mapJob),
            applications: priv.applications.map(mapApplication),
            jobBids: [...new Map(bids.map((b) => [b.id, b])).values()],
            savedJobs: priv.me.savedJobs || [],
            savedCreatives: priv.me.savedCreatives || [],
            inquiries: priv.inquiries.map(({ creator, ...q }) => stamp(q)),
            serviceRequests: priv.serviceRequests.map(({ service, requester, owner, ...r }) => stamp(r)),
          }
        : {},
      resources: priv ? mapResourceState(priv.resources) : null,
    }),
  )
  if (priv) connectRealtime(dispatch)
})

/**
 * Wait until the API answers /health. Free hosting (Render) puts the API to sleep when idle and the
 * first request can take ~50 s, so keep trying for up to two minutes while showing "waking up".
 */
async function waitForApi(dispatch, { totalMs = 120_000 } = {}) {
  const started = Date.now()
  for (let attempt = 0; ; attempt++) {
    try {
      const ctrl = new AbortController()
      const t = setTimeout(() => ctrl.abort(), 25_000)
      const res = await fetch(`${API_URL}/health`, { signal: ctrl.signal, cache: 'no-store' })
      clearTimeout(t)
      if (res.ok) return
    } catch {
      // not reachable yet
    }
    if (Date.now() - started > totalMs) throw new Error('The CreativeHub API is not responding.')
    if (attempt === 0) dispatch(setBootStatus({ status: 'waking' }))
    await new Promise((r) => setTimeout(r, 3000))
  }
}

/** First load: restore the session (refresh cookie) if there is one, then load data. */
export const bootstrap = createAsyncThunk('app/bootstrap', async (_arg, { dispatch }) => {
  dispatch(setBootStatus({ status: 'booting' }))
  try {
    await waitForApi(dispatch)
    try {
      const { user } = await refreshSession()
      dispatch(sessionLoaded(toClient(user)))
    } catch {
      // not signed in (or the session expired) — continue as a visitor
    }
    await dispatch(reloadData()).unwrap()
    dispatch(setBootStatus({ status: 'ready' }))
  } catch (e) {
    dispatch(setBootStatus({ status: 'error', error: e.message || 'Could not load CreativeHub' }))
  }
})

/** When a token refresh fails mid-session: sign out locally and reload as a visitor. */
export function installSessionExpiryHandler(store) {
  onExpired(() => {
    if (!store.getState().auth.user) return
    disconnectRealtime()
    store.dispatch(sessionEnded())
    store.dispatch(clearUserData())
    store.dispatch(pushToast({ type: 'info', message: 'Your session expired — please sign in again.' }))
    store.dispatch(reloadData())
  })
}
