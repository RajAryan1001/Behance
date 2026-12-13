import { useMemo } from 'react'
import { useAppSelector } from '../../app/hooks'
import FilterBar from './FilterBar'
import CategoryStrip from './CategoryStrip'
import ProjectGrid from './ProjectGrid'
import useBrowseParams from '../../hooks/useBrowseParams'
import useProjectGrid from '../../hooks/useProjectGrid'
import { selectAllUsers } from '../../features/users/usersSlice'
import { applyBrowseFilters } from '../../utils/filterProjects'

// FilterBar + category strip + filtered/sorted grid. `baseFilter` narrows the pool (e.g. a field or Best-of).
export default function BrowseSection({ baseFilter, defaultSort = 'recommended', hideField = false, showStrip = true, searchMode = 'local', emptyText, children, gridProps = {} }) {
  const [values, set, reset] = useBrowseParams({ sort: defaultSort })
  const users = useAppSelector(selectAllUsers)
  const pool = useProjectGrid({ filter: baseFilter, sort: values.sort })
  const projects = useMemo(() => applyBrowseFilters(pool, users, searchMode === 'global' ? { ...values, q: '' } : values), [pool, users, values, searchMode])
  const footer = typeof gridProps.after === 'function' ? gridProps.after(projects) : null
  return (
    <>
      <FilterBar values={values} set={set} reset={reset} hideField={hideField} resultCount={projects.length} searchMode={searchMode} />
      {showStrip && <div className="mb-6"><CategoryStrip /></div>}
      {children}
      <ProjectGrid
        projects={projects}
        emptyTitle="No projects match these filters"
        emptyText={emptyText || 'Try removing a filter or searching for something else.'}
        emptyAction={<button className="btn-outline" onClick={reset}>Clear filters</button>}
        {...gridProps}
      />
      {footer}
    </>
  )
}
