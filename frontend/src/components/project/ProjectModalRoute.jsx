import { useEffect } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import ProjectView from './ProjectView'
import { selectProjectBySlug } from '../../features/projects/projectsSlice'

// Behance-style overlay: project opens above the grid it was clicked from.
export default function ProjectModalRoute() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const project = useAppSelector(selectProjectBySlug(slug))
  const { background, list = [] } = location.state || {}
  const idx = list.indexOf(slug)
  const prev = idx > 0 ? list[idx - 1] : null
  const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null

  const close = () => navigate(`${background.pathname}${background.search || ''}`, { replace: false })
  const go = (s) => navigate(`/project/${s}`, { state: { background, list }, replace: true })

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prevOverflow }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft' && prev) go(prev)
      if (e.key === 'ArrowRight' && next) go(next)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    document.getElementById('project-overlay')?.scrollTo(0, 0)
  }, [slug])

  if (!project) return null
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={project.title}>
      <div className="absolute inset-0 bg-black/85 animate-fadeIn" onClick={close} />
      <div id="project-overlay" className="absolute inset-0 overflow-y-auto" onClick={(e) => e.target === e.currentTarget && close()}>
        <button onClick={close} className="fixed right-4 top-3 z-30 flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10" aria-label="Close project"><X size={24} /></button>
        {prev && <button onClick={() => go(prev)} className="fixed left-3 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow md:flex" aria-label="Previous project"><ChevronLeft /></button>}
        {next && <button onClick={() => go(next)} className="fixed right-3 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow md:flex xl:right-24" aria-label="Next project"><ChevronRight /></button>}
        <div className="mx-auto max-w-[1400px] px-0 sm:px-12 xl:px-24 animate-slideUp" onClick={(e) => e.target === e.currentTarget && close()}>
          <ProjectView key={project.id} project={project} inModal />
        </div>
      </div>
    </div>
  )
}
