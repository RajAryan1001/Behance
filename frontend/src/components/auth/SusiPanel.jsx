import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch } from '../../app/hooks'
import { loginAsDemo } from '../../features/auth/authSlice'
import { pushToast } from '../../features/ui/uiSlice'

export const GoogleG = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden>
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
)
export const FacebookF = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="12" fill="#1877F2" /><path fill="#fff" d="M13.4 19v-6.2h2.1l.3-2.5h-2.4V8.8c0-.7.2-1.2 1.2-1.2h1.3V5.4c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.8H8.7v2.5h2.1V19h2.6z" /></svg>
)
export const AppleLogo = () => (
  <svg width="18" height="20" viewBox="0 0 17 20" aria-hidden><path fill="currentColor" d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8 2.2-1.3 3.1-2.5c1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM11.6 3c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.5-.7.7-1.2 1.9-1.1 3.1 1.2.1 2.4-.6 3.1-1.4z" /></svg>
)

// Sign-up / sign-in box ("SUSI") used on Explore (after the grid) and on Jobs (right pane).
export default function SusiPanel({ title = 'Log in or sign up to view more projects', subtitle, emailLabel = 'Email address', className = '' }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [more, setMore] = useState(false)
  const [err, setErr] = useState('')
  const demo = (provider) => {
    if (provider !== 'demo') return dispatch(pushToast({ type: 'info', message: `${provider} sign-in isn’t available — continue with your email.` }))
    dispatch(loginAsDemo())
      .unwrap()
      .then(() => dispatch(pushToast({ message: 'Signed in with the demo account' })))
      .catch((e) => dispatch(pushToast({ type: 'error', message: e.message })))
  }
  const cont = (e) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErr('Enter a valid email address')
    navigate(`/login?email=${encodeURIComponent(email.trim())}`)
  }
  const pill = 'flex h-[46px] w-full items-center justify-center gap-2.5 rounded-full border-2 border-[#E1E1E1] bg-white text-[16px] font-semibold text-[#2C2C2C] hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white'
  return (
      <div className={`mx-auto w-full max-w-[348px] ${className}`}>
        <h3 className="text-center text-[22px] font-bold leading-[28px] text-black dark:text-white">{title}</h3>
        {subtitle && <p className="mt-2 text-center text-[15px] leading-[19.5px] text-ink dark:text-neutral-300">{subtitle}</p>}
        <div className="mt-6 space-y-3">
          <button className={pill} onClick={() => demo('Google')}><GoogleG /> Continue with Google</button>
          <button className={pill} onClick={() => demo('Facebook')}><FacebookF /> Continue with Facebook</button>
          <button className={pill} onClick={() => demo('Apple')}><AppleLogo /> Continue with Apple</button>
          {more && (
            <>
              <Link to="/register" className={pill}>Create a CreativeHub account</Link>
              <button className={pill} onClick={() => demo('demo')}>Continue with demo account</button>
            </>
          )}
        </div>
        <button onClick={() => setMore((m) => !m)} className="mx-auto mt-4 block text-[16px] text-[#0265DC] hover:underline">{more ? 'View less' : 'View more'}</button>
        <div className="my-4 flex items-center gap-3 text-[15px] text-black dark:text-white"><span className="h-px flex-1 bg-[#D5D5D5]" /> Or <span className="h-px flex-1 bg-[#D5D5D5]" /></div>
        <form onSubmit={cont} noValidate>
          <h4 className="text-[18px] font-bold text-black dark:text-white">Continue with email</h4>
          <label htmlFor="wall-email" className="mt-4 block text-[14px] text-[#4B4B4B] dark:text-neutral-300">{emailLabel}</label>
          <input
            id="wall-email"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setErr('') }}
            className="mt-2 h-10 w-full rounded-[7px] border-2 border-[#2C2C2C] bg-white px-3 text-[15px] outline-none focus:border-brand dark:border-neutral-500 dark:bg-neutral-900"
            aria-invalid={!!err}
          />
          {err && <p className="field-error">{err}</p>}
          <div className="mt-6 flex justify-end">
            <button className="inline-flex h-8 items-center rounded-full bg-[#222] px-4 text-[15px] font-bold text-white hover:bg-black">Continue</button>
          </div>
          <p className="mt-6 text-center text-[11px] leading-4 text-ink-mute">CreativeHub sign-in is a demo — no Google, Facebook, Apple or email account is contacted.</p>
        </form>
      </div>
  )
}

