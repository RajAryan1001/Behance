import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { useNavigate } from 'react-router-dom'
import { Camera, User, Bell, Palette, Shield, Trash2 } from 'lucide-react'
import Img from '../components/common/Img'
import SkillPicker from '../components/user/SkillPicker'
import { changePassword, deleteAccount, logout, selectCurrentUser, updateProfile } from '../features/auth/authSlice'
import { api } from '../api/client'
import { pushToast, setTheme, updateSettings } from '../features/ui/uiSlice'
import { fileToDataUrl } from '../utils/image'

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'account', label: 'Account & Data', icon: Shield },
]

function Toggle({ checked, onChange, label, desc }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span><span className="block text-sm font-semibold">{label}</span>{desc && <span className="text-xs text-ink-soft">{desc}</span>}</span>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-brand' : 'bg-neutral-300 dark:bg-neutral-700'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </label>
  )
}

function ChangePasswordForm() {
  const dispatch = useAppDispatch()
  const { register, handleSubmit, reset, watch, setError, formState: { errors, isSubmitting } } = useForm()
  const submit = async ({ currentPassword, newPassword }) => {
    try {
      await dispatch(changePassword({ currentPassword, newPassword })).unwrap()
      reset()
      dispatch(pushToast({ message: 'Password changed — other devices were signed out' }))
    } catch (err) {
      setError(err.fieldErrors?.newPassword ? 'newPassword' : 'currentPassword', { message: err.fieldErrors?.newPassword || err.fieldErrors?.currentPassword || err.message })
    }
  }
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
      <h3 className="text-sm font-bold">Change password</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <input type="password" autoComplete="current-password" placeholder="Current password" className="input" {...register('currentPassword', { required: 'Required' })} />
          {errors.currentPassword && <p className="field-error">{errors.currentPassword.message}</p>}
        </div>
        <div>
          <input type="password" autoComplete="new-password" placeholder="New password" className="input" {...register('newPassword', { required: 'Required', minLength: { value: 8, message: 'Use at least 8 characters' } })} />
          {errors.newPassword && <p className="field-error">{errors.newPassword.message}</p>}
        </div>
        <div>
          <input type="password" autoComplete="new-password" placeholder="Confirm new password" className="input" {...register('confirm', { validate: (v) => v === watch('newPassword') || 'Passwords do not match' })} />
          {errors.confirm && <p className="field-error">{errors.confirm.message}</p>}
        </div>
      </div>
      <button className="btn-primary btn-sm" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Update password'}</button>
    </form>
  )
}

function DeleteAccount({ onDeleted }) {
  const dispatch = useAppDispatch()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await dispatch(deleteAccount(password)).unwrap()
      dispatch(pushToast({ message: 'Your account was deleted' }))
      onDeleted()
    } catch (err) {
      setErr(err.fieldErrors?.password || err.message)
      setBusy(false)
    }
  }
  if (!open) return <button className="btn-danger" onClick={() => setOpen(true)}><Trash2 size={15} /> Delete account</button>
  return (
    <form onSubmit={submit} className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
      <p className="text-sm font-semibold text-red-800 dark:text-red-200">Delete your account? Your profile is removed and your projects are hidden. This can’t be undone.</p>
      <div className="mt-3 flex flex-wrap items-start gap-2">
        <div>
          <input type="password" autoFocus placeholder="Enter your password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="field-error">{error}</p>}
        </div>
        <button className="btn-danger" disabled={!password || busy}>{busy ? 'Deleting…' : 'Delete permanently'}</button>
        <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  )
}

