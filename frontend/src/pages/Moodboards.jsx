import { useAppDispatch, useAppSelector } from '../app/hooks'
import { Link } from 'react-router-dom'
import { Plus, Bookmark } from 'lucide-react'
import EmptyState from '../components/common/EmptyState'
import { MoodboardTile } from './Profile'
import { selectMyMoodboards } from '../features/moodboards/moodboardsSlice'
import { openModal } from '../features/ui/uiSlice'
import { ME_ID } from '../features/auth/authSlice'

export default function Moodboards() {
  const dispatch = useAppDispatch()
  const mine = useAppSelector(selectMyMoodboards)
  const all = useAppSelector((s) => s.moodboards.boards)
  const projects = useAppSelector((s) => s.projects.items)
  const community = all.filter((b) => b.ownerId !== ME_ID && !b.isPrivate)
  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Moodboards</h1>
          <p className="mt-1 text-ink-soft">Collect and organise the projects that inspire you.</p>
        </div>
        <button className="btn-primary" onClick={() => dispatch(openModal({ type: 'moodboardForm' }))}><Plus size={16} /> Create Moodboard</button>
      </div>

      <h2 className="mb-4 mt-10 text-lg font-bold">Your moodboards ({mine.length})</h2>
      {mine.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {mine.map((b) => <MoodboardTile key={b.id} board={b} projects={projects} />)}
        </div>
      ) : (
        <EmptyState icon={Bookmark} title="No moodboards yet" text="Use the Save button on any project, or create a board here." action={<Link to="/discover" className="btn-primary">Discover projects</Link>} />
      )}

      {community.length > 0 && (
        <>
          <h2 className="mb-4 mt-14 text-lg font-bold">From the community</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {community.map((b) => <MoodboardTile key={b.id} board={b} projects={projects} />)}
          </div>
        </>
      )}
    </div>
  )
}
