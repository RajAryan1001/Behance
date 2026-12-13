import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import Img from '../common/Img'
import { TOOL_BADGE } from './toolBadges'


export function ToolBadge({ tool, size = 25 }) {
  const t = TOOL_BADGE[tool] || TOOL_BADGE.Suite
  const Icon = t.icon
  return (
    <span title={t.label} aria-label={t.label} style={{ width: size, height: size, background: t.bg }} className="flex shrink-0 items-center justify-center rounded-[5px] text-white">
      <Icon size={size * 0.6} strokeWidth={2.2} />
    </span>
  )
}

export default function LiveCard({ ev, watched }) {
  return (
    <Link to={`/resources/live/${ev.id}`} className="group block snap-start font-clean">
      <div className="relative overflow-hidden rounded">
        <Img src={ev.image} seed={ev.id} alt="" className="aspect-[371/209] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
        <span className="absolute bottom-2.5 left-2.5 rounded-[3px] bg-black/50 px-1.5 pb-px text-[12px] font-bold leading-[18px] text-white">{ev.duration}</span>
        <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-[3px] bg-black/50 px-1.5 text-[12px] font-bold leading-[18px] text-white"><Eye size={13} /> {ev.views}</span>
        {watched && <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[12px] font-semibold text-white">✓ Watched</span>}
      </div>
      <div className="mt-2 flex items-start justify-between gap-3">
        <p className="line-clamp-2 text-[20px] font-bold leading-[26px] text-ink group-hover:underline dark:text-white" style={{ WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{ev.title}</p>
        <ToolBadge tool={ev.tool} />
      </div>
      <p className="mt-2 text-[16px] leading-[20.8px] text-ink dark:text-neutral-300">{new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
    </Link>
  )
}
