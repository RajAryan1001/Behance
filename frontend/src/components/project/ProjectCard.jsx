import { memo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { Bookmark, Lock, FileEdit, Award } from 'lucide-react'
import Img from '../common/Img'
import Avatar from '../common/Avatar'
import Dropdown from '../common/Dropdown'
import { openModal } from '../../features/ui/uiSlice'
import { selectAllUsers } from '../../features/users/usersSlice'
import { selectIsSaved } from '../../features/moodboards/moodboardsSlice'
import { compact } from '../../utils/format'
import useAuthGate from '../../hooks/useAuthGate'

const MASONRY_ASPECTS = ['aspect-[4/5]', 'aspect-[4/3]', 'aspect-square', 'aspect-[3/4]', 'aspect-[808/632]']

export const ThumbIcon = (props) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden {...props}>
    <path d="M1 7h2.6v8H1zM14.6 7.2c.3.3.4.7.4 1.1l-.9 5.6c-.1.6-.6 1.1-1.3 1.1H5V7l3.3-5.6c.2-.3.5-.4.8-.4.6 0 1.1.5 1.1 1.1L9.8 6h3.8c.4 0 .8.4 1 1.2z" />
  </svg>
)
export const EyeIcon = (props) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden {...props}>
    <path fill="currentColor" d="M8 3C4.4 3 1.6 5.4.5 8c1.1 2.6 3.9 5 7.5 5s6.4-2.4 7.5-5C14.4 5.4 11.6 3 8 3z" />
    <circle cx="8" cy="8" r="2.6" fill="#fff" className="dark:fill-neutral-950" />
  </svg>
)

export function ProBadge() {
  return <span className="inline-flex h-[18px] items-center rounded-[5px] bg-brand px-[6px] text-[11px] font-bold leading-none tracking-wide text-white">PRO</span>
}

function Owners({ project }) {
  const users = useAppSelector(selectAllUsers)
  const owner = users.find((u) => u.id === project.ownerId)
  const co = (project.coOwnerIds || []).map((id) => users.find((u) => u.id === id)).filter(Boolean)
  if (!owner) return null
  if (!co.length)
    return (
      <div className="mt-[7px] flex min-w-0 items-center gap-1.5">
        <Link to={`/profile/${owner.username}`} className="truncate text-[13px] leading-[16px] text-ink hover:underline dark:text-neutral-300">{owner.name}</Link>
        {owner.pro && <ProBadge />}
      </div>
    )
  return (
    <Dropdown
      className="mt-[7px]"
      menuClassName="w-60"
      trigger={({ toggle, open }) => (
        <button onClick={toggle} aria-expanded={open} className="flex items-center gap-1 text-[13px] leading-[16px] text-ink hover:underline dark:text-neutral-300">
          Multiple Owners
          <svg width="9" height="5" viewBox="0 0 9 5" aria-hidden><path d="M0 0h9L4.5 5z" fill="currentColor" /></svg>
        </button>
      )}
    >
      {[owner, ...co].map((u) => (
        <Link key={u.id} to={`/profile/${u.username}`} data-close className="menu-item">
          <Avatar user={u} size="sm" link={false} /> <span className="truncate font-medium">{u.name}</span>
          {u.pro && <span className="ml-auto"><ProBadge /></span>}
        </Link>
      ))}
    </Dropdown>
  )
}

