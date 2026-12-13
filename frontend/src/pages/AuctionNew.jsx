import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import Img from '../components/common/Img'
import DemoBadge from '../components/common/DemoBadge'
import FeeBreakdown from '../components/marketplace/FeeBreakdown'
import { createAuction } from '../features/auctions/auctionsSlice'
import { selectPublishedProjects } from '../features/projects/projectsSlice'
import { ME_ID, selectCurrentUser } from '../features/auth/authSlice'
import { pushToast } from '../features/ui/uiSlice'
import { AUCTION_DURATIONS } from '../data/auctions'

/** List one of your projects (or any image) as an auction. Route is sign-in gated. */
export default function AuctionNew() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const me = useAppSelector(selectCurrentUser)
  const published = useAppSelector(selectPublishedProjects)
  const mine = useMemo(() => published.filter((p) => p.ownerId === ME_ID), [published])
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: { projectSlug: '', title: '', image: '', description: '', startingBid: 100, increment: 10, durationHours: 72 },
  })
  const image = watch('image')
  const startingBid = Number(watch('startingBid')) || 0

  const pickProject = (slug) => {
    setValue('projectSlug', slug)
    const p = mine.find((x) => x.slug === slug)
    if (p) {
      setValue('title', p.title, { shouldValidate: true })
      setValue('image', p.cover, { shouldValidate: true })
    }
  }

  const submit = async (v) => {
    try {
      const auction = await dispatch(createAuction({ ...v, projectSlug: v.projectSlug || null })).unwrap()
      dispatch(pushToast({ message: 'Auction is live' }))
      navigate(`/auctions/${auction.id}`)
    } catch {
      // error toast comes from the API listener
    }
  }

  return (
    <div className="container-x max-w-[900px] py-10">
      <Link to="/auctions" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink"><ArrowLeft size={16} /> All auctions</Link>
      <h1 className="mt-4 flex items-center gap-3 font-wide text-[32px] font-semibold tracking-[-0.5px]">Start an auction <DemoBadge /></h1>
      <p className="mt-2 text-ink-soft">Set a starting bid and how long bidding stays open. The highest bid at the end wins.</p>

      <form onSubmit={handleSubmit(submit)} noValidate className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-5">
          {mine.length > 0 && (
            <div>
              <label className="label" htmlFor="au-project">Use one of your projects</label>
              <select id="au-project" className="input" {...register('projectSlug')} onChange={(e) => pickProject(e.target.value)}>
                <option value="">— Choose a project (optional) —</option>
                {mine.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="label" htmlFor="au-title">Title</label>
            <input id="au-title" className="input" {...register('title', { required: 'Give your piece a title', maxLength: { value: 80, message: 'Keep it under 80 characters' } })} />
            {errors.title && <p className="field-error">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="au-image">Image URL</label>
            <input id="au-image" className="input" placeholder="https://…" {...register('image', { required: 'Add an image (or choose a project)', pattern: { value: /^(https?:\/\/|data:image\/)/, message: 'Use an http(s) image link' } })} />
            {errors.image && <p className="field-error">{errors.image.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="au-desc">Description (optional)</label>
            <textarea id="au-desc" rows={3} className="textarea" {...register('description', { maxLength: { value: 600, message: 'Up to 600 characters' } })} />
            {errors.description && <p className="field-error">{errors.description.message}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="au-start">Starting bid (US$)</label>
              <input id="au-start" type="number" min="1" className="input" {...register('startingBid', { required: 'Required', validate: (v) => (Number.isInteger(Number(v)) && Number(v) >= 1) || 'Whole dollars, at least 1' })} />
              {errors.startingBid && <p className="field-error">{errors.startingBid.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="au-inc">Bid increment</label>
              <input id="au-inc" type="number" min="1" className="input" {...register('increment', { required: 'Required', validate: (v) => (Number.isInteger(Number(v)) && Number(v) >= 1) || 'Whole dollars, at least 1' })} />
              {errors.increment && <p className="field-error">{errors.increment.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="au-dur">Duration</label>
              <select id="au-dur" className="input" {...register('durationHours')}>{AUCTION_DURATIONS.map(([h, l]) => <option key={h} value={h}>{l}</option>)}</select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Link to="/auctions" className="btn-ghost">Cancel</Link>
            <button className="btn-primary">Start auction</button>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-line dark:border-neutral-800">
            {image ? <Img src={image} seed="preview" alt="Preview" className="aspect-[4/3] w-full object-cover" /> : <div className="flex aspect-[4/3] items-center justify-center bg-canvas text-[13px] text-ink-soft dark:bg-neutral-900">Image preview</div>}
          </div>
          <FeeBreakdown amount={startingBid} isPro={!!me?.pro} label="If it sells at the start price" />
        </aside>
      </form>
    </div>
  )
}
