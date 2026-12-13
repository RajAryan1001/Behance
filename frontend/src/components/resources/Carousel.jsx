import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

// Section with a 44px title and 32px round prev/next buttons; 3 cards per view with 44px gaps (reference measurements).
export default function Carousel({ title, children, className = '' }) {
  const ref = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const update = () => {
    const el = ref.current
    if (!el) return
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }
  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  const go = (d) => ref.current?.scrollBy({ left: d * (ref.current.clientWidth + 44), behavior: 'smooth' })
  const btn = 'flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white text-ink disabled:cursor-default disabled:text-neutral-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:disabled:text-neutral-600'
  return (
    <section className={className}>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[34px] font-extrabold leading-[1.3] tracking-[-0.88px] text-ink sm:text-[44px] dark:text-white">{title}</h2>
        <div className="flex shrink-0 gap-1.5">
          <button className={btn} onClick={() => go(-1)} disabled={edge.start} aria-label={`Previous ${title}`}><ChevronLeft size={18} /></button>
          <button className={btn} onClick={() => go(1)} disabled={edge.end} aria-label={`Next ${title}`}><ChevronRight size={18} /></button>
        </div>
      </div>
      <div
        ref={ref}
        onScroll={update}
        className="mt-5 grid snap-x snap-mandatory auto-cols-[85%] grid-flow-col gap-[44px] overflow-x-auto scroll-smooth scrollbar-none sm:auto-cols-[calc((100%-44px)/2)] lg:auto-cols-[calc((100%-88px)/3)]"
      >
        {children}
      </div>
    </section>
  )
}