function ProjectCard({ project, list, index = 0, masonry = false, showOwner = true }) {
  const location = useLocation()
  const dispatch = useAppDispatch()
  const appreciated = useAppSelector((s) => !!s.auth.user && !!s.social.appreciated[project.id])
  const saved = useAppSelector(selectIsSaved(project.id))
  const gate = useAuthGate()
  const count = project.baseAppreciations + (appreciated ? 1 : 0)
  const isDraft = project.status === 'draft'
  const to = isDraft ? `/project/${project.slug}/edit` : `/project/${project.slug}`
  const linkState = isDraft ? undefined : { background: location, list }

  const save = gate((e) => {
    e.preventDefault()
    e.stopPropagation()
    dispatch(openModal({ type: 'saveToMoodboard', props: { projectId: project.id } }))
  }, 'Sign in to save projects to moodboards')

  return (
    <article className={`group min-w-0 ${masonry ? 'mb-6 break-inside-avoid' : ''}`}>
      <div className="relative">
        <Link to={to} state={linkState} className="relative block overflow-hidden rounded-[4px] bg-neutral-100 dark:bg-neutral-800" aria-label={project.title}>
          <Img
            src={project.cover}
            alt={project.title}
            seed={project.id}
            className={`block w-full object-cover ${masonry ? MASONRY_ASPECTS[index % MASONRY_ASPECTS.length] : 'aspect-[286/224]'}`}
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
          <span className="absolute bottom-3 left-3 right-3 truncate text-[15px] font-bold text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">{project.title}</span>
        </Link>

        {project.bestOf && !isDraft && (
          <Link to="/best-of-behance" title="Featured in Best of CreativeHub" aria-label="Best of CreativeHub" className="absolute right-[10px] top-0">
            <svg width="26" height="38" viewBox="0 0 26 38" aria-hidden>
              <path d="M0 0h26v38l-13-7-13 7z" fill="#A88A57" />
              <path d="M0 0h26v2H0z" fill="#8E7448" />
            </svg>
            <Award size={13} strokeWidth={2.4} className="absolute left-[6.5px] top-[9px] text-white" />
          </Link>
        )}

        {isDraft ? (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-ink"><FileEdit size={12} /> Draft</span>
        ) : (
          <button
            onClick={save}
            aria-label={saved ? 'Saved to moodboard' : 'Save to moodboard'}
            className={`absolute left-3 top-3 inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold shadow-md transition-opacity ${
              saved ? 'bg-brand text-white opacity-100' : 'bg-white text-ink opacity-0 focus:opacity-100 group-hover:opacity-100'
            }`}
          >
            <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
          </button>
        )}
        {project.visibility === 'private' && <span className="absolute bottom-2 right-2 rounded-full bg-black/60 p-1 text-white"><Lock size={12} /></span>}
      </div>

      <div className="mt-2 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Link to={to} state={linkState} className="line-clamp-2 block text-[15px] font-bold leading-[18px] text-ink hover:underline dark:text-white" style={{ WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {project.title}
          </Link>
          {showOwner && <Owners project={project} />}
        </div>
        <div className="flex shrink-0 items-center pt-px text-[12px] font-bold leading-[14px] text-ink dark:text-neutral-200">
          <span className={`flex items-center ${appreciated ? 'text-brand' : ''}`} title={`${count.toLocaleString()} appreciations`}>
            <ThumbIcon className={`mr-1 ${appreciated ? 'text-brand' : 'text-[#959595]'}`} /> {compact(count)}
          </span>
          <span className="ml-[15px] flex items-center" title={`${project.views.toLocaleString()} views`}>
            <EyeIcon className="mr-1 text-[#959595]" /> {compact(project.views)}
          </span>
        </div>
      </div>
    </article>
  )
}

export default memo(ProjectCard)

// "Boost your best work" promo tile shown in the explore grid for non-Pro viewers.
export function PromoCard() {
  return (
    <article className="min-w-0">
      <Link
        to="/pro"
        className="relative flex aspect-[286/224] flex-col items-center justify-center overflow-hidden rounded-[4px] px-6 text-center"
        style={{
          background:
            'radial-gradient(120% 70% at 30% 105%, #1d63ff 0%, rgba(29,99,255,0) 55%), radial-gradient(90% 60% at 85% 110%, #ff7a2f 0%, rgba(255,122,47,0) 55%), radial-gradient(80% 55% at 55% 115%, #2ee6c8 0%, rgba(46,230,200,0) 60%), #000',
        }}
      >
        <span className="font-wide text-[clamp(17px,1.65vw,21px)] font-normal leading-[1.2] tracking-[-0.02em] text-white">
          Boost your best work
          <br />
          where it matters most.
        </span>
        <span className="mt-4 inline-flex h-8 items-center rounded-full bg-white px-5 text-[14px] font-semibold text-ink">Start Free Trial</span>
      </Link>
      <Link to="/pro" className="mt-2 block text-[15px] font-bold leading-[18px] text-ink hover:underline dark:text-white">Do more with CreativeHub Pro</Link>
    </article>
  )
}
