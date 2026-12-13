import { useForm } from 'react-hook-form'
import { useAppDispatch } from '../app/hooks'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import DemoBadge from '../components/common/DemoBadge'
import { postJob } from '../features/hiring/hiringSlice'
import { pushToast } from '../features/ui/uiSlice'
import { FIELDS } from '../data/fields'

const lines = (t) => t.split('\n').map((x) => x.replace(/^[-•*]\s*/, '').trim()).filter(Boolean)

export default function PostJob() {
  const [search] = useSearchParams()
  const initialType = search.get('type') === 'full-time' ? 'Full-Time' : 'Freelance'
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { type: initialType, workplace: 'Remote', field: 'graphic-design' },
  })
  const type = watch('type')
  const submit = async (v) => {
    let job
    try {
      job = await dispatch(postJob({
      title: v.title.trim(), company: v.company.trim(), field: v.field, type: v.type, workplace: v.workplace,
      location: v.workplace === 'Remote' && v.type === 'Freelance' ? 'Remote' : v.location.trim() || 'Remote', logoStyle: 'letter', letterColor: '#8E7CC3',
      ...(v.type === 'Freelance' ? { budgetMin: Number(v.budgetMin), budgetMax: Number(v.budgetMax), budget: `US$ ${Number(v.budgetMin).toLocaleString('en-US')}-${Number(v.budgetMax).toLocaleString('en-US')}` } : { salary: v.salary.trim(), budget: v.salary.trim() }),
      description: v.description.trim(), responsibilities: lines(v.responsibilities), requirements: lines(v.requirements),
      })).unwrap()
    } catch {
      return // error toast comes from the API listener
    }
    dispatch(pushToast({ message: v.type === 'Freelance' ? 'Job posted — bids will appear in Dashboard › Bids & Auctions' : 'Job posted' }))
    navigate(`/jobs/${job.id}`)
  }
  const err = (k) => errors[k] && <p className="field-error">{errors[k].message}</p>
  return (
    <div className="container-x max-w-3xl py-8">
      <Link to="/hire/jobs" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink"><ArrowLeft size={16} /> Change job type</Link>
      <h1 className="flex items-center gap-2 font-display text-3xl font-extrabold">Post a Job <DemoBadge /></h1>
      <p className="mt-1 text-ink-soft">Your listing appears in Jobs immediately (stored in this browser only).</p>
      <form onSubmit={handleSubmit(submit)} className="card mt-6 space-y-4 p-6" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="pj-title">Job title</label><input id="pj-title" className="input" {...register('title', { required: 'Required' })} />{err('title')}</div>
          <div><label className="label" htmlFor="pj-co">Company</label><input id="pj-co" className="input" {...register('company', { required: 'Required' })} />{err('company')}</div>
          <div><label className="label" htmlFor="pj-field">Creative field</label>
            <select id="pj-field" className="input" {...register('field')}>{FIELDS.map((f) => <option key={f.slug} value={f.slug}>{f.name}</option>)}</select></div>
          <div><label className="label" htmlFor="pj-type">Type</label>
            <select id="pj-type" className="input" {...register('type')}><option>Freelance</option><option>Full-Time</option></select></div>
          <div><label className="label" htmlFor="pj-wp">Workplace</label>
            <select id="pj-wp" className="input" {...register('workplace')}><option>Remote</option><option>Hybrid</option><option>On-site</option></select></div>
          <div><label className="label" htmlFor="pj-loc">Location</label><input id="pj-loc" className="input" placeholder="City, Country" {...register('location')} /></div>
          {type === 'Freelance' ? (
            <>
              <div><label className="label" htmlFor="pj-min">Budget from (US$)</label><input id="pj-min" type="number" min={1} className="input" {...register('budgetMin', { required: 'Required', min: { value: 1, message: 'Must be positive' } })} />{err('budgetMin')}</div>
              <div><label className="label" htmlFor="pj-max">Budget to (US$)</label><input id="pj-max" type="number" min={1} className="input" {...register('budgetMax', { required: 'Required', validate: (v, all) => Number(v) >= Number(all.budgetMin) || 'Must be ≥ the minimum' })} />{err('budgetMax')}</div>
            </>
          ) : (
            <div className="sm:col-span-2"><label className="label" htmlFor="pj-salary">Salary</label><input id="pj-salary" className="input" placeholder="e.g. $60k – $80k / year" {...register('salary', { required: 'Required' })} />{err('salary')}</div>
          )}
        </div>
        <div><label className="label" htmlFor="pj-desc">Description</label><textarea id="pj-desc" className="textarea" rows={4} {...register('description', { required: 'Required', minLength: { value: 30, message: 'At least 30 characters' } })} />{err('description')}</div>
        <div><label className="label" htmlFor="pj-resp">Responsibilities (one per line)</label><textarea id="pj-resp" className="textarea" rows={3} {...register('responsibilities', { required: 'Add at least one' })} />{err('responsibilities')}</div>
        <div><label className="label" htmlFor="pj-req">Requirements (one per line)</label><textarea id="pj-req" className="textarea" rows={3} {...register('requirements', { required: 'Add at least one' })} />{err('requirements')}</div>
        <div className="flex justify-end gap-2"><Link to="/jobs" className="btn-ghost">Cancel</Link><button className="btn-primary">Post Job</button></div>
      </form>
    </div>
  )
}
