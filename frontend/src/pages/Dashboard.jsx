import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { shallowEqual } from 'react-redux'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { Eye, ThumbsUp, Users, FolderOpen, Pencil, Trash2, Plus, ExternalLink, Bell, Bookmark, Lock, Globe } from 'lucide-react'
import Tabs from '../components/common/Tabs'
import Img from '../components/common/Img'
import BidsDashboard from '../components/marketplace/BidsDashboard'
import Avatar from '../components/common/Avatar'
import EmptyState from '../components/common/EmptyState'
import FollowButton from '../components/user/FollowButton'
import { MoodboardTile } from './Profile'
import { deleteProject, updateProject } from '../features/projects/projectsSlice'
import { ME_ID, selectCurrentUser } from '../features/auth/authSlice'
import { selectAllUsers, selectFollowCounts, selectFollowingIds } from '../features/users/usersSlice'
import { selectMyMoodboards } from '../features/moodboards/moodboardsSlice'
import { withdrawApplication, toggleSaveJob, selectAllJobs, deletePostedJob } from '../features/hiring/hiringSlice'
import { openModal, pushToast } from '../features/ui/uiSlice'
import { selectServices } from '../features/catalog/catalogSlice'
import { compact, formatDate, timeAgo } from '../utils/format'

const TABS = ['overview', 'published', 'drafts', 'moodboards', 'following', 'notifications', 'hiring', 'bids']

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 text-sm text-ink-soft"><Icon size={16} /> {label}</div>
      <div className="mt-2 text-3xl font-extrabold">{value}</div>
    </div>
  )
}

