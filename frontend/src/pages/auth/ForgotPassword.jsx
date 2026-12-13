import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { useAppDispatch } from '../../app/hooks'
import { requestPasswordReset, resetPassword } from '../../features/auth/authSlice'
import { pushToast } from '../../features/ui/uiSlice'

const H1 = 'text-[34px] font-bold leading-[1.15] tracking-[-0.5px] text-[#2C2C2C] dark:text-white sm:text-[40px]'

/** Show the code in a toast. The API only returns `devOtp` when it runs on localhost (not production). */
function useShowDevCode() {
  const dispatch = useAppDispatch()
  return (devOtp) => {
    if (devOtp) dispatch(pushToast({ type: 'info', message: `Your reset code is ${devOtp}\n(shown on localhost only — no email is sent in development)`, duration: 30000 }))
    else dispatch(pushToast({ type: 'info', message: 'If an account exists for that email, we sent a 6-digit reset code.' }))
  }
}

function EmailStep({ defaultEmail, onSent }) {
  const showCode = useShowDevCode()
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ defaultValues: { email: defaultEmail } })
  const submit = async ({ email }) => {
    try {
      const { devOtp } = await requestPasswordReset(email.trim().toLowerCase())
      showCode(devOtp)
      onSent(email.trim().toLowerCase())
    } catch (err) {
      setError('email', { message: err.fieldErrors?.email || err.message })
    }
  }
  return (
    <div>
      <h1 className={H1}>Reset password</h1>
      <p className="mb-6 mt-4 text-[15px] text-[#2C2C2C] dark:text-neutral-200">Enter your account email and we’ll send you a 6-digit code.</p>
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="femail">Email</label>
          <input id="femail" type="email" autoFocus className="input" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>
        <button className="btn-primary btn-lg w-full" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send reset code'}</button>
        <Link to="/login" className="block text-center text-sm font-semibold text-brand hover:underline">Back to sign in</Link>
      </form>
    </div>
  )
}

function CodeStep({ email, onBack }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const showCode = useShowDevCode()
  const [resending, setResending] = useState(false)
  const { register, handleSubmit, watch, setError, formState: { errors, isSubmitting } } = useForm()

  const submit = async ({ otp, password }) => {
    try {
      await resetPassword(email, otp.trim(), password)
      dispatch(pushToast({ message: 'Password updated — sign in with your new password' }))
      navigate(`/login?email=${encodeURIComponent(email)}`, { replace: true })
    } catch (err) {
      const f = err.fieldErrors || {}
      if (f.password) setError('password', { message: f.password })
      setError('otp', { message: f.otp || (f.password ? undefined : err.message) })
    }
  }
  const resend = async () => {
    setResending(true)
    try {
      const { devOtp } = await requestPasswordReset(email)
      showCode(devOtp)
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }))
    } finally {
      setResending(false)
    }
  }

  return (
    <div>
      <KeyRound size={40} className="text-brand" />
      <h1 className={`${H1} mt-4`}>Enter your code</h1>
      <p className="mb-6 mt-4 text-[15px] text-[#2C2C2C] dark:text-neutral-200">
        We sent a 6-digit code to <b>{email}</b>. It expires in 10 minutes.{' '}
        <button type="button" onClick={onBack} className="font-semibold text-brand hover:underline">Change email</button>
      </p>
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="otp">Reset code</label>
          <input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus className="input tracking-[0.4em]"
            {...register('otp', { required: 'Enter the 6-digit code', pattern: { value: /^\d{6}$/, message: 'Enter the 6-digit code' } })} />
          {errors.otp?.message && <p className="field-error">{errors.otp.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="npw">New password</label>
          <input id="npw" type="password" autoComplete="new-password" className="input" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Use at least 8 characters' } })} />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="npw2">Confirm new password</label>
          <input id="npw2" type="password" autoComplete="new-password" className="input" {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} />
          {errors.confirm && <p className="field-error">{errors.confirm.message}</p>}
        </div>
        <button className="btn-primary btn-lg w-full" disabled={isSubmitting}>{isSubmitting ? 'Updating…' : 'Update password'}</button>
        <button type="button" onClick={resend} disabled={resending} className="block w-full text-center text-sm font-semibold text-brand hover:underline disabled:opacity-50">
          {resending ? 'Sending…' : 'Send a new code'}
        </button>
      </form>
    </div>
  )
}

export default function ForgotPassword() {
  const [params] = useSearchParams()
  const [email, setEmail] = useState(null)
  return email ? <CodeStep email={email} onBack={() => setEmail(null)} /> : <EmailStep defaultEmail={params.get('email') || ''} onSent={setEmail} />
}
