import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Star, Heart, Award } from 'lucide-react'
import { FIELDS } from '../../data/fields'
import Img from '../common/Img'

// 44px photo tiles with a 70% black scrim, 6px radius, 8px gap — as on the reference.
export default function CategoryStrip() {
  const ref = useRef(null)
  const [edges, setEdges] = useState({ left: false, right: true })
  const update = () => {
    const el = ref.current
    if (!el) return
    setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 })
  }
  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  const scroll = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.7, behavior: 'smooth' })

  const tiles = [
    { to: '/for-you', label: 'For You', icon: Star, seed: 'strip-foryou' },
    { to: '/following', label: 'Following', icon: Heart, seed: 'strip-following' },
    { to: '/best-of-behance', label: 'Best of CreativeHub', icon: Award, seed: 'strip-best' },
    ...FIELDS.map((f) => ({ to: `/fields/${f.slug}`, label: f.name, seed: `${f.seed}-strip` })),
  ]

  return (
    <div className="relative">
      <div ref={ref} onScroll={update} className="flex gap-2 overflow-x-auto scroll-smooth scrollbar-none">
        {tiles.map(({ to, label, icon: Icon, seed }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `group relative flex h-11 shrink-0 items-center overflow-hidden rounded-[6px] ${isActive ? 'ring-2 ring-inset ring-white outline outline-2 outline-brand' : ''}`
            }
          >
            <Img src={`https://picsum.photos/seed/${seed}/360/88`} seed={seed} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
            <span className="absolute inset-0 bg-black/70 transition-colors group-hover:bg-black/60" />
            <span className="relative mx-8 flex items-center whitespace-nowrap text-[14px] font-semibold leading-none text-white">
              {Icon && <Icon size={20} strokeWidth={1.6} className="mr-2" />}
              {label}
            </span>
          </NavLink>
        ))}
      </div>
      {edges.left && (
        <div className="pointer-events-none absolute inset-y-0 left-0 flex w-24 items-center bg-gradient-to-r from-white via-white/80 to-transparent dark:from-neutral-950 dark:via-neutral-950/80">
          <button onClick={() => scroll(-1)} className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-[0_2px_8px_rgba(0,0,0,0.2)]" aria-label="Scroll categories left"><ChevronLeft size={22} /></button>
        </div>
      )}
      {edges.right && (
        <div className="pointer-events-none absolute inset-y-0 right-0 flex w-24 items-center justify-end bg-gradient-to-l from-white via-white/80 to-transparent dark:from-neutral-950 dark:via-neutral-950/80">
          <button onClick={() => scroll(1)} className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-[0_2px_8px_rgba(0,0,0,0.2)]" aria-label="Scroll categories right"><ChevronRight size={22} /></button>
        </div>
      )}
    </div>
  )
}
