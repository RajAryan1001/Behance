import { Link } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'
import { MapPin } from 'lucide-react'
import Avatar from '../common/Avatar'
import Img from '../common/Img'
import FollowButton from './FollowButton'
import { selectFollowCounts } from '../../features/users/usersSlice'
import { selectPublishedProjects } from '../../features/projects/projectsSlice'
import { compact } from '../../utils/format'

export default function CreatorCard({ user, showHire = false, onHire }) {
  const counts = useAppSelector(selectFollowCounts)[user.id] || { followers: 0 }
  const projects = useAppSelector(selectPublishedProjects).filter((p) => p.ownerId === user.id).slice(0, 3)
  return (
    <div className="card overflow-hidden transition-shadow hover:shadow-pop">
      <Link to={`/profile/${user.username}`} className="grid grid-cols-3 gap-0.5 bg-neutral-100 dark:bg-neutral-800">
        {[0, 1, 2].map((i) => (
          <Img key={i} src={projects[i]?.cover} seed={`${user.id}-${i}`} alt="" className="aspect-[4/3] w-full object-cover" />
        ))}
      </Link>
      <div className="p-4">
        <div className="flex items-center gap-3">
          <Avatar user={user} size="lg" className="-mt-10 ring-4 ring-white dark:ring-neutral-900" />
          <div className="min-w-0 flex-1">
            <Link to={`/profile/${user.username}`} className="block font-bold truncate hover:underline">{user.name}</Link>
            <div className="flex items-center gap-1 text-xs text-ink-soft truncate"><MapPin size={12} /> {user.location || '—'}</div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {user.skills.slice(0, 3).map((s) => (
            <span key={s} className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold dark:bg-neutral-800">{s}</span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-ink-soft">
          <span><b className="text-ink dark:text-white">{compact(counts.followers)}</b> followers</span>
          <span><b className="text-ink dark:text-white">{compact(user.stats.appreciations)}</b> appreciations</span>
        </div>
        <div className="mt-4 flex gap-2">
          <FollowButton userId={user.id} size="sm" className="flex-1" />
          {showHire && <button onClick={onHire} className="btn-soft btn-sm flex-1">Hire</button>}
        </div>
      </div>
    </div>
  )
}
