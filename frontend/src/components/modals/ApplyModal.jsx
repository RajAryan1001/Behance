import { useForm } from 'react-hook-form'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import Modal from '../common/Modal'
import DemoBadge from '../common/DemoBadge'
import { applyToJob } from '../../features/hiring/hiringSlice'
import { pushToast } from '../../features/ui/uiSlice'
import { selectJobById } from '../../features/hiring/hiringSlice'

export default function ApplyModal({ jobId, onClose }) {
  const dispatch = useAppDispatch()
  const me = useAppSelector((s) => s.auth.user)
  const job = useAppSelector((s) => selectJobById(s, jobId))
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: me?.name || '', email: me?.email || '', portfolio: me ? `${window.location.origin}/profile/${me.username}` : '', rate: '', note: '' },
  })
  if (!job) return null
  const submit = async (v) => {
    try {
      await dispatch(applyToJob({ jobId, ...v })).unwrap()
      dispatch(pushToast({ message: `Applied to ${job.title}` }))
      onClose()
    } catch {
      // error toast comes from the API listener
    }
  }
  return (
    <Modal title={`Apply — ${job.title}`} onClose={onClose} size="lg">
      <p className="mb-4 flex items-center gap-2 text-sm text-ink-soft">{job.company} · {job.location} <DemoBadge /></p>
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Full name</label>
            <input className="input" {...register('name', { required: 'Required' })} />
            {errors.name && <p className="field-error">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" {...register('email', { required: 'Required', pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' } })} />
            {errors.email && <p className="field-error">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">Portfolio link</label>
            <input className="input" {...register('portfolio', { required: 'Required' })} />
            {errors.portfolio && <p className="field-error">{errors.portfolio.message}</p>}
          </div>
          <div>
            <label className="label">Expected rate (optional)</label>
            <input className="input" placeholder="e.g. $60/hr" {...register('rate')} />
          </div>
        </div>
        <div>
          <label className="label">Why are you a great fit?</label>
          <textarea className="textarea" rows={5} {...register('note', { required: 'Write a short note', minLength: { value: 30, message: 'At least 30 characters' } })} />
          {errors.note && <p className="field-error">{errors.note.message}</p>}
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary">Submit Application</button>
        </div>
      </form>
    </Modal>
  )
}
