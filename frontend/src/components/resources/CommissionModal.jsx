import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useForm } from 'react-hook-form'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { X, ChevronDown, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { TeamMark, Verified, Money } from './CommissionBits'
import { StudioArt } from './Art'
import { CATEGORY_BADGE } from '../../data/resources'
import { applyCommission, withdrawCommission } from '../../features/resources/resourcesSlice'
import { pushToast } from '../../features/ui/uiSlice'
import useAuthGate from '../../hooks/useAuthGate'

// Detail modal — measured: 600×720 white panel, 8px radius, over a 90% black backdrop.
export default function CommissionModal({ c, onClose }) {
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const me = useAppSelector((s) => s.auth.user)
  const app = useAppSelector((s) => (s.resources?.commissionApplications || []).find((a) => a.id === c.id))
  const [more, setMore] = useState(false)
  const [applying, setApplying] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { portfolio: me ? `${window.location.origin}/profile/${me.username}` : '' } })
  const filled = c.status === 'filled'

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [onClose])

  const submit = (v) => {
    dispatch(applyCommission({ id: c.id, ...v }))
    dispatch(pushToast({ message: 'Application submitted (demo)' }))
    setApplying(false)
  }

  return createPortal(
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-black/90 p-4 animate-fadeIn" role="dialog" aria-modal="true" aria-label={c.title} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="relative mx-auto my-6 w-full max-w-[600px] rounded-lg bg-white font-sans shadow-pop animate-slideUp sm:my-[90px] dark:bg-neutral-900">
        <button onClick={onClose} className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink hover:bg-neutral-100 dark:bg-neutral-800 dark:text-white" aria-label="Close"><X size={18} /></button>
        <div className="p-[46px] pb-6">
          <div className="overflow-hidden rounded-md border border-line dark:border-neutral-800">
            <div className="relative h-24 overflow-hidden bg-[#FEF5F5] dark:bg-neutral-800">
              <StudioArt className="absolute -right-6 -top-16 w-56 opacity-90" />
              <span className="absolute bottom-3 left-[15px] inline-flex h-[25px] items-center rounded border border-line bg-white px-2.5 text-[12px] font-semibold text-black">{CATEGORY_BADGE[c.category]}</span>
            </div>
            <h2 className="px-[15px] pt-[15px] text-[20px] font-semibold leading-[30px] text-ink dark:text-white">{c.title}</h2>
            <div className="flex items-center gap-2 px-[15px] pb-4 pt-2 text-[14px] font-semibold text-ink dark:text-neutral-200"><TeamMark /> {c.team} <Verified /></div>

            <div className="border-t border-line px-[15px] py-4 dark:border-neutral-800">
              <span className="text-[12px] font-semibold leading-[20.3px] text-[#707070]">OVERVIEW</span>
              <div className={`relative mt-2 text-[14px] leading-[20.3px] text-ink dark:text-neutral-200 ${more ? '' : 'max-h-[122px] overflow-hidden'}`}>
                <p className="font-semibold">Overview:</p>
                <p className="mt-2">{c.overview}</p>
                <p className="mt-4 font-semibold">Theme:</p>
                <p className="mt-2">{c.theme}</p>
                <p className="mt-4 font-semibold">Audience:</p>
                <p className="mt-2">{c.audience}</p>
                <p className="mt-4 font-semibold">Deliverables:</p>
                <ul className="mt-2 list-disc pl-5">{c.deliverables.map((d) => <li key={d}>{d}</li>)}</ul>
                <p className="mt-4 text-[#707070]">Original, human-made creativity should lead — tools should support your style, not replace it.</p>
                {!more && <span className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white dark:from-neutral-900" />}
              </div>
              <button onClick={() => setMore((m) => !m)} className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-brand hover:underline" aria-expanded={more}>
                {more ? 'Read Less' : 'Read More'} <ChevronDown size={14} className={more ? 'rotate-180' : ''} />
              </button>
            </div>

            <div className="flex gap-8 border-t border-line px-[15px] py-4 dark:border-neutral-800">
              <div><label className="block text-[12px] font-semibold text-[#707070]">BUDGET</label><div className="mt-2.5"><Money value={c.budget} large className="text-ink dark:text-white" /></div></div>
              <div><label className="block text-[12px] font-semibold text-[#707070]">TIMEFRAME</label><div className="mt-3 text-[14px] font-semibold leading-[18.2px]">{c.timeframe}</div></div>
            </div>

            <div className="border-t border-line px-[15px] py-4 dark:border-neutral-800">
              {filled ? (
                <p className="flex items-center gap-2 text-[14px] text-[#028901]"><CheckCircle2 size={16} /> This commission has been filled. Check back for new projects.</p>
              ) : app ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-emerald-50 px-4 text-[14px] font-semibold text-emerald-700 dark:bg-emerald-500/10"><CheckCircle2 size={15} /> Applied · {app.status}</span>
                  <button className="btn-ghost btn-sm" onClick={() => { dispatch(withdrawCommission(c.id)); dispatch(pushToast({ message: 'Application withdrawn' })) }}>Withdraw</button>
                </div>
              ) : applying ? (
                <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
                  <div><label className="label" htmlFor="cm-pf">Portfolio link</label><input id="cm-pf" className="input" {...register('portfolio', { required: 'Required' })} />{errors.portfolio && <p className="field-error">{errors.portfolio.message}</p>}</div>
                  <div><label className="label" htmlFor="cm-pitch">Your idea in a few sentences</label><textarea id="cm-pitch" rows={4} className="textarea" {...register('pitch', { required: 'Required', minLength: { value: 40, message: 'At least 40 characters' } })} />{errors.pitch && <p className="field-error">{errors.pitch.message}</p>}</div>
                  <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" {...register('agree', { required: 'Please confirm' })} /> I can deliver within the timeframe.</label>
                  {errors.agree && <p className="field-error">{errors.agree.message}</p>}
                  <div className="flex justify-end gap-2"><button type="button" className="btn-ghost btn-sm" onClick={() => setApplying(false)}>Cancel</button><button className="btn-primary btn-sm">Submit application</button></div>
                </form>
              ) : (
                <button onClick={gate(() => setApplying(true), 'Sign in to apply for commissions')} className="inline-flex h-8 w-full items-center justify-center rounded-full bg-brand text-[14px] font-semibold text-white hover:bg-brand-dark">Apply for this commission</button>
              )}
            </div>
          </div>
          <button onClick={() => dispatch(pushToast({ message: 'Thanks — this brief was reported (demo)' }))} className="mt-4 inline-flex items-center gap-1.5 text-[12px] text-[#707070] hover:text-ink"><AlertTriangle size={14} /> Report</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
