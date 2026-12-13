import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { FileQuestion } from 'lucide-react'
import ProjectView from '../components/project/ProjectView'
import EmptyState from '../components/common/EmptyState'
import { fetchProjectBySlug, selectProjectBySlug } from '../features/projects/projectsSlice'
import { ME_ID } from '../features/auth/authSlice'

export default function ProjectPage() {
  const { slug } = useParams()
  const dispatch = useAppDispatch()
  const project = useAppSelector(selectProjectBySlug(slug))
  const [lookup, setLookup] = useState('idle') // idle | loading | done

  useEffect(() => setLookup('idle'), [slug])

  // Not in the store yet (e.g. published a moment ago by someone else): ask the API once
  useEffect(() => {
    if (project || lookup !== 'idle') return
    setLookup('loading')
    dispatch(fetchProjectBySlug(slug)).finally(() => setLookup('done'))
  }, [project, slug, lookup, dispatch])

  const hidden = project && project.ownerId !== ME_ID && (project.status !== 'published' || project.visibility === 'private')
  if (!project && lookup !== 'done') return <div className="flex justify-center py-24"><span className="h-8 w-8 animate-spin rounded-full border-4 border-brand/20 border-t-brand" aria-label="Loading" /></div>
  if (!project || hidden)
    return <EmptyState icon={FileQuestion} title="Project not found" text="It may have been deleted, made private, or the link is wrong." action={<Link to="/discover" className="btn-primary">Discover projects</Link>} />
  return <ProjectView project={project} />
}
