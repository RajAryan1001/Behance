import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Camera } from 'lucide-react'
import SkillPicker from '../../components/user/SkillPicker'
import Img from '../../components/common/Img'
import { completeOnboarding, selectCurrentUser } from '../../features/auth/authSlice'
import { pushToast } from '../../features/ui/uiSlice'
import { fileToDataUrl } from '../../utils/image'

export default function Onboarding() {
  const me = useAppSelector(selectCurrentUser)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [form, setForm] = useState({ avatar: me.avatar, username: me.username, location: me.location, bio: me.bio, skills: me.skills, availableForHire: me.availableForHire })
  const [step, setStep] = useState(1)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e }))

  const onAvatar = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await fileToDataUrl(file, 300, 0.8)
    setForm((f) => ({ ...f, avatar: url }))
  }
  const [saving, setSaving] = useState(false)
  const finish = async () => {
    setSaving(true)
    try {
      await dispatch(completeOnboarding({ ...form, username: form.username.toLowerCase().replace(/[^a-z0-9-]/g, '') || me.username })).unwrap()
      dispatch(pushToast({ message: 'Profile set up — welcome to CreativeHub!' }))
      navigate(params.get('next') || '/for-you', { replace: true })
    } catch {
      setSaving(false) // error toast comes from the API listener
    }
  }

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-widest text-brand">Step {step} of 2</p>
      <h1 className="mt-1 font-display text-3xl font-extrabold">{step === 1 ? 'Set up your profile' : 'What do you create?'}</h1>
      {step === 1 ? (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-4">
            <label className="group relative cursor-pointer">
              <Img src={form.avatar} seed={me.email} className="h-20 w-20 rounded-full object-cover" alt="Your avatar" />
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100"><Camera size={20} /></span>
              <input type="file" accept="image/*" className="sr-only" onChange={onAvatar} />
            </label>
            <div className="text-sm text-ink-soft">Click to upload a profile picture.<br />JPG or PNG.</div>
          </div>
          <div>
            <label className="label" htmlFor="ob-user">Username</label>
            <div className="flex items-center rounded-lg border border-neutral-300 pl-3 text-sm dark:border-neutral-700"><span className="text-ink-mute">creativehub/</span><input id="ob-user" value={form.username} onChange={set('username')} className="h-10 flex-1 bg-transparent px-1 outline-none" /></div>
          </div>
          <div>
            <label className="label" htmlFor="ob-loc">Location</label>
            <input id="ob-loc" className="input" value={form.location} onChange={set('location')} placeholder="City, Country" />
          </div>
          <div>
            <label className="label" htmlFor="ob-bio">Short bio</label>
            <textarea id="ob-bio" className="textarea" rows={3} maxLength={240} value={form.bio} onChange={set('bio')} placeholder="What do you do and love making?" />
          </div>
          <button className="btn-primary btn-lg w-full" onClick={() => setStep(2)}>Next</button>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <div>
            <label className="label">Skills & creative fields</label>
            <SkillPicker value={form.skills} onChange={set('skills')} />
          </div>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={form.availableForHire} onChange={set('availableForHire')} /> I’m available for freelance work</label>
          <div className="flex gap-2">
            <button className="btn-outline btn-lg flex-1" onClick={() => setStep(1)}>Back</button>
            <button className="btn-primary btn-lg flex-1" onClick={finish} disabled={saving}>{saving ? 'Saving…' : 'Finish'}</button>
          </div>
          <button className="block w-full text-center text-sm text-ink-soft hover:underline" onClick={finish}>Skip for now</button>
        </div>
      )}
    </div>
  )
}
