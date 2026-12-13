import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { MapPin, Link2, Calendar, Mail, Pencil, UserX, Plus, Lock, Briefcase, Share2 } from 'lucide-react'
import Img from '../components/common/Img'
import Avatar from '../components/common/Avatar'
import Tabs from '../components/common/Tabs'
import EmptyState from '../components/common/EmptyState'
import FollowButton from '../components/user/FollowButton'
import ProjectGrid from '../components/project/ProjectGrid'
import { selectAllUsers, selectFollowCounts } from '../features/users/usersSlice'
import { ME_ID } from '../features/auth/authSlice'
import { openModal } from '../features/ui/uiSlice'
import { selectServicesByOwner } from '../features/catalog/catalogSlice'
import { compact } from '../utils/format'
import useAuthGate from '../hooks/useAuthGate'

export default function Profile() {
  const { username } = useParams()
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const users = useAppSelector(selectAllUsers)
  const user = users.find((u) => u.username === username)
  const allProjects = useAppSelector((s) => s.projects.items)
  const boards = useAppSelector((s) => s.moodboards.boards)
  const appreciated = useAppSelector((s) => s.social.appreciated)
  const counts = useAppSelector(selectFollowCounts)
  const [tab, setTab] = useState('work')

  const isMe = user?.id === ME_ID
  const services = useAppSelector((s) => selectServicesByOwner(s, user?.id))
  const work = useMemo(
    () => allProjects.filter((p) => p.ownerId === user?.id && p.status === 'published' && (isMe || p.visibility !== 'private')),
    [allProjects, user, isMe],
  )
  const drafts = useMemo(() => allProjects.filter((p) => p.ownerId === user?.id && p.status === 'draft'), [allProjects, user])
  const myBoards = useMemo(() => boards.filter((b) => b.ownerId === user?.id && (isMe || !b.isPrivate)), [boards, user, isMe])
  const appreciatedProjects = useMemo(() => allProjects.filter((p) => appreciated[p.id] && p.status === 'published'), [allProjects, appreciated])

  if (!user) return <EmptyState icon={UserX} title="Creator not found" text={`We couldn't find “${username}”.`} action={<Link to="/freelancers" className="btn-primary">Browse creators</Link>} />

  const c = counts[user.id] || { followers: 0, following: 0 }
  const totalViews = work.reduce((n, p) => n + p.views, 0)
  const totalAppr = work.reduce((n, p) => n + p.baseAppreciations + (appreciated[p.id] ? 1 : 0), 0)

  const tabs = [
    { value: 'work', label: 'Work', count: work.length },
    { value: 'moodboards', label: 'Moodboards', count: myBoards.length },
    ...(services.length || user.availableForHire ? [{ value: 'services', label: 'Services', count: services.length }] : []),
    ...(isMe ? [{ value: 'appreciations', label: 'Appreciations', count: appreciatedProjects.length }, { value: 'drafts', label: 'Drafts', count: drafts.length }] : []),
    { value: 'about', label: 'About' },
  ]

  return (
    <div>
      <div className="relative h-48 bg-neutral-200 sm:h-64 dark:bg-neutral-800">
        <Img src={user.cover} seed={user.username} alt="" className="h-full w-full object-cover" />
        {isMe && <Link to="/settings" className="btn-outline btn-sm absolute right-4 top-4 bg-white/90 text-ink"><Pencil size={14} /> Edit cover</Link>}
      </div>
      <div className="container-x grid gap-8 lg:grid-cols-[320px_1fr]">
        <aside className="-mt-24 lg:-mt-32">
          <div className="card relative p-6 text-center shadow-sm lg:sticky lg:top-20">
            <Avatar user={user} size="2xl" link={false} className="mx-auto ring-4 ring-white dark:ring-neutral-900" />
            <h1 className="mt-4 text-2xl font-bold">{user.name}</h1>
            {user.pro && <span className="mt-1 inline-block rounded bg-ink px-1.5 text-[10px] font-bold text-white dark:bg-white dark:text-ink">PRO</span>}
            {user.location && <p className="mt-2 flex items-center justify-center gap-1 text-sm text-ink-soft"><MapPin size={14} /> {user.location}</p>}
            {user.website && <p className="mt-1 flex items-center justify-center gap-1 text-sm text-brand"><Link2 size={14} /> {user.website}</p>}

            <div className="mt-5 space-y-2">
              {isMe ? (
                <>
                  <Link to="/settings" className="btn-primary w-full"><Pencil size={15} /> Edit Profile</Link>
                  <Link to="/upload" className="btn-outline w-full"><Plus size={15} /> Create a Project</Link>
                </>
              ) : (
                <>
                  <FollowButton userId={user.id} className="w-full" />
                  <div className="grid grid-cols-2 gap-2">
                    <button className="btn-outline" onClick={gate(() => dispatch(openModal({ type: 'message', props: { userId: user.id } })), 'Sign in to send messages')}><Mail size={15} /> Message</button>
                    <button className="btn-soft" onClick={gate(() => dispatch(openModal({ type: 'hire', props: { userId: user.id } })), 'Sign in to hire creators')}><Briefcase size={15} /> Hire</button>
                  </div>
                </>
              )}
              <button className="btn-ghost btn-sm w-full" onClick={() => dispatch(openModal({ type: 'share', props: { url: `/profile/${user.username}`, title: `${user.name} on CreativeHub` } }))}><Share2 size={14} /> Share profile</button>
            </div>

            {user.availableForHire && (
              <div className="mt-5 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                ● Available for freelance · from ${user.hourlyRate}/hr
              </div>
            )}

            <dl className="mt-6 space-y-2 border-t border-line pt-5 text-left text-sm dark:border-neutral-800">
              <div className="flex justify-between"><dt className="text-ink-soft">Project Views</dt><dd className="font-semibold">{compact(totalViews)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">Appreciations</dt><dd className="font-semibold">{compact(totalAppr)}</dd></div>
              <button onClick={() => dispatch(openModal({ type: 'followList', props: { userId: user.id, kind: 'followers' } }))} className="flex w-full justify-between hover:text-brand"><dt className="text-ink-soft">Followers</dt><dd className="font-semibold">{c.followers}</dd></button>
              <button onClick={() => dispatch(openModal({ type: 'followList', props: { userId: user.id, kind: 'following' } }))} className="flex w-full justify-between hover:text-brand"><dt className="text-ink-soft">Following</dt><dd className="font-semibold">{c.following}</dd></button>
            </dl>

            {user.skills?.length > 0 && (
              <div className="mt-5 border-t border-line pt-5 text-left dark:border-neutral-800">
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-ink-mute">Skills</h3>
                <div className="flex flex-wrap gap-1.5">
                  {user.skills.map((s) => <Link key={s} to={`/search?q=${encodeURIComponent(s)}&type=people`} className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold hover:bg-neutral-200 dark:bg-neutral-800">{s}</Link>)}
                </div>
              </div>
            )}
            <p className="mt-5 flex items-center justify-center gap-1 text-xs text-ink-mute"><Calendar size={12} /> Member since {user.memberSince}</p>
          </div>
        </aside>

        <section className="min-w-0 pb-10 pt-6">
          <Tabs tabs={tabs} value={tab} onChange={setTab} className="mb-6" />
          {tab === 'work' && (
            <ProjectGrid projects={work} showOwner={false} cols="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4"
              emptyTitle={isMe ? 'Share your first project' : 'No projects yet'}
              emptyText={isMe ? 'Upload images, add a title and publish — it will appear here and in the feed.' : undefined}
              emptyAction={isMe && <Link to="/upload" className="btn-primary">Create a Project</Link>} />
          )}
          {tab === 'drafts' && <ProjectGrid projects={drafts} showOwner={false} cols="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" emptyTitle="No drafts" emptyText="Projects you save as drafts will show here." />}
          {tab === 'appreciations' && <ProjectGrid projects={appreciatedProjects} cols="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" emptyTitle="No appreciations yet" emptyText="Hit the 👍 on projects you love." />}
          {tab === 'moodboards' && (
            myBoards.length ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {myBoards.map((b) => <MoodboardTile key={b.id} board={b} projects={allProjects} />)}
              </div>
            ) : <EmptyState title="No moodboards" text={isMe ? 'Save projects to moodboards to collect inspiration.' : 'This creator has no public moodboards.'} action={isMe && <button className="btn-primary" onClick={() => dispatch(openModal({ type: 'moodboardForm' }))}>Create Moodboard</button>} />
          )}
          {tab === 'services' && (
            services.length ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {services.map((s) => (
                  <Link key={s.id} to={`/services/${s.id}`} className="card group overflow-hidden hover:shadow-pop">
                    <Img src={s.cover} seed={s.id} className="aspect-[808/632] w-full object-cover" alt="" />
                    <div className="p-4"><h3 className="font-semibold group-hover:underline">{s.title}</h3><p className="mt-1 text-sm text-ink-soft">From <b className="text-ink dark:text-white">${s.price}</b> · {s.deliveryDays} days</p></div>
                  </Link>
                ))}
              </div>
            ) : <EmptyState icon={Briefcase} title="No packaged services yet" text={`${user.name.split(' ')[0]} is available for custom work.`} action={!isMe && <button className="btn-primary" onClick={gate(() => dispatch(openModal({ type: 'hire', props: { userId: user.id } })), 'Sign in to hire creators')}>Send a hire inquiry</button>} />
          )}
          {tab === 'about' && (
            <div className="card max-w-2xl p-6">
              <h2 className="text-lg font-bold">About {user.name}</h2>
              <p className="mt-3 whitespace-pre-line text-ink-soft dark:text-neutral-300">{user.bio || (isMe ? 'Add a bio in Settings to tell people about yourself.' : 'No bio yet.')}</p>
              <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-ink-mute">Location</dt><dd className="font-semibold">{user.location || '—'}</dd></div>
                <div><dt className="text-ink-mute">Website</dt><dd className="font-semibold">{user.website || '—'}</dd></div>
                <div><dt className="text-ink-mute">Rate</dt><dd className="font-semibold">${user.hourlyRate}/hr</dd></div>
                <div><dt className="text-ink-mute">Member since</dt><dd className="font-semibold">{user.memberSince}</dd></div>
              </dl>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export function MoodboardTile({ board, projects }) {
  const items = board.projectIds.map((id) => projects.find((p) => p.id === id)).filter(Boolean)
  return (
    <Link to={`/moodboards/${board.id}`} className="group block">
      <div className="grid aspect-[4/3] grid-cols-3 grid-rows-2 gap-0.5 overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-800">
        <div className="col-span-2 row-span-2">{items[0] && <Img src={items[0].cover} seed={items[0].id} className="h-full w-full object-cover" alt="" />}</div>
        <div>{items[1] && <Img src={items[1].cover} seed={items[1].id} className="h-full w-full object-cover" alt="" />}</div>
        <div>{items[2] && <Img src={items[2].cover} seed={items[2].id} className="h-full w-full object-cover" alt="" />}</div>
      </div>
      <div className="mt-2 flex items-center gap-1.5 font-semibold group-hover:underline">{board.name} {board.isPrivate && <Lock size={13} className="text-ink-mute" />}</div>
      <div className="text-xs text-ink-soft">{items.length} items</div>
    </Link>
  )
}
