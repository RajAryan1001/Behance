import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { Bookmark, Eye, MessageSquare, Pencil, Share2, ThumbsUp, Trash2, Mail, Calendar, Lock, Wrench } from 'lucide-react'
import Img from '../common/Img'
import Avatar from '../common/Avatar'
import FollowButton from '../user/FollowButton'
import Comments from './Comments'
import ProjectCard from './ProjectCard'
import { selectUserById, toggleFollow } from '../../features/users/usersSlice'
import { selectPublishedProjects, registerView, deleteProject } from '../../features/projects/projectsSlice'
import { toggleAppreciate } from '../../features/social/socialSlice'
import { selectIsSaved } from '../../features/moodboards/moodboardsSlice'
import { openModal, pushToast } from '../../features/ui/uiSlice'
import { ME_ID } from '../../features/auth/authSlice'
import { fieldBySlug } from '../../data/fields'
import { compact, formatDate } from '../../utils/format'
import useAuthGate from '../../hooks/useAuthGate'

function RailButton({ icon: Icon, label, onClick, active, primary }) {
  return (
    <button onClick={onClick} className="group flex flex-col items-center gap-1" aria-label={label} aria-pressed={active}>
      <span className={`flex h-12 w-12 items-center justify-center rounded-full shadow-md transition ${primary || active ? 'bg-brand text-white hover:bg-brand-dark' : 'bg-white text-ink hover:bg-neutral-100 dark:bg-neutral-800 dark:text-white'}`}>
        <Icon size={20} fill={active && Icon !== Share2 ? 'currentColor' : 'none'} />
      </span>
      <span className="text-[11px] font-semibold text-white drop-shadow lg:text-ink-soft lg:drop-shadow-none dark:lg:text-neutral-300">{label}</span>
    </button>
  )
}

function useProjectActions(project) {
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const appreciated = useAppSelector((s) => !!s.auth.user && !!s.social.appreciated[project.id])
  const saved = useAppSelector(selectIsSaved(project.id))
  return {
    appreciated,
    saved,
    appreciate: gate(() => {
      dispatch(toggleAppreciate(project.id))
      dispatch(pushToast({ message: appreciated ? 'Appreciation removed' : 'Project appreciated 👍' }))
    }, 'Sign in to appreciate projects'),
    save: gate(() => dispatch(openModal({ type: 'saveToMoodboard', props: { projectId: project.id } })), 'Sign in to save projects'),
    share: () => dispatch(openModal({ type: 'share', props: { url: `/project/${project.slug}`, title: project.title } })),
    hire: gate(() => dispatch(openModal({ type: 'hire', props: { userId: project.ownerId } })), 'Sign in to hire creators'),
    message: gate(() => dispatch(openModal({ type: 'message', props: { userId: project.ownerId } })), 'Sign in to send messages'),
  }
}

