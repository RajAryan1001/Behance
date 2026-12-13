import { useEffect, useMemo, useRef, useState } from 'react'
import { FolderSearch } from 'lucide-react'
import { useAppSelector } from '../../app/hooks'
import ProjectCard, { PromoCard } from './ProjectCard'
import EmptyState from '../common/EmptyState'

const PAGE = 24

// Responsive project grid with incremental loading. `layout` follows the user's view toggle unless forced.
export default function ProjectGrid({ projects, layout, emptyTitle = 'No projects found', emptyText, emptyAction, showOwner = true, cols, promoAt = -1, limit }) {
  const prefLayout = useAppSelector((s) => s.ui.gridLayout || 'grid')
  const mode = layout || prefLayout
  const [count, setCount] = useState(PAGE)
  const sentinel = useRef(null)
  const list = useMemo(() => projects.map((p) => p.slug), [projects])

  useEffect(() => setCount(PAGE), [projects])

  useEffect(() => {
    const el = sentinel.current
    if (!el || count >= projects.length) return
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && setCount((c) => c + PAGE), { rootMargin: '600px' })
    io.observe(el)
    return () => io.disconnect()
  }, [count, projects.length])

  if (!projects.length) return <EmptyState icon={FolderSearch} title={emptyTitle} text={emptyText} action={emptyAction} />

  const visible = projects.slice(0, limit ? Math.min(limit, count) : count)
  // Reference: 286px cards with 24px gutters at 1280px -> auto-fill columns of min 270px
  const gridCols = cols || 'grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))]'
  const masonryCols = 'columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6'
  return (
    <>
      {mode === 'masonry' ? (
        <div className={masonryCols}>
          {visible.map((p, i) => <ProjectCard key={p.id} project={p} list={list} index={i} masonry showOwner={showOwner} />)}
        </div>
      ) : (
        <div className={`grid gap-6 ${gridCols}`}>
          {visible.flatMap((p, i) => [
            i === promoAt ? <PromoCard key="promo" /> : null,
            <ProjectCard key={p.id} project={p} list={list} showOwner={showOwner} />,
          ]).filter(Boolean)}
        </div>
      )}
      {!limit && count < projects.length && (
        <div ref={sentinel} className="flex justify-center py-10">
          <button className="btn-outline" onClick={() => setCount((c) => c + PAGE)}>Load more</button>
        </div>
      )}
    </>
  )
}
