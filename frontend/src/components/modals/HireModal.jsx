import { useForm } from 'react-hook-form'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import Modal from '../common/Modal'
import Avatar from '../common/Avatar'
import DemoBadge from '../common/DemoBadge'
import { selectUserById } from '../../features/users/usersSlice'
import { sendInquiry } from '../../features/hiring/hiringSlice'
import { pushToast } from '../../features/ui/uiSlice'

export default function HireModal({ userId, onClose }) {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectUserById(userId))
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { projectType: 'Freelance project', budget: '$1,000 – $2,500', timeline: '2–4 weeks', message: '' },
  })
  if (!user) return null
  const submit = async (v) => {
    try {
      // The API stores the inquiry and opens a conversation with the creator
      await dispatch(sendInquiry({ creatorId: userId, ...v })).unwrap()
      dispatch(pushToast({ message: `Inquiry sent to ${user.name}` }))
      onClose()
    } catch {
      // error toast comes from the API listener
    }
  }
  return (
    <Modal title="Hire" onClose={onClose}>
      <div className="mb-5 flex items-center gap-3 rounded-xl bg-neutral-50 p-3 dark:bg-neutral-800">
        <Avatar user={user} link={false} />
        <div className="min-w-0">
          <div className="font-semibold">{user.name}</div>
          <div className="text-xs text-ink-soft">{user.location} · from ${user.hourlyRate}/hr</div>
        </div>
        <DemoBadge className="ml-auto" />
      </div>
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Type</label>
            <select className="input" {...register('projectType')}>
              <option>Freelance project</option><option>Full-time role</option><option>Contract</option>
            </select>
          </div>
          <div>
            <label className="label">Budget</label>
            <select className="input" {...register('budget')}>
              <option>Under $1,000</option><option>$1,000 – $2,500</option><option>$2,500 – $5,000</option><option>$5,000+</option>
            </select>
          </div>
          <div>
            <label className="label">Timeline</label>
            <select className="input" {...register('timeline')}>
              <option>Under 1 week</option><option>2–4 weeks</option><option>1–3 months</option><option>Ongoing</option>
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="hire-msg">Project details</label>
          <textarea id="hire-msg" className="textarea" rows={5} placeholder="Tell the creator about your project, goals and deliverables…"
            {...register('message', { required: 'Please describe your project', minLength: { value: 20, message: 'Add a little more detail (20+ characters)' } })} />
          {errors.message && <p className="field-error">{errors.message.message}</p>}
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary">Send Inquiry</button>
        </div>
      </form>
    </Modal>
  )
}
