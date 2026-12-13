import { createSelector, createSlice } from '@reduxjs/toolkit'
import { dataLoaded } from '../../app/actions'

/**
 * Read-mostly reference content loaded from the API at startup: the job board (other people's
 * jobs — mine live in hiring.postedJobs), services, articles, courses, live events, commissions and
 * the apprenticeship page. Components read it through the selectors below, exactly as before.
 */
export const initialCatalogState = {
  jobs: [],
  services: [],
  articles: [],
  courses: [],
  liveEvents: [],
  events: [],
  commissions: [],
  apprenticeship: { employers: [], mentors: [], openPositions: [], faq: [] },
}

const catalogSlice = createSlice({
  name: 'catalog',
  initialState: initialCatalogState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(dataLoaded, (state, { payload }) => Object.assign(state, payload.catalog))
  },
})

export default catalogSlice.reducer

// ---- Selectors -------------------------------------------------------------------------------
export const selectSeedJobs = (s) => s.catalog.jobs
export const selectServices = (s) => s.catalog.services
export const selectArticles = (s) => s.catalog.articles
export const selectCourses = (s) => s.catalog.courses
export const selectLiveEvents = (s) => s.catalog.liveEvents
export const selectCommissions = (s) => s.catalog.commissions
export const selectApprenticeship = (s) => s.catalog.apprenticeship

const byKey = (key) => (items) => new Map(items.map((it) => [it[key], it]))
const selectServiceMap = createSelector([selectServices], byKey('id'))
const selectArticleMap = createSelector([selectArticles], byKey('slug'))
const selectCourseMap = createSelector([selectCourses], byKey('slug'))
const selectLiveMap = createSelector([selectLiveEvents], byKey('id'))
const selectCommissionMap = createSelector([selectCommissions], byKey('id'))

/** Lookups take `(state, key)` so they can be used as `useAppSelector((s) => selectX(s, key))`. */
export const selectServiceById = (s, id) => selectServiceMap(s).get(id)
export const selectArticleBySlug = (s, slug) => selectArticleMap(s).get(slug)
export const selectCourseBySlug = (s, slug) => selectCourseMap(s).get(slug)
export const selectLiveEventById = (s, id) => selectLiveMap(s).get(id)
export const selectCommissionById = (s, id) => selectCommissionMap(s).get(String(id))

export const selectServicesByOwner = createSelector(
  [selectServices, (_s, ownerId) => ownerId],
  (services, ownerId) => services.filter((svc) => svc.ownerId === ownerId),
)