function ProjectRow({ p, appreciated, comments }) {
  const dispatch = useAppDispatch()
  return (
    <tr className="border-b border-line last:border-0 dark:border-neutral-800">
      <td className="py-3 pr-4">
        <Link to={p.status === 'draft' ? `/project/${p.slug}/edit` : `/project/${p.slug}`} className="flex items-center gap-3">
          <Img src={p.cover} seed={p.id} className="h-12 w-16 shrink-0 rounded object-cover" alt="" />
          <div className="min-w-0">
            <div className="truncate font-semibold hover:underline">{p.title}</div>
            <div className="text-xs text-ink-mute">{p.status === 'draft' ? `Edited ${timeAgo(p.updatedAt || p.publishedAt)}` : `Published ${formatDate(p.publishedAt)}`}</div>
          </div>
        </Link>
      </td>
      <td className="hidden py-3 pr-4 text-sm sm:table-cell">
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${p.status === 'draft' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>{p.status === 'draft' ? 'Draft' : 'Published'}</span>
        <span className="ml-2 inline-flex items-center gap-1 text-xs text-ink-soft">{p.visibility === 'private' ? <><Lock size={11} /> Private</> : <><Globe size={11} /> Public</>}</span>
      </td>
      <td className="hidden py-3 pr-4 text-sm md:table-cell">{compact(p.views)}</td>
      <td className="hidden py-3 pr-4 text-sm md:table-cell">{compact(p.baseAppreciations + (appreciated[p.id] ? 1 : 0))}</td>
      <td className="hidden py-3 pr-4 text-sm lg:table-cell">{comments}</td>
      <td className="py-3 text-right">
        <div className="flex justify-end gap-1">
          {p.status === 'draft' ? (
            <button className="btn-soft btn-sm" onClick={() => { dispatch(updateProject({ id: p.id, changes: { status: 'published' } })); dispatch(pushToast({ message: 'Project published' })) }} disabled={!p.images?.length}>Publish</button>
          ) : (
            <Link to={`/project/${p.slug}`} className="icon-btn h-8 w-8" aria-label="View"><ExternalLink size={15} /></Link>
          )}
          <Link to={`/project/${p.slug}/edit`} className="icon-btn h-8 w-8" aria-label="Edit"><Pencil size={15} /></Link>
          <button className="icon-btn h-8 w-8 hover:text-red-600" aria-label="Delete" onClick={() => dispatch(openModal({ type: 'confirm', props: { title: 'Delete project?', message: `“${p.title}” will be permanently removed.`, confirmActions: [deleteProject(p.id)], toast: 'Project deleted' } }))}><Trash2 size={15} /></button>
        </div>
      </td>
    </tr>
  )
}

function ProjectTable({ projects, empty }) {
  const appreciated = useAppSelector((s) => s.social.appreciated)
  if (!projects.length) return empty
  return (
    <div className="card overflow-x-auto px-5">
      <table className="w-full text-left">
        <thead className="text-xs uppercase tracking-wide text-ink-mute">
          <tr className="border-b border-line dark:border-neutral-800">
            <th className="py-3 font-semibold">Project</th><th className="hidden py-3 font-semibold sm:table-cell">Status</th><th className="hidden py-3 font-semibold md:table-cell">Views</th>
            <th className="hidden py-3 font-semibold md:table-cell">Appreciations</th><th className="hidden py-3 font-semibold lg:table-cell">Comments</th><th className="py-3" />
          </tr>
        </thead>
        <tbody>{projects.map((p) => <ProjectRow key={p.id} p={p} appreciated={appreciated} comments={p.commentsCount || 0} />)}</tbody>
      </table>
    </div>
  )
}

export default function Dashboard() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'overview'
  const dispatch = useAppDispatch()
  const me = useAppSelector(selectCurrentUser)
  const all = useAppSelector((s) => s.projects.items)
  const appreciated = useAppSelector((s) => s.social.appreciated)
  const boards = useAppSelector(selectMyMoodboards)
  const counts = useAppSelector(selectFollowCounts)[ME_ID] || { followers: 0, following: 0 }
  const followingIds = useAppSelector(selectFollowingIds(ME_ID), shallowEqual)
  const users = useAppSelector(selectAllUsers)
  const notifications = useAppSelector((s) => s.notifications.items)
  const hiring = useAppSelector((s) => s.hiring)
  const jobs = useAppSelector(selectAllJobs)
  const services = useAppSelector(selectServices)

  const mine = useMemo(() => all.filter((p) => p.ownerId === ME_ID), [all])
  const published = mine.filter((p) => p.status === 'published')
  const drafts = mine.filter((p) => p.status === 'draft')
  const views = published.reduce((n, p) => n + p.views, 0)
  const appr = published.reduce((n, p) => n + p.baseAppreciations + (appreciated[p.id] ? 1 : 0), 0)
  const setTab = (t) => setParams(t === 'overview' ? {} : { tab: t })

  const emptyProjects = <EmptyState icon={FolderOpen} title="No projects here yet" text="Create a project to start building your portfolio." action={<Link to="/upload" className="btn-primary"><Plus size={16} /> Create a Project</Link>} />

  return (
    <div className="container-x py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar user={me} size="lg" />
          <div>
            <h1 className="font-display text-2xl font-extrabold">Dashboard</h1>
            <p className="text-sm text-ink-soft">Welcome back, {me.name}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/profile/${me.username}`} className="btn-outline">View Profile</Link>
          <Link to="/upload" className="btn-primary"><Plus size={16} /> New Project</Link>
        </div>
      </div>

      <Tabs className="mt-6" value={tab} onChange={setTab} tabs={[
        { value: 'overview', label: 'Overview' },
        { value: 'published', label: 'Published', count: published.length },
        { value: 'drafts', label: 'Drafts', count: drafts.length },
        { value: 'moodboards', label: 'Moodboards', count: boards.length },
        { value: 'following', label: 'Following', count: followingIds.length },
        { value: 'notifications', label: 'Notifications', count: notifications.filter((n) => !n.read).length },
        { value: 'hiring', label: 'Jobs & Hiring' },
        { value: 'bids', label: 'Bids & Auctions' },
      ]} />

      <div className="mt-6">
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat icon={Eye} label="Project views" value={compact(views)} />
              <Stat icon={ThumbsUp} label="Appreciations" value={compact(appr)} />
              <Stat icon={Users} label="Followers" value={counts.followers} />
              <Stat icon={FolderOpen} label="Projects" value={`${published.length}${drafts.length ? ` + ${drafts.length} drafts` : ''}`} />
            </div>
            <section>
              <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">My projects</h2><button className="text-sm font-semibold text-brand hover:underline" onClick={() => setTab('published')}>See all</button></div>
              <ProjectTable projects={mine.slice(0, 5)} empty={emptyProjects} />
            </section>
            <section>
              <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Recent activity</h2><Link to="/notifications" className="text-sm font-semibold text-brand hover:underline">All notifications</Link></div>
              <div className="card divide-y divide-line dark:divide-neutral-800">
                {notifications.slice(0, 4).map((n) => {
                  const actor = users.find((u) => u.id === n.actorId)
                  return (
                    <div key={n.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                      {actor ? <Avatar user={actor} size="sm" /> : <Bell size={18} className="text-ink-mute" />}
                      <span className="flex-1">{actor?.name || 'CreativeHub'} · <span className="text-ink-soft">{n.type.replace('-', ' ')}</span></span>
                      <span className="text-xs text-ink-mute">{timeAgo(n.at)}</span>
                    </div>
                  )
                })}
                {notifications.length === 0 && <p className="px-5 py-6 text-sm text-ink-soft">No activity yet.</p>}
              </div>
            </section>
          </div>
        )}
        {tab === 'published' && <ProjectTable projects={published} empty={emptyProjects} />}
        {tab === 'drafts' && <ProjectTable projects={drafts} empty={<EmptyState icon={Pencil} title="No drafts" text="Use “Save as Draft” in the editor to keep working later." action={<Link to="/upload" className="btn-primary">Start a project</Link>} />} />}
        {tab === 'moodboards' && (
          <>
            <div className="mb-4 flex justify-end"><button className="btn-primary" onClick={() => dispatch(openModal({ type: 'moodboardForm' }))}><Plus size={16} /> Create Moodboard</button></div>
            {boards.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{boards.map((b) => <MoodboardTile key={b.id} board={b} projects={all} />)}</div>
              : <EmptyState icon={Bookmark} title="No moodboards yet" />}
          </>
        )}
        {tab === 'following' && (
          followingIds.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {followingIds.map((id) => users.find((u) => u.id === id)).filter(Boolean).map((u) => (
                <div key={u.id} className="card flex items-center gap-3 p-4">
                  <Avatar user={u} />
                  <Link to={`/profile/${u.username}`} className="min-w-0 flex-1"><div className="truncate font-semibold hover:underline">{u.name}</div><div className="truncate text-xs text-ink-soft">{u.location}</div></Link>
                  <FollowButton userId={u.id} size="sm" />
                </div>
              ))}
            </div>
          ) : <EmptyState icon={Users} title="Not following anyone" action={<Link to="/freelancers" className="btn-primary">Find creators</Link>} />
        )}
        {tab === 'notifications' && (
          <div className="text-center"><Link to="/notifications" className="btn-primary">Open notification center</Link></div>
        )}
        {tab === 'bids' && <BidsDashboard />}
        {tab === 'hiring' && (
          <div className="grid gap-8 lg:grid-cols-2">
            <section>
              <h2 className="mb-3 text-lg font-bold">My job applications</h2>
              {hiring.applications.length === 0 ? <div className="card p-6 text-sm text-ink-soft">No applications yet. <Link to="/jobs" className="font-semibold text-brand">Browse jobs</Link></div> : (
                <ul className="card divide-y divide-line dark:divide-neutral-800">
                  {hiring.applications.map((a) => {
                    const j = jobs.find((x) => x.id === a.jobId)
                    return (
                      <li key={a.id} className="flex items-center gap-3 px-5 py-3">
                        <Img src={j?.logo} seed={j?.company} className="h-10 w-10 rounded-lg object-cover" alt="" />
                        <Link to={`/jobs/${a.jobId}`} className="min-w-0 flex-1"><div className="truncate font-semibold hover:underline">{j?.title}</div><div className="text-xs text-ink-soft">{j?.company} · applied {timeAgo(a.at)}</div></Link>
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">{a.status}</span>
                        <button className="btn-ghost btn-sm" onClick={() => { dispatch(withdrawApplication(a.jobId)); dispatch(pushToast({ message: 'Application withdrawn' })) }}>Withdraw</button>
                      </li>
                    )
                  })}
                </ul>
              )}
              <h2 className="mb-3 mt-8 text-lg font-bold">Saved jobs</h2>
              {hiring.savedJobs.length === 0 ? <div className="card p-6 text-sm text-ink-soft">Bookmark jobs to find them here.</div> : (
                <ul className="card divide-y divide-line dark:divide-neutral-800">
                  {hiring.savedJobs.map((id) => jobs.find((j) => j.id === id)).filter(Boolean).map((j) => (
                    <li key={j.id} className="flex items-center gap-3 px-5 py-3">
                      <Link to={`/jobs/${j.id}`} className="flex-1 font-semibold hover:underline">{j.title}</Link>
                      <button className="btn-ghost btn-sm" onClick={() => dispatch(toggleSaveJob(j.id))}>Remove</button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section>
              <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Jobs I posted</h2><Link to="/hire/jobs" className="btn-primary btn-sm"><Plus size={14} /> Post a Job</Link></div>
              {(hiring.postedJobs || []).length === 0 ? <div className="card mb-8 p-6 text-sm text-ink-soft">You haven't posted any jobs.</div> : (
                <ul className="card mb-8 divide-y divide-line dark:divide-neutral-800">
                  {hiring.postedJobs.map((j) => (
                    <li key={j.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                      <Link to={`/jobs/${j.id}`} className="flex-1 font-semibold hover:underline">{j.title}</Link>
                      <span className="text-xs text-ink-mute">{timeAgo(j.postedAt)}</span>
                      <button className="btn-ghost btn-sm" onClick={() => { dispatch(deletePostedJob(j.id)); dispatch(pushToast({ message: 'Job removed' })) }}>Remove</button>
                    </li>
                  ))}
                </ul>
              )}
              <h2 className="mb-3 text-lg font-bold">Hire inquiries sent</h2>
              {hiring.inquiries.length === 0 ? <div className="card p-6 text-sm text-ink-soft">Use “Hire” on any creator profile. <Link to="/freelancers" className="font-semibold text-brand">Find freelancers</Link></div> : (
                <ul className="card divide-y divide-line dark:divide-neutral-800">
                  {hiring.inquiries.map((q) => {
                    const u = users.find((x) => x.id === q.creatorId)
                    return (
                      <li key={q.id} className="px-5 py-3 text-sm">
                        <div className="flex items-center gap-2"><Avatar user={u} size="xs" /><b>{u?.name}</b><span className="ml-auto text-xs text-ink-mute">{timeAgo(q.at)}</span></div>
                        <p className="mt-1 text-ink-soft">{q.projectType} · {q.budget} · {q.timeline}</p>
                      </li>
                    )
                  })}
                </ul>
              )}
              <h2 className="mb-3 mt-8 text-lg font-bold">Service requests</h2>
              {hiring.serviceRequests.length === 0 ? <div className="card p-6 text-sm text-ink-soft">No service requests yet. <Link to="/services" className="font-semibold text-brand">Browse services</Link></div> : (
                <ul className="card divide-y divide-line dark:divide-neutral-800">
                  {hiring.serviceRequests.map((r) => {
                    const s = services.find((x) => x.id === r.serviceId)
                    return (
                      <li key={r.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                        <Link to={`/services/${r.serviceId}`} className="flex-1 font-semibold hover:underline">{s?.title}</Link>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">{r.status}</span>
                        <span className="text-xs text-ink-mute">{timeAgo(r.at)}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
