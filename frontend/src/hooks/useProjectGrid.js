import { useMemo } from 'react'
import { useAppSelector } from '../app/hooks'
import { selectPublishedProjects } from '../features/projects/projectsSlice'
import { sortProjects } from '../features/search/searchSlice'
import { selectCommentsByProject } from '../features/social/socialSlice'

// Returns published projects filtered by a predicate and sorted by a Behance-style sort key.
export default function useProjectGrid({ filter, sort = 'recommended' } = {}) {
  const projects = useAppSelector(selectPublishedProjects)
  const appreciated = useAppSelector((s) => s.social.appreciated)
  const comments = useAppSelector(selectCommentsByProject)
  return useMemo(() => {
    const list = filter ? projects.filter(filter) : projects
    return sortProjects(list, sort, appreciated, comments)
  }, [projects, filter, sort, appreciated, comments])
}
