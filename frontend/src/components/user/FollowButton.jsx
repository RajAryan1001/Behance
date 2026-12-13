import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { Check, Plus } from 'lucide-react'
import { selectIsFollowing, selectUserById, toggleFollow } from '../../features/users/usersSlice'
import { pushToast } from '../../features/ui/uiSlice'
import { ME_ID } from '../../features/auth/authSlice'
import useAuthGate from '../../hooks/useAuthGate'

export default function FollowButton({ userId, size = 'md', className = '' }) {
  const dispatch = useAppDispatch()
  const following = useAppSelector(selectIsFollowing(userId))
  const user = useAppSelector(selectUserById(userId))
  const gate = useAuthGate()
  if (userId === ME_ID) return null
  const onClick = gate(() => {
    dispatch(toggleFollow(userId))
    dispatch(pushToast({ message: following ? `Unfollowed ${user?.name}` : `Following ${user?.name}` }))
  }, 'Sign in to follow creators')
  return (
    <button
      onClick={onClick}
      aria-pressed={following}
      className={`${following ? 'btn-outline' : 'btn-primary'} ${size === 'sm' ? 'btn-sm' : ''} ${className}`}
    >
      {following ? <Check size={15} /> : <Plus size={15} />}
      {following ? 'Following' : 'Follow'}
    </button>
  )
}
