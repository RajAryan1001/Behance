import { useMemo, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Users, Sparkles } from 'lucide-react'
import CreatorCard from '../components/user/CreatorCard'
import EmptyState from '../components/common/EmptyState'
import Img from '../components/common/Img'
import { selectAllUsers, selectFollowCounts } from '../features/users/usersSlice'
import { selectPublishedProjects } from '../features/projects/projectsSlice'
import { ME_ID } from '../features/auth/authSlice'
import { openModal } from '../features/ui/uiSlice'
import { FIELDS } from '../data/fields'
import useAuthGate from '../hooks/useAuthGate'

const HIRE_CATS = ['graphic-design', 'branding', 'web-design', 'illustration', 'ui-ux', 'motion-graphics', 'photography', '3d-art']

export default function Freelancers() {
  const users = useAppSelector(selectAllUsers)
  const projects = useAppSelector(selectPublishedProjects)
  const counts = useAppSelector(selectFollowCounts)
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const [q, setQ] = useState('')
  const [params] = useSearchParams()
  const [field, setField] = useState(params.get('field') || 'all')
  const [available, setAvailable] = useState(true)
  const [maxRate, setMaxRate] = useState(150)
  const [sort, setSort] = useState('popular')

  const list = useMemo(() => {
    const fieldOwners = field === 'all' ? null : new Set(projects.filter((p) => p.field === field).map((p) => p.ownerId))
    const n = q.toLowerCase()
    const out = users.filter((u) =>
      u.id !== ME_ID &&
      (!available || u.availableForHire) &&
      u.hourlyRate <= maxRate &&
      (!fieldOwners || fieldOwners.has(u.id)) &&
      (!n || [u.name, u.location, u.bio, ...u.skills].join(' ').toLowerCase().includes(n)),
    )
    if (sort === 'rate-asc') out.sort((a, b) => a.hourlyRate - b.hourlyRate)
    else if (sort === 'rate-desc') out.sort((a, b) => b.hourlyRate - a.hourlyRate)
    else if (sort === 'followers') out.sort((a, b) => (counts[b.id]?.followers || 0) - (counts[a.id]?.followers || 0))
    else out.sort((a, b) => b.stats.appreciations - a.stats.appreciations)
    return out
  }, [users, projects, counts, q, field, available, maxRate, sort])

  return (
    <div>
      <section className="bg-gradient-to-b from-[#F5F8FF] to-white py-16 text-center dark:from-neutral-900 dark:to-neutral-950">
        <div className="container-x">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">Hire The World’s Best<br />Freelancers on CreativeHub</h1>
          <p className="mt-4 text-ink-soft">Skip the search — filter by field, rate and availability.</p>
          <div className="mx-auto mt-8 flex h-14 max-w-2xl items-center gap-3 rounded-full border border-line bg-white px-5 shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
            <span className="hidden rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand sm:inline">I'm looking for</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. an illustrator for a children's book" className="flex-1 bg-transparent outline-none" aria-label="Search freelancers" />
            <Search size={20} className="text-brand" />
          </div>
        </div>
      </section>

      <div className="container-x">
        <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {HIRE_CATS.map((slug) => {
            const f = FIELDS.find((x) => x.slug === slug)
            return (
              <button key={slug} onClick={() => setField(field === slug ? 'all' : slug)} className={`group relative aspect-[16/9] overflow-hidden rounded-xl ${field === slug ? 'ring-4 ring-brand' : ''}`}>
                <Img src={`https://picsum.photos/seed/${f.seed}-hire/600/340`} seed={slug} className="h-full w-full object-cover transition-transform group-hover:scale-105" alt="" />
                <span className="absolute inset-0 bg-black/40" />
                <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-white">{f.name}</span>
              </button>
            )
          })}
        </div>

        <div className="mb-6 flex flex-wrap items-end gap-4">
          <label className="w-48"><span className="label">Creative field</span>
            <select className="input h-9" value={field} onChange={(e) => setField(e.target.value)}>
              <option value="all">All fields</option>
              {FIELDS.map((f) => <option key={f.slug} value={f.slug}>{f.name}</option>)}
            </select>
          </label>
          <label className="w-56"><span className="label">Max hourly rate: ${maxRate}</span>
            <input type="range" min={30} max={150} step={5} value={maxRate} onChange={(e) => setMaxRate(Number(e.target.value))} className="w-full accent-brand" />
          </label>
          <label className="flex h-9 items-center gap-2 text-sm font-medium"><input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} /> Available now</label>
          <label className="ml-auto w-48"><span className="label">Sort</span>
            <select className="input h-9" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="popular">Most appreciated</option>
              <option value="followers">Most followers</option>
              <option value="rate-asc">Rate: low to high</option>
              <option value="rate-desc">Rate: high to low</option>
            </select>
          </label>
        </div>
        <p className="mb-4 text-sm text-ink-soft">{list.length} creatives</p>
        {list.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((u) => (
              <div key={u.id} className="relative">
                <CreatorCard user={u} showHire onHire={gate(() => dispatch(openModal({ type: 'hire', props: { userId: u.id } })), 'Sign in to hire creators')} />
                <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2 py-0.5 text-xs font-bold shadow dark:bg-neutral-900">${u.hourlyRate}/hr</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={Users} title="No freelancers match" text="Try widening the rate or clearing the field filter." action={<button className="btn-outline" onClick={() => { setQ(''); setField('all'); setMaxRate(150); setAvailable(false) }}>Reset filters</button>} />
        )}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink p-8 text-white">
          <div className="flex items-center gap-3"><Sparkles /><div><h3 className="text-lg font-bold">Prefer a fixed price?</h3><p className="text-sm text-neutral-300">Browse packaged services with clear deliverables.</p></div></div>
          <Link to="/services" className="btn bg-white text-ink hover:bg-neutral-200">Browse services</Link>
        </div>
      </div>
    </div>
  )
}
