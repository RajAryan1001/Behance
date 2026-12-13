import { useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { selectIsAuthed } from '../features/auth/authSlice'
import { pushToast, closeModal } from '../features/ui/uiSlice'

// Wrap an action so it only runs for a signed-in (demo) user; otherwise send them to /login.
export default function useAuthGate() {
  const authed = useAppSelector(selectIsAuthed)
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()
  return useCallback(
    (fn, message = 'Sign in to continue') =>
      (...args) => {
        if (authed) return fn(...args)
        dispatch(closeModal())
        dispatch(pushToast({ type: 'info', message }))
        navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`)
      },
    [authed, navigate, location, dispatch],
  )
}
