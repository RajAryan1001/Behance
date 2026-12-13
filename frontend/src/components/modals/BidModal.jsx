import { useForm } from 'react-hook-form'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import Modal from '../common/Modal'
import DemoBadge from '../common/DemoBadge'
import FeeBreakdown from '../marketplace/FeeBreakdown'
import { placeJobBid, selectJobById, selectMyBidForJob } from '../../features/hiring/hiringSlice'
import { pushToast } from '../../features/ui/uiSlice'
import { selectCurrentUser } from '../../features/auth/authSlice'

/** Freelancer's bid on a freelance job: price, delivery time and pitch, with the fee preview. */
export default function BidModal({ jobId, onClose }) {
  const dispatch = useAppDispatch()
  const job = useAppSelector((s) => selectJobById(s, jobId))
  const existing = useAppSelector((s) => selectMyBidForJob(s, jobId))
  const me = useAppSelector(selectCurrentUser)
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { amount: existing?.amount ?? job?.budgetMin ?? '', days: existing?.days ?? 14, note: existing?.note ?? '' },
  })
  if (!job) return null
  const amount = Number(watch('amount')) || 0
  const max = (job.budgetMax || 10000) * 3

  const submit = async (v) => {
    try {
      await dispatch(placeJobBid({ jobId, amount: Number(v.amount), days: Number(v.days), note: v.note })).unwrap()
      dispatch(pushToast({ message: existing ? 'Bid updated' : 'Bid placed' }))
      onClose()
    } catch {
      // error toast comes from the API listener
    }
  }

  return (
    <Modal title={`${existing ? 'Update your bid' : 'Place a bid'} — ${job.title}`} onClose={onClose} size="lg">
      <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
        {job.company} · Client budget {job.budget || 'not set'} <DemoBadge />
      </p>
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="bid-amount">Your price (US$)</label>
            <input id="bid-amount" type="number" min="1" step="1" inputMode="numeric" className="input"
              {...register('amount', {
                required: 'Enter your price',
                validate: (v) => {
                  const n = Number(v)
                  if (!Number.isInteger(n) || n < 1) return 'Use a whole dollar amount'
                  if (n > max) return `That is far above the budget (max US$${max.toLocaleString('en-US')})`
                  return true
                },
              })} />
            {errors.amount && <p className="field-error">{errors.amount.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="bid-days">Delivery time (days)</label>
            <input id="bid-days" type="number" min="1" max="180" className="input"
              {...register('days', { required: 'Required', validate: (v) => (Number(v) >= 1 && Number(v) <= 180) || 'Between 1 and 180 days' })} />
            {errors.days && <p className="field-error">{errors.days.message}</p>}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="bid-note">Why you? (shown to the client)</label>
          <textarea id="bid-note" rows={4} className="textarea" {...register('note', { required: 'Write a short pitch', minLength: { value: 20, message: 'At least 20 characters' } })} />
          {errors.note && <p className="field-error">{errors.note.message}</p>}
        </div>
        <FeeBreakdown amount={amount} isPro={!!me?.pro} label="Your bid" payoutLabel="You’ll receive if hired" />
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary">{existing ? 'Update bid' : 'Place bid'}</button>
        </div>
      </form>
    </Modal>
  )
}
