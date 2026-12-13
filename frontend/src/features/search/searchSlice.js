import { createSelector, createSlice } from '@reduxjs/toolkit'
import { selectPublishedProjects } from '../projects/projectsSlice'
import { selectAllUsers } from '../users/usersSlice'
import { FIELDS } from '../../data/fields'

// Search query + filters live here. Results are DERIVED with memoised selectors
// (not stored) to avoid duplicating project/user data in state.
const initialState = {
  query: '',
  type: 'projects', // projects | people | categories
  filters: { field: 'all', tool: 'all', location: '', sort: 'recommended', availableOnly: false },
  recent: ['branding', 'poster', 'mobile app'],
}

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setQuery(state, { payload }) {
      state.query = payload
    },
    setSearchType(state, { payload }) {
      state.type = payload
    },
    setFilter(state, { payload: { key, value } }) {
      state.filters[key] = value
    },
    resetFilters(state) {
      state.filters = initialState.filters
    },
    commitSearch(state, { payload }) {
      const q = payload.trim()
      if (!q) return
      state.recent = [q, ...state.recent.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 6)
    },
    clearRecent(state) {
      state.recent = []
    },
  },
})

export const { setQuery, setSearchType, setFilter, resetFilters, commitSearch, clearRecent } = searchSlice.actions

const norm = (s) => (s || '').toString().toLowerCase()

export const sortProjects = (list, sort, appreciated = {}, commentsMap = {}) => {
  const arr = [...list]
  const score = (p) => p.baseAppreciations + (appreciated[p.id] ? 1 : 0)
  switch (sort) {
    case 'appreciated':
      return arr.sort((a, b) => score(b) - score(a))
    case 'viewed':
      return arr.sort((a, b) => b.views - a.views)
    case 'recent':
      return arr.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    case 'discussed':
      return arr.sort((a, b) => (b.commentsCount ?? commentsMap[b.id]?.length ?? 0) - (a.commentsCount ?? commentsMap[a.id]?.length ?? 0))
    default:
      // "Recommended": blend of featured, appreciations and recency
      return arr.sort((a, b) => (b.featured * 4000 + score(b) + b.views / 20) - (a.featured * 4000 + score(a) + a.views / 20))
  }
}

export const matchProject = (p, q, owner) => {
  if (!q) return true
  const field = FIELDS.find((f) => f.slug === p.field)?.name
  const hay = [p.title, p.description, field, owner?.name, ...(p.tags || []), ...(p.tools || [])].map(norm).join(' ')
  return q.split(/\s+/).every((w) => hay.includes(w))
}

const selectSearch = (s) => s.search
const selectAppreciated = (s) => s.social.appreciated

export const selectSearchResults = createSelector(
  [selectSearch, selectPublishedProjects, selectAllUsers, selectAppreciated],
  (search, projects, users, appreciated) => {
    const q = norm(search.query).trim()
    const { field, tool, location, sort, availableOnly } = search.filters
    const userMap = Object.fromEntries(users.map((u) => [u.id, u]))

    let p = projects.filter((x) => matchProject(x, q, userMap[x.ownerId]))
    if (field !== 'all') p = p.filter((x) => x.field === field)
    if (tool !== 'all') p = p.filter((x) => x.tools?.includes(tool))
    if (location) p = p.filter((x) => norm(userMap[x.ownerId]?.location).includes(norm(location)))
    p = sortProjects(p, sort, appreciated)

    let people = users.filter((u) =>
      !q || [u.name, u.username, u.location, u.bio, ...(u.skills || [])].map(norm).join(' ').includes(q),
    )
    if (location) people = people.filter((u) => norm(u.location).includes(norm(location)))
    if (availableOnly) people = people.filter((u) => u.availableForHire)
    if (field !== 'all') {
      const ownerIds = new Set(projects.filter((x) => x.field === field).map((x) => x.ownerId))
      people = people.filter((u) => ownerIds.has(u.id))
    }

    const categories = FIELDS.filter((f) => !q || norm(f.name).includes(q) || f.slug.includes(q))
    return { projects: p, people, categories }
  },
)

// Lightweight suggestions for the header search box
export const buildSuggestions = (q, projects, users) => {
  const n = norm(q).trim()
  if (!n) return { projects: [], people: [], fields: [] }
  return {
    projects: projects.filter((p) => norm(p.title).includes(n) || p.tags?.some((t) => norm(t).includes(n))).slice(0, 4),
    people: users.filter((u) => norm(u.name).includes(n) || norm(u.username).includes(n)).slice(0, 3),
    fields: FIELDS.filter((f) => norm(f.name).includes(n)).slice(0, 3),
  }
}

export default searchSlice.reducer
