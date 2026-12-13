import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../../app/hooks'
import Modal from '../common/Modal'
import Avatar from '../common/Avatar'
import FollowButton from '../user/FollowButton'
import EmptyState from '../common/EmptyState'
import { Users } from 'lucide-react'
import { selectAllUsers, selectFollowerIds, selectFollowingIds } from '../../features/users/usersSlice'
import { Link } from 'react-router-dom'

export default function FollowListModal({ userId, kind = 'followers', onClose }) {
  const ids = useAppSelector(kind === 'followers' ? selectFollowerIds(userId) : selectFollowingIds(userId), shallowEqual)
  const users = useAppSelector(selectAllUsers)
  const list = ids.map((id) => users.find((u) => u.id === id)).filter(Boolean)
  return (
    <Modal title={kind === 'followers' ? 'Followers' : 'Following'} onClose={onClose}>
      {list.length === 0 ? (
        <EmptyState icon={Users} title="Nobody here yet" />
      ) : (
        <ul className="-mx-2 max-h-[60vh] space-y-1 overflow-auto">
          {list.map((u) => (
            <li key={u.id} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800">
              <Avatar user={u} />
              <Link to={`/profile/${u.username}`} onClick={onClose} className="min-w-0 flex-1">
                <div className="font-semibold truncate">{u.name}</div>
                <div className="text-xs text-ink-soft truncate">{u.location}</div>
              </Link>
              <FollowButton userId={u.id} size="sm" />
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
