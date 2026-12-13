import { useState } from 'react'
import { useAppDispatch } from '../../app/hooks'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Info, Sparkles } from 'lucide-react'
import { login, loginAsDemo } from '../../features/auth/authSlice'
import { pushToast } from '../../features/ui/uiSlice'
import { AppleLogo, FacebookF, GoogleG } from '../../components/auth/SusiPanel'
import { AUTH } from './authStyles'

export function DemoNotice({ className = 'mb-6' }) {
  return (
    <div className={`flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200 ${className}`}>
      <Info size={16} className="mt-0.5 shrink-0" />
      <p><b>Local development.</b> Accounts are stored by the CreativeHub API on this machine. Demo sign-in: <b>alex@creativehub.demo</b> / <b>Password@123</b> (after <code>npm run seed</code>).</p>
    </div>
  )
}


export default function Login() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/'
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState(params.get('email') || '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [more, setMore] = useState(false)
  const qs = next !== '/' ? `?next=${encodeURIComponent(next)}` : ''

  const finish = (msg) => {
    dispatch(pushToast({ message: msg }))
    navigate(next, { replace: true })
  }
  const demo = async (provider) => {
    if (provider) return dispatch(pushToast({ type: 'info', message: `${provider} sign-in isn’t available — use your email and password.` }))
    try {
      setBusy(true)
      await dispatch(loginAsDemo()).unwrap()
      finish('Welcome, Alex! You are using the demo account.')
    } catch (err) {
      setBusy(false)
      dispatch(pushToast({ type: 'error', message: err.message }))
    }
  }
  const submitEmail = (e) => {
    e.preventDefault()
    if (!email.trim()) return setError('Enter your email address.')
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.')
    setError('')
    setStep('password')
  }
  const submitPassword = async (e) => {
    e.preventDefault()
    if (!password) return setError('Enter your password.')
    setError('')
    setBusy(true)
    try {
      const user = await dispatch(login({ email: email.trim().toLowerCase(), password })).unwrap()
      finish(`Welcome back, ${user.name.split(' ')[0]}!`)
    } catch (err) {
      setBusy(false)
      setError(err.message || 'Incorrect email or password')
    }
  }

  if (step === 'password')
    return (
      <div>
        <h1 className={AUTH.h1}>Enter your password</h1>
        <div className="mt-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-[16px] font-bold uppercase text-brand">{email.trim()[0]}</span>
          <span className="min-w-0 flex-1 truncate text-[15px] text-[#2C2C2C] dark:text-white">{email.trim()}</span>
          <button onClick={() => { setStep('email'); setPassword(''); setError('') }} className={`${AUTH.link} text-[14px]`}>Change</button>
        </div>
        <form onSubmit={submitPassword} noValidate className="mt-10">
          <label htmlFor="password" className={AUTH.label}>Password</label>
          <input id="password" type="password" autoComplete="current-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} className={AUTH.input} aria-invalid={!!error} aria-describedby={error ? 'pw-err' : undefined} />
          {error && <p id="pw-err" className={AUTH.error}>{error}</p>}
          <Link to={`/forgot-password?email=${encodeURIComponent(email.trim())}`} className={`${AUTH.link} mt-3 inline-block text-[14px]`}>Reset your password</Link>
          <div className="mt-8 flex justify-end">
            <button className={AUTH.primary} disabled={busy}>{busy ? 'Signing in…' : 'Continue'}</button>
          </div>
        </form>
        <DemoNotice className="mt-10" />
      </div>
    )

  return (
    <div>
      <h1 className={AUTH.h1}>Sign in</h1>
      <p className="mt-6 text-[15px] text-[#2C2C2C] dark:text-neutral-200">New user? <Link to={`/register${qs}`} className={AUTH.link}>Create an account</Link></p>

      <form onSubmit={submitEmail} noValidate className="mt-[38px]">
        <label htmlFor="email" className={AUTH.label}>Email address</label>
        <input id="email" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} className={AUTH.input} aria-invalid={!!error} aria-describedby={error ? 'email-err' : undefined} />
        {error && <p id="email-err" className={AUTH.error}>{error}</p>}
        <div className="mt-8 flex justify-end">
          <button className={AUTH.primary}>Continue</button>
        </div>
      </form>

      <div className="my-6 flex items-center gap-3 text-[15px] text-[#4B4B4B] dark:text-neutral-300"><span className="h-px flex-1 bg-[#E1E1E1] dark:bg-neutral-800" /> Or <span className="h-px flex-1 bg-[#E1E1E1] dark:bg-neutral-800" /></div>

      <div className="space-y-4">
        <button className={AUTH.pill} onClick={() => demo('Google')}><GoogleG /> Continue with Google</button>
        <button className={AUTH.pill} onClick={() => demo('Facebook')}><FacebookF /> Continue with Facebook</button>
        <button className={AUTH.pill} onClick={() => demo('Apple')}><AppleLogo /> Continue with Apple</button>
        <button className={AUTH.pill} onClick={() => demo()}><Sparkles size={18} className="text-brand" /> Continue with demo account</button>
        {more && <Link to={`/register${qs}`} className={AUTH.pill}>Create a CreativeHub account</Link>}
      </div>
      <button onClick={() => setMore((m) => !m)} className={`${AUTH.link} mx-auto mt-5 block text-[15px]`}>{more ? 'Fewer sign-in options' : 'More sign-in options'}</button>
      <DemoNotice className="mt-8" />
    </div>
  )
}
