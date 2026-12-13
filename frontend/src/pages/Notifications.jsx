import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { Bell, ThumbsUp, UserPlus, MessageSquare, Award, Mail, Briefcase, Check, Trash2, Rocket, CircleDot } from 'lucide-react'
import Avatar from '../components/common/Avatar'
import Tabs from '../components/common/Tabs'
import EmptyState from '../components/common/EmptyState'
import { clearNotifications, markAllRead, markRead, removeNotification, toggleRead } from '../features/notifications/notificationsSlice'
import { selectAllUsers } from '../features/users/usersSlice'
import { selectAllJobs } from '../features/hiring/hiringSlice'
import { timeAgo } from '../utils/format'

const ICONS = { appreciate: ThumbsUp, follow: UserPlus, 'you-followed': UserPlus, comment: MessageSquare, featured: Award, message: Mail, job: Briefcase, application: Briefcase, published: Rocket }

export default function Notifications() {
  const dispatch = useAppDispatch()
  const items = useAppSelector((s) => s.notifications.items)
  const users = useAppSelector(selectAllUsers)
  const projects = useAppSelector((s) => s.projects.items)
  const jobs = useAppSelector(selectAllJobs)
  const [tab, setTab] = useState('all')
  const list = tab === 'unread' ? items.filter((n) => !n.read) : items
  const unread = items.filter((n) => !n.read).length

  const describe = (n) => {
    const actor = users.find((u) => u.id === n.actorId)
    const project = projects.find((p) => p.id === n.projectId)
    const job = jobs.find((j) => j.id === n.jobId)
    const P = project ? <Link to={`/project/${project.slug}`} className="font-semibold hover:underline">{project.title}</Link> : 'a project'
    const A = actor ? <Link to={`/profile/${actor.username}`} className="font-semibold hover:underline">{actor.name}</Link> : 'Someone'
    switch (n.type) {
      case 'appreciate': return { actor, body: <>{A} appreciated your project {P}</> }
      case 'follow': return { actor, body: <>{A} started following you</> }
      case 'you-followed': return { actor, body: <>You followed {A}</> }
      case 'comment': return { actor, body: <>{A} commented on {P}: “{n.text}”</> }
      case 'featured': return { body: <>{P} was featured in Best of CreativeHub 🎉</> }
      case 'message': return { actor, body: <>{A} sent you a <Link to="/messages" className="font-semibold hover:underline">message</Link></> }
      case 'job': return { body: <>New job matching your skills: {job ? <Link to={`/jobs/${job.id}`} className="font-semibold hover:underline">{job.title}</Link> : 'a job'}</> }
      case 'application': return { body: <>{n.text} — {job && <Link to={`/jobs/${job.id}`} className="font-semibold hover:underline">{job.title}</Link>}</> }
      case 'published': return { body: <>Your project {P} is live 🚀</> }
      default: return { body: n.link ? <Link to={n.link} className="hover:underline">{n.text}</Link> : n.text }
    }
  }

  return (
    <div className="container-x max-w-3xl py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">Notifications</h1>
        <div className="flex gap-2">
          <button className="btn-outline btn-sm" disabled={!unread} onClick={() => dispatch(markAllRead())}><Check size={14} /> Mark all read</button>
          <button className="btn-ghost btn-sm" disabled={!items.length} onClick={() => dispatch(clearNotifications())}><Trash2 size={14} /> Clear all</button>
        </div>
      </div>
      <Tabs className="mt-4" value={tab} onChange={setTab} tabs={[{ value: 'all', label: 'All', count: items.length }, { value: 'unread', label: 'Unread', count: unread }]} />
      {list.length === 0 ? (
        <EmptyState icon={Bell} title={tab === 'unread' ? "You're all caught up" : 'No notifications'} text="Appreciations, follows, comments and messages will appear here." />
      ) : (
        <ul className="mt-4 divide-y divide-line dark:divide-neutral-800">
          {list.map((n) => {
            const { actor, body } = describe(n)
            const Icon = ICONS[n.type] || Bell
            return (
              <li key={n.id} className={`group flex items-start gap-3 rounded-lg px-3 py-4 ${n.read ? '' : 'bg-brand-soft/60 dark:bg-blue-500/5'}`} onClick={() => !n.read && dispatch(markRead(n.id))}>
                <div className="relative">
                  {actor ? <Avatar user={actor} /> : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800"><Icon size={18} /></span>}
                  {actor && <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-white ring-2 ring-white dark:ring-neutral-950"><Icon size={11} /></span>}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p>{body}</p>
                  <p className="mt-0.5 text-xs text-ink-mute">{timeAgo(n.at)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button className="icon-btn h-8 w-8" title={n.read ? 'Mark as unread' : 'Mark as read'} aria-label={n.read ? 'Mark as unread' : 'Mark as read'} onClick={(e) => { e.stopPropagation(); dispatch(toggleRead(n.id)) }}>
                    <CircleDot size={15} className={n.read ? 'text-ink-mute' : 'text-brand'} />
                  </button>
                  <button className="icon-btn h-8 w-8 opacity-0 group-hover:opacity-100" aria-label="Remove notification" onClick={(e) => { e.stopPropagation(); dispatch(removeNotification(n.id)) }}><Trash2 size={15} /></button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
