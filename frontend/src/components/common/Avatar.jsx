import { Link } from 'react-router-dom'
import Img from './Img'

const SIZES = { xs: 'w-6 h-6', sm: 'w-8 h-8', md: 'w-10 h-10', lg: 'w-14 h-14', xl: 'w-24 h-24', '2xl': 'w-32 h-32' }

export default function Avatar({ user, size = 'md', link = true, className = '' }) {
  if (!user) return null
  const img = (
    <Img
      src={user.avatar}
      alt={user.name}
      seed={user.username}
      className={`${SIZES[size]} rounded-full object-cover shrink-0 ${className}`}
    />
  )
  return link ? (
    <Link to={`/profile/${user.username}`} className="shrink-0" aria-label={user.name}>
      {img}
    </Link>
  ) : (
    img
  )
}