export default function Settings() {
  const me = useAppSelector(selectCurrentUser)
  const settings = useAppSelector((s) => s.ui.settings)
  const theme = useAppSelector((s) => s.ui.theme)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [section, setSection] = useState('profile')
  const [skills, setSkills] = useState(me.skills)
  const [avatar, setAvatar] = useState(me.avatar)
  const [cover, setCover] = useState(me.cover)
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    defaultValues: { name: me.name, username: me.username, location: me.location, website: me.website, bio: me.bio, hourlyRate: me.hourlyRate, availableForHire: me.availableForHire },
  })

  const pick = (setter, size) => async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      setter(await fileToDataUrl(f, size, 0.8))
    } catch {
      dispatch(pushToast({ type: 'error', message: 'Could not read that image' }))
    }
  }

  const save = async (v) => {
    try {
      await dispatch(updateProfile({ ...v, username: v.username.toLowerCase().replace(/[^a-z0-9-]/g, ''), hourlyRate: Number(v.hourlyRate) || 0, skills, avatar, cover })).unwrap()
      dispatch(pushToast({ message: 'Profile saved' }))
    } catch {
      // the error toast comes from the API listener
    }
  }

  return (
    <div className="container-x py-8">
      <h1 className="font-display text-3xl font-extrabold">Settings</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setSection(id)} className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold ${section === id ? 'bg-neutral-100 dark:bg-neutral-800' : 'text-ink-soft hover:bg-neutral-50 dark:hover:bg-neutral-900'}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>

        <div className="max-w-2xl">
          {section === 'profile' && (
            <form onSubmit={handleSubmit(save)} className="card space-y-5 p-6">
              <div>
                <div className="label">Cover image</div>
                <label className="group relative block cursor-pointer overflow-hidden rounded-lg">
                  <Img src={cover} seed="cover" className="h-32 w-full object-cover" alt="Cover" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-semibold text-white opacity-0 group-hover:opacity-100"><Camera size={18} className="mr-2" /> Change cover</span>
                  <input type="file" accept="image/*" className="sr-only" onChange={pick(setCover, 1600)} />
                </label>
              </div>
              <div className="flex items-center gap-4">
                <label className="group relative cursor-pointer">
                  <Img src={avatar} seed={me.email} className="h-20 w-20 rounded-full object-cover" alt="Avatar" />
                  <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100"><Camera size={18} /></span>
                  <input type="file" accept="image/*" className="sr-only" onChange={pick(setAvatar, 300)} />
                </label>
                <p className="text-sm text-ink-soft">Click the avatar to upload a new picture.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="s-name">Display name</label>
                  <input id="s-name" className="input" {...register('name', { required: 'Required' })} />
                  {errors.name && <p className="field-error">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="s-user">Username</label>
                  <input id="s-user" className="input" {...register('username', { required: 'Required', pattern: { value: /^[a-zA-Z0-9-]+$/, message: 'Letters, numbers and dashes only' } })} />
                  {errors.username && <p className="field-error">{errors.username.message}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="s-loc">Location</label>
                  <input id="s-loc" className="input" {...register('location')} />
                </div>
                <div>
                  <label className="label" htmlFor="s-web">Website</label>
                  <input id="s-web" className="input" {...register('website')} />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="s-bio">Bio</label>
                <textarea id="s-bio" rows={4} className="textarea" maxLength={500} {...register('bio')} />
              </div>
              <div>
                <div className="label">Skills</div>
                <SkillPicker value={skills} onChange={setSkills} />
              </div>
              <div className="grid items-end gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="s-rate">Hourly rate (USD)</label>
                  <input id="s-rate" type="number" min={0} className="input" {...register('hourlyRate')} />
                </div>
                <label className="flex h-10 items-center gap-2 text-sm font-medium"><input type="checkbox" {...register('availableForHire')} /> Available for hire</label>
              </div>
              <div className="flex justify-end gap-2 border-t border-line pt-5 dark:border-neutral-800">
                <button type="button" className="btn-ghost" onClick={() => navigate(`/profile/${me.username}`)}>View profile</button>
                <button className="btn-primary">{isDirty ? 'Save changes' : 'Save'}</button>
              </div>
            </form>
          )}

          {section === 'notifications' && (
            <div className="card divide-y divide-line p-6 dark:divide-neutral-800">
              <Toggle label="Email notifications" desc="Weekly digest of appreciations and follows (demo — nothing is sent)" checked={settings.emailNotifications} onChange={(v) => dispatch(updateSettings({ emailNotifications: v }))} />
              <Toggle label="In-app notifications" desc="Show badge counts in the header" checked={settings.pushNotifications} onChange={(v) => dispatch(updateSettings({ pushNotifications: v }))} />
              <Toggle label="Job recommendations" desc="Notify me about jobs matching my skills" checked={settings.jobAlerts ?? true} onChange={(v) => dispatch(updateSettings({ jobAlerts: v }))} />
            </div>
          )}

          {section === 'appearance' && (
            <div className="card space-y-5 p-6">
              <div>
                <div className="label">Theme</div>
                <div className="grid grid-cols-2 gap-3">
                  {['light', 'dark'].map((t) => (
                    <button key={t} onClick={() => dispatch(setTheme(t))} className={`rounded-xl border-2 p-4 text-left text-sm font-semibold capitalize ${theme === t ? 'border-brand' : 'border-line dark:border-neutral-700'}`}>
                      <div className={`mb-3 h-16 rounded-lg ${t === 'dark' ? 'bg-neutral-900' : 'border border-line bg-white'}`} />
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <Toggle label="Autoplay animations" checked={settings.autoplay} onChange={(v) => dispatch(updateSettings({ autoplay: v }))} />
              <div>
                <label className="label" htmlFor="s-lang">Language</label>
                <select id="s-lang" className="input" value={settings.language} onChange={(e) => dispatch(updateSettings({ language: e.target.value }))}>
                  {['English', 'Español', 'Français', 'Deutsch', 'हिन्दी', '日本語'].map((l) => <option key={l}>{l}</option>)}
                </select>
                <p className="mt-1 text-xs text-ink-mute">Interface translations are not included in this demo.</p>
              </div>
            </div>
          )}

          {section === 'account' && (
            <div className="card space-y-5 p-6">
              <div className="flex items-center gap-2"><span className="text-sm">Signed in as <b>{me.email}</b></span></div>
              <ChangePasswordForm />
              <div className="flex flex-wrap gap-2 border-t border-line pt-5 dark:border-neutral-800">
                <button className="btn-outline" onClick={async () => { await dispatch(logout()); navigate('/') }}>Sign out</button>
                <button className="btn-outline" onClick={async () => { await api.post('/auth/logout-all').catch(() => {}); await dispatch(logout()); navigate('/login') }}>Sign out on all devices</button>
              </div>
              <DeleteAccount onDeleted={() => navigate('/')} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