export default function ProjectView({ project, inModal = false }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const owner = useAppSelector(selectUserById(project.ownerId))
  const all = useAppSelector(selectPublishedProjects)
  const comments = project.commentsCount || 0
  const actions = useProjectActions(project)
  const isMine = project.ownerId === ME_ID
  const field = fieldBySlug(project.field)
  const count = project.baseAppreciations + (actions.appreciated ? 1 : 0)
  const [burst, setBurst] = useState(false)

  useEffect(() => {
    dispatch(registerView(project.id))
  }, [project.id, dispatch])

  const moreByOwner = useMemo(() => all.filter((p) => p.ownerId === project.ownerId && p.id !== project.id).slice(0, 4), [all, project])
  const related = useMemo(
    () => all.filter((p) => p.field === project.field && p.id !== project.id && p.ownerId !== project.ownerId).slice(0, 8),
    [all, project],
  )

  const bigAppreciate = () => {
    if (!actions.appreciated) {
      setBurst(true)
      setTimeout(() => setBurst(false), 600)
    }
    actions.appreciate()
  }

  const del = () =>
    dispatch(openModal({
      type: 'confirm',
      props: { title: 'Delete project?', message: `“${project.title}” will be permanently removed from your portfolio.`, confirmActions: [deleteProject(project.id)], redirect: '/dashboard', toast: 'Project deleted' },
    }))

  return (
    <div className={inModal ? '' : 'bg-white dark:bg-neutral-950'}>
      {/* Title bar */}
      <div className={`flex flex-wrap items-center gap-3 py-5 ${inModal ? 'text-white' : 'container-x max-w-6xl'}`}>
        <Avatar user={owner} size="md" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-bold sm:text-xl">{project.title}</h1>
          <div className="flex items-center gap-2 text-sm">
            <Link to={`/profile/${owner?.username}`} className="font-medium hover:underline">{owner?.name}</Link>
            {!isMine && <><span className="opacity-50">•</span><FollowButtonInline userId={project.ownerId} /></>}
            {project.visibility === 'private' && <span className="inline-flex items-center gap-1 text-xs opacity-70"><Lock size={12} /> Private</span>}
          </div>
        </div>
        {isMine && (
          <div className="flex gap-2">
            <Link to={`/project/${project.slug}/edit`} className="btn-outline btn-sm bg-white text-ink"><Pencil size={14} /> Edit</Link>
            <button className="btn-danger btn-sm" onClick={del}><Trash2 size={14} /> Delete</button>
          </div>
        )}
      </div>

      <div className="relative">
        {/* Action rail */}
        <div className={`z-20 flex gap-4 ${inModal ? 'fixed right-4 top-24 hidden flex-col xl:flex' : 'fixed bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-5 py-3 backdrop-blur lg:absolute lg:bottom-auto lg:left-auto lg:right-6 lg:top-0 lg:translate-x-0 lg:flex-col lg:rounded-none lg:bg-transparent lg:p-0 lg:backdrop-blur-none'}`}>
          {!isMine && <RailButton icon={Mail} label="Hire" onClick={actions.hire} />}
          <RailButton icon={Bookmark} label={actions.saved ? 'Saved' : 'Save'} onClick={actions.save} active={actions.saved} />
          <RailButton icon={Share2} label="Share" onClick={actions.share} />
          <RailButton icon={ThumbsUp} label="Appreciate" onClick={actions.appreciate} primary active={actions.appreciated} />
        </div>

        {/* Media */}
        <div className="mx-auto max-w-[1400px] bg-white dark:bg-neutral-900">
          {(project.images?.length ? project.images : [{ id: 'cover', url: project.cover }]).map((img, i) => (
            <figure key={img.id || i}>
              <Img src={img.url} alt={img.caption || `${project.title} — image ${i + 1}`} seed={`${project.id}-${i}`} className="block w-full" />
              {img.caption && <figcaption className="px-6 py-3 text-center text-sm text-ink-soft">{img.caption}</figcaption>}
            </figure>
          ))}
          <div className="px-6 py-12 text-center sm:px-16">
            <p className="mx-auto max-w-2xl whitespace-pre-line text-[15px] leading-7 text-ink-soft dark:text-neutral-300">{project.description}</p>
          </div>
        </div>
      </div>

      {/* Appreciation band */}
      <div className="bg-ink py-12 text-center text-white">
        <div className="relative mx-auto w-fit">
          <button onClick={bigAppreciate} aria-pressed={actions.appreciated} aria-label="Appreciate project"
            className={`relative flex h-20 w-20 items-center justify-center rounded-full transition ${actions.appreciated ? 'bg-white text-brand' : 'bg-brand hover:bg-brand-dark'} ${burst ? 'scale-110' : ''}`}>
            <ThumbsUp size={30} fill={actions.appreciated ? 'currentColor' : 'none'} />
          </button>
        </div>
        <h2 className="mt-4 text-xl font-bold">{project.title}</h2>
        <div className="mt-2 flex items-center justify-center gap-5 text-sm text-neutral-300">
          <span className="flex items-center gap-1.5"><ThumbsUp size={14} /> {count.toLocaleString()}</span>
          <span className="flex items-center gap-1.5"><Eye size={14} /> {project.views.toLocaleString()}</span>
          <span className="flex items-center gap-1.5"><MessageSquare size={14} /> {comments}</span>
        </div>
        <p className="mt-2 text-xs text-neutral-400">Published: {formatDate(project.publishedAt)}</p>
      </div>

      {/* Comments + info */}
      <div className={`bg-neutral-50 py-10 dark:bg-neutral-900 ${inModal ? 'text-ink dark:text-white' : ''}`}>
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_340px]">
          <Comments projectId={project.id} />
          <aside className="space-y-4">
            <div className="card p-5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-ink-mute">Owner</div>
              <div className="mt-3 flex items-center gap-3">
                <Avatar user={owner} size="lg" />
                <div className="min-w-0">
                  <Link to={`/profile/${owner?.username}`} className="block truncate font-bold hover:underline">{owner?.name}</Link>
                  <div className="truncate text-xs text-ink-soft">{owner?.location}</div>
                </div>
              </div>
              {!isMine && (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <FollowButton userId={project.ownerId} size="sm" />
                  <button className="btn-outline btn-sm" onClick={actions.message}>Message</button>
                  <button className="btn-soft btn-sm col-span-2" onClick={actions.hire}>Hire {owner?.name.split(' ')[0]}</button>
                </div>
              )}
            </div>
            <div className="card space-y-3 p-5 text-sm">
              <div className="text-[11px] font-bold uppercase tracking-wide text-ink-mute">Project info</div>
              <h3 className="font-bold">{project.title}</h3>
              <div className="flex items-center gap-2 text-ink-soft"><Calendar size={14} /> Published {formatDate(project.publishedAt)}</div>
              <div className="flex gap-4 text-ink-soft">
                <span className="flex items-center gap-1"><ThumbsUp size={14} /> {compact(count)}</span>
                <span className="flex items-center gap-1"><Eye size={14} /> {compact(project.views)}</span>
                <span className="flex items-center gap-1"><MessageSquare size={14} /> {comments}</span>
              </div>
              {project.tools?.length > 0 && (
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5 font-semibold"><Wrench size={14} /> Tools</div>
                  <div className="flex flex-wrap gap-1.5">{project.tools.map((t) => <Link key={t} to={`/search?q=${encodeURIComponent(t)}`} className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold hover:bg-neutral-200 dark:bg-neutral-800">{t}</Link>)}</div>
                </div>
              )}
              {field && (
                <div>
                  <div className="mb-1.5 font-semibold">Creative Field</div>
                  <Link to={`/fields/${field.slug}`} className="text-brand hover:underline">{field.name}</Link>
                </div>
              )}
              {project.tags?.length > 0 && (
                <div>
                  <div className="mb-1.5 font-semibold">Tags</div>
                  <div className="flex flex-wrap gap-1.5">{project.tags.map((t) => <Link key={t} to={`/search?q=${encodeURIComponent(t)}`} className="rounded-full border border-line px-2.5 py-1 text-xs hover:border-ink dark:border-neutral-700">#{t}</Link>)}</div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* More by owner / related */}
      <div className={`py-12 ${inModal ? 'bg-white text-ink dark:bg-neutral-950 dark:text-white' : ''}`}>
        <div className="container-x space-y-12">
          {moreByOwner.length > 0 && (
            <section>
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-bold">More by {owner?.name}</h3>
                <button onClick={() => navigate(`/profile/${owner?.username}`)} className="btn-outline btn-sm">View Profile</button>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{moreByOwner.map((p) => <ProjectCard key={p.id} project={p} showOwner={false} />)}</div>
            </section>
          )}
          {related.length > 0 && (
            <section>
              <h3 className="mb-5 text-lg font-bold">You may also like</h3>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{related.map((p) => <ProjectCard key={p.id} project={p} />)}</div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

function FollowButtonInline({ userId }) {
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const following = useAppSelector((s) => !!s.auth.user && s.users.follows.some(([a, b]) => a === ME_ID && b === userId))
  return (
    <button
      className="font-semibold text-brand hover:underline"
      onClick={gate(() => {
        dispatch(toggleFollow(userId))
        dispatch(pushToast({ message: following ? 'Unfollowed' : 'Following' }))
      }, 'Sign in to follow creators')}
    >
      {following ? 'Following' : 'Follow'}
    </button>
  )
}
