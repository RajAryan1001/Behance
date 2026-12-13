import { matchProject } from '../features/search/searchSlice'

export const applyBrowseFilters = (projects, users, { field, tool, location, q }) => {
  const userMap = Object.fromEntries(users.map((u) => [u.id, u]))
  const query = (q || '').toLowerCase().trim()
  return projects.filter(
    (p) =>
      (field === 'all' || p.field === field) &&
      (tool === 'all' || p.tools?.includes(tool)) &&
      (!location || (userMap[p.ownerId]?.location || '').toLowerCase().includes(location.toLowerCase())) &&
      matchProject(p, query, userMap[p.ownerId]),
  )
}
