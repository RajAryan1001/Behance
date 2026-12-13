import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { Lock, Globe, Pencil, Trash2, X, Share2, FolderOpen } from 'lucide-react'
import Avatar from '../components/common/Avatar'
import EmptyState from '../components/common/EmptyState'
import ProjectCard from '../components/project/ProjectCard'
import { deleteMoodboard, removeProjectFromMoodboard, selectMoodboardById, setMoodboardPrivacy } from '../features/moodboards/moodboardsSlice'
import { selectAllUsers } from '../features/users/usersSlice'
import { ME_ID } from '../features/auth/authSlice'
import { openModal, pushToast } from '../features/ui/uiSlice'
import { formatDate } from '../utils/format'

export default function MoodboardDetail() {
  const { id } = useParams()
  const dispatch = useAppDispatch()
  const board = useAppSelector(selectMoodboardById(id))
  const users = useAppSelector(selectAllUsers)
  const projects = useAppSelector((s) => s.projects.items)
  const items = useMemo(() => (board ? board.projectIds.map((pid) => projects.find((p) => p.id === pid)).filter(Boolean) : []), [board, projects])
  const list = items.map((p) => p.slug)

  if (!board) return <EmptyState icon={FolderOpen} title="Moodboard not found" action={<Link to="/moodboards" className="btn-primary">Back to moodboards</Link>} />
  const isMine = board.ownerId === ME_ID
  if (board.isPrivate && !isMine) return <EmptyState icon={Lock} title="This moodboard is private" />
  const owner = users.find((u) => u.id === board.ownerId)

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2 text-sm text-ink-soft">
            {board.isPrivate ? <><Lock size={14} /> Private moodboard</> : <><Globe size={14} /> Public moodboard</>}
          </div>
          <h1 className="mt-1 font-display text-3xl font-extrabold">{board.name}</h1>
          {board.description && <p className="mt-1 max-w-2xl text-ink-soft">{board.description}</p>}
          <div className="mt-3 flex items-center gap-2 text-sm">
            <Avatar user={owner} size="xs" /> <Link to={`/profile/${owner?.username}`} className="font-semibold hover:underline">{owner?.name}</Link>
            <span className="text-ink-mute">· {items.length} items · created {formatDate(board.createdAt)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {!board.isPrivate && <button className="btn-outline btn-sm" onClick={() => dispatch(openModal({ type: 'share', props: { url: `/moodboards/${board.id}`, title: board.name } }))}><Share2 size={14} /> Share</button>}
          {isMine && (
            <>
              <button className="btn-outline btn-sm" onClick={() => { dispatch(setMoodboardPrivacy({ id: board.id, isPrivate: !board.isPrivate })); dispatch(pushToast({ message: board.isPrivate ? 'Moodboard is now public' : 'Moodboard is now private' })) }}>
                {board.isPrivate ? <><Globe size={14} /> Make public</> : <><Lock size={14} /> Make private</>}
              </button>
              <button className="btn-outline btn-sm" onClick={() => dispatch(openModal({ type: 'moodboardForm', props: { board } }))}><Pencil size={14} /> Edit</button>
              <button className="btn-danger btn-sm" onClick={() => dispatch(openModal({ type: 'confirm', props: { title: 'Delete moodboard?', message: `“${board.name}” and its ${items.length} saved items will be removed. The projects themselves are not affected.`, confirmActions: [deleteMoodboard(board.id)], redirect: '/moodboards', toast: 'Moodboard deleted' } }))}><Trash2 size={14} /> Delete</button>
            </>
          )}
        </div>
      </div>
      {items.length === 0 ? (
        <EmptyState icon={FolderOpen} title="Nothing saved yet" text="Use the Save button on projects to add them here." action={<Link to="/discover" className="btn-primary">Discover projects</Link>} />
      ) : (
        <div className="mt-8 columns-1 gap-6 sm:columns-2 lg:columns-3 xl:columns-4">
          {items.map((p, i) => (
            <div key={p.id} className="relative">
              <ProjectCard project={p} list={list} masonry index={i} />
              {isMine && (
                <button onClick={() => { dispatch(removeProjectFromMoodboard({ boardId: board.id, projectId: p.id })); dispatch(pushToast({ message: 'Removed from moodboard' })) }}
                  className="absolute left-3 top-3 flex h-8 items-center gap-1 rounded-full bg-white/95 px-2.5 text-xs font-semibold text-ink shadow hover:bg-red-50 hover:text-red-600" aria-label={`Remove ${p.title} from moodboard`}>
                  <X size={14} /> Remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
