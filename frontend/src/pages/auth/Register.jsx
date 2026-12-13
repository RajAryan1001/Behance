import { useForm } from 'react-hook-form'
import { useAppDispatch } from '../../app/hooks'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { register as registerUser } from '../../features/auth/authSlice'
import { pushToast } from '../../features/ui/uiSlice'
import { DemoNotice } from './Login'

export default function Register() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { register, handleSubmit, watch, setError, formState: { errors, isSubmitting } } = useForm()
  const onSubmit = async ({ name, email, password }) => {
    try {
      await dispatch(registerUser({ name: name.trim(), email: email.trim().toLowerCase(), password })).unwrap()
    } catch (err) {
      const fields = err.fieldErrors || {}
      if (Object.keys(fields).length) Object.entries(fields).forEach(([k, m]) => setError(k, { message: m }))
      else setError(err.message?.toLowerCase().includes('email') ? 'email' : 'root', { message: err.message })
      return
    }
    dispatch(pushToast({ message: 'Account created — welcome to CreativeHub!' }))
    navigate(`/onboarding${params.get('next') ? `?next=${encodeURIComponent(params.get('next'))}` : ''}`, { replace: true })
  }
  return (
    <div>
      <h1 className="text-[34px] font-bold leading-[1.15] tracking-[-0.5px] text-[#2C2C2C] dark:text-white sm:text-[40px]">Create an account</h1>
      <p className="mb-6 mt-4 text-[15px] text-[#2C2C2C] dark:text-neutral-200">Already have one? <Link to="/login" className="text-[#1473E6] underline hover:text-[#0D66D0]">Sign in</Link></p>
      <DemoNotice />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" className="input" {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Too short' } })} />
          {errors.name && <p className="field-error">{errors.name.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="remail">Email</label>
          <input id="remail" type="email" autoComplete="off" className="input" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="rpw">Password</label>
          <input id="rpw" type="password" autoComplete="new-password" className="input" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Use at least 8 characters' } })} />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="rpw2">Confirm password</label>
          <input id="rpw2" type="password" autoComplete="new-password" className="input" {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} />
          {errors.confirm && <p className="field-error">{errors.confirm.message}</p>}
        </div>
        <label className="flex items-start gap-2 text-xs text-ink-soft">
          <input type="checkbox" className="mt-0.5" {...register('terms', { required: 'Please accept to continue' })} />
          I agree to the CreativeHub terms of use and privacy policy.
        </label>
        {errors.terms && <p className="field-error">{errors.terms.message}</p>}
        {errors.root && <p className="field-error">{errors.root.message}</p>}
        <button className="btn-primary btn-lg w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating…' : 'Create Account'}</button>
      </form>
    </div>
  )
}
