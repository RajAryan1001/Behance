import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { selectIsAuthed } from '../features/auth/authSlice'

export default function RequireAuth() {
  const authed = useAppSelector(selectIsAuthed)
  const location = useLocation()
  if (!authed) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  return <Outlet />
}
