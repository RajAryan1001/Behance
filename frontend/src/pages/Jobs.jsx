import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { ArrowLeft, Check, PlusCircle, SearchX, X } from 'lucide-react'
import EmptyState from '../components/common/EmptyState'
import Dropdown from '../components/common/Dropdown'
import SusiPanel from '../components/auth/SusiPanel'
import { JobLogo, TypeBadge, Budget, FreelanceIcon, FullTimeIcon } from '../components/jobs/JobBits'
import JobPane from '../components/jobs/JobPane'
import JobFilterPanel from '../components/jobs/JobFilterPanel'
import { selectAllJobs } from '../features/hiring/hiringSlice'
import { selectCurrentUser } from '../features/auth/authSlice'
import { ProBadge } from '../components/project/ProjectCard'

const SORTS = [
  ['best', 'Best Match'],
  ['recent', 'Most Recent'],
  ['budget', 'Highest Budget'],
]
const csv = (v) => (v ? v.split(',').filter(Boolean) : [])

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><circle cx="8.5" cy="8.5" r="6.5" /><path d="m13.5 13.5 5 5" strokeLinecap="round" /></svg>
)
const FilterIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
    <path d="M2 5h9M15 5h3M2 10h3M9 10h9M2 15h7M13 15h5" strokeLinecap="round" /><circle cx="13" cy="5" r="2" /><circle cx="7" cy="10" r="2" /><circle cx="11" cy="15" r="2" />
  </svg>
)
const SortIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M2 5h16M4 10h12M7 15h6" strokeLinecap="round" /></svg>
)

function JobRow({ job, selected, onOpen }) {
  const freelance = job.type === 'Freelance'
  const where = job.extraLocations ? `${job.location.split(',').pop().trim()} + ${job.extraLocations} others` : job.location
  return (
    <li
      data-job={job.id}
      className={`relative cursor-pointer border-b border-[#E0EAFF] last:border-b-0 dark:border-neutral-800 ${selected ? 'bg-brand-soft dark:bg-blue-500/10' : 'bg-white hover:bg-[#FBFCFF] dark:bg-neutral-900 dark:hover:bg-neutral-800/60'}`}
      onClick={() => onOpen(job)}
    >
      {selected && <span className="absolute inset-y-0 left-0 w-[3px] bg-brand" aria-hidden />}
      <div className="flex items-center gap-4 p-6">
        <JobLogo job={job} />
        <div className="min-w-0 flex-1 self-start">
          <h3 className="max-w-[284px] text-[15px] font-bold leading-5 text-black dark:text-white">{job.title}</h3>
          {!freelance && (
            <div className="mt-2 flex items-center gap-2 text-[14px] text-ink dark:text-neutral-200">
              {job.company}
              {job.companyPro && <span className="inline-flex h-[18px] items-center rounded-[6px] bg-ink px-[6px] text-[9px] font-bold text-white dark:bg-white dark:text-ink">PRO</span>}
              {job.companyVerified && (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#707070" strokeWidth="1.6" aria-label="Verified company"><path d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z" /><path d="m8.5 12 2.4 2.4 4.6-4.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              )}
            </div>
          )}
          <div className={`${freelance ? 'mt-2' : 'mt-1.5'} text-[14px] leading-[19px] text-[#707070] dark:text-neutral-400`}>
            {freelance ? job.location : <>{where} <span className="mx-1">•</span> {job.workplace}</>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <TypeBadge type={job.type} />
            {freelance && <Budget job={job} />}
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onOpen(job) }}
          className="inline-flex h-8 shrink-0 items-center rounded-full border border-line bg-white px-5 text-[14px] font-semibold text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
        >
          View
        </button>
      </div>
    </li>
  )
}

export default function Jobs() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const me = useAppSelector(selectCurrentUser)
  const all = useAppSelector(selectAllJobs)
  const [searchOpen, setSearchOpen] = useState(!!params.get('q'))
  const [filterOpen, setFilterOpen] = useState(false)
  const listRef = useRef(null)

  const type = params.get('type') || 'all' // all | freelance | full-time
  const q = params.get('q') || ''
  const sort = params.get('sort') || 'best'
  const workplaces = csv(params.get('workplace'))
  const fields = csv(params.get('field'))

  const setParam = (k, v) => {
    const next = new URLSearchParams(params)
    if (!v || v === 'all' || (k === 'sort' && v === 'best')) next.delete(k)
    else next.set(k, v)
    setParams(next, { replace: true })
  }
  const qs = params.toString() ? `?${params}` : ''

  const list = useMemo(() => {
    const n = q.toLowerCase().trim()
    const out = all.filter(
      (j) =>
        (type === 'all' || (type === 'freelance' ? j.type === 'Freelance' : j.type !== 'Freelance')) &&
        (!workplaces.length || workplaces.includes(j.workplace)) &&
        (!fields.length || fields.includes(j.field)) &&
        (!n || `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(n)),
    )
    if (sort === 'recent') out.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt))
    if (sort === 'budget') out.sort((a, b) => (b.budgetMax || 0) - (a.budgetMax || 0))
    return out
  }, [all, type, q, sort, workplaces.join(), fields.join()]) // eslint-disable-line react-hooks/exhaustive-deps

  const routeJob = id ? all.find((j) => j.id === id) : null
  // Signed-in visitors always see a job on the right (first in the list) — signed-out see the sign-up box.
  const current = routeJob || (me ? list[0] : null)

  const open = (job) => navigate(`/jobs/${job.id}${qs}`, { replace: !!id })

  useEffect(() => {
    if (!routeJob || !listRef.current) return
    listRef.current.querySelector(`[data-job="${routeJob.id}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [routeJob])

  const pill = (active) =>
    `inline-flex h-8 shrink-0 items-center gap-2 rounded-[24px] border px-5 text-[14px] font-semibold leading-none ${
      active ? 'border-transparent bg-ink text-white dark:bg-white dark:text-ink' : 'border-line text-ink hover:border-neutral-400 dark:border-neutral-700 dark:text-white'
    }`
  const typeLink = (t) => {
    const next = new URLSearchParams(params)
    if (t === 'all') next.delete('type')
    else next.set('type', t)
    const s = next.toString()
    return `/jobs${s ? `?${s}` : ''}`
  }
  const activeFilters = workplaces.length + fields.length

  return (
    <div className="flex h-[calc(100vh-55px-33px)] flex-col">
      {/* Top actions */}
      <div className="flex h-16 shrink-0 items-center gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 gap-3 overflow-x-auto scrollbar-none">
          <Link to={typeLink('all')} className={pill(type === 'all')}>All Jobs</Link>
          <Link to={typeLink('freelance')} className={pill(type === 'freelance')}>
            <FreelanceIcon /> Freelance <ProBadge />
          </Link>
          <Link to={typeLink('full-time')} className={pill(type === 'full-time')}>
            <FullTimeIcon /> Full-Time
          </Link>
        </div>
        <Link to="/hire/jobs" className="ml-auto inline-flex h-8 shrink-0 items-center gap-2 rounded-full bg-brand px-5 text-[14px] font-semibold text-white hover:bg-brand-dark">
          <PlusCircle size={20} strokeWidth={1.6} /> <span className="hidden sm:inline">New Job</span>
        </Link>
      </div>
      <div className="mx-4 h-px shrink-0 bg-line sm:mx-6 dark:bg-neutral-800" />

      {/* Double pane */}
      <div className="flex min-h-0 flex-1 sm:px-6">
        {/* Left: list */}
        <section ref={listRef} className={`min-h-0 w-full shrink-0 overflow-y-auto px-4 pt-4 sm:pl-0 sm:pr-4 lg:w-[526px] lg:pl-0 ${id ? 'hidden lg:block' : ''}`} aria-label="Job listings">
          <div className="mb-4 flex h-5 items-center gap-3">
            <span className="shrink-0 text-[14px] font-semibold text-ink dark:text-white">{list.length.toLocaleString()} jobs</span>
            {searchOpen ? (
              <div className="ml-auto flex h-8 w-[221px] items-center rounded-full bg-white pl-3 pr-1 ring-1 ring-line focus-within:ring-brand dark:bg-neutral-900 dark:ring-neutral-700">
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setParam('q', e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && (setParam('q', ''), setSearchOpen(false))}
                  placeholder="Search jobs..."
                  aria-label="Search jobs"
                  className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-[#707070]"
                />
                <button onClick={() => { setParam('q', ''); setSearchOpen(false) }} className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800" aria-label="Close search"><X size={14} /></button>
              </div>
            ) : (
              <button onClick={() => setSearchOpen(true)} className="ml-auto text-ink hover:opacity-70 dark:text-white" aria-label="Search jobs"><SearchIcon /></button>
            )}
            <button onClick={() => setFilterOpen(true)} className="relative text-ink hover:opacity-70 dark:text-white" aria-label="Filter jobs">
              <FilterIcon />
              {activeFilters > 0 && <span className="absolute -right-2 -top-2 h-4 min-w-4 rounded-full bg-brand px-1 text-[10px] font-bold leading-4 text-white">{activeFilters}</span>}
            </button>
            <Dropdown align="right" menuClassName="w-48" trigger={({ toggle, open: o }) => (
              <button onClick={toggle} aria-expanded={o} className="text-ink hover:opacity-70 dark:text-white" aria-label={`Sort jobs: ${SORTS.find((s) => s[0] === sort)[1]}`}><SortIcon /></button>
            )}>
              <div className="px-4 pb-1 pt-1 text-[11px] font-bold uppercase tracking-wide text-ink-mute">Sort by</div>
              {SORTS.map(([v, l]) => (
                <button key={v} data-close className="menu-item" onClick={() => setParam('sort', v)}>{l} {sort === v && <Check size={14} className="ml-auto text-brand" />}</button>
              ))}
            </Dropdown>
          </div>

          {list.length === 0 ? (
            <EmptyState icon={SearchX} title="No jobs match" text="Try another search or clear your filters." action={<button className="btn-outline" onClick={() => setParams({}, { replace: true })}>Clear all</button>} />
          ) : (
            <nav className="mb-6 overflow-hidden rounded-xl border border-[#E0EAFF] bg-brand-soft shadow-[0_4px_20px_rgba(0,87,255,0.1)] dark:border-neutral-800 dark:bg-neutral-900">
              <ul>
                {list.map((j) => (
                  <JobRow key={j.id} job={j} selected={current?.id === j.id} onOpen={open} />
                ))}
              </ul>
            </nav>
          )}
        </section>

        {/* Right: detail or sign-up */}
        <section className={`min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-4 sm:px-0 lg:pl-8 ${id ? '' : 'hidden lg:block'}`} aria-label="Job details">
          {id && (
            <Link to={`/jobs${qs}`} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink lg:hidden"><ArrowLeft size={16} /> All jobs</Link>
          )}
          {id && !routeJob ? (
            <EmptyState icon={SearchX} title="This job is no longer available" action={<Link to="/jobs" className="btn-primary">Browse jobs</Link>} />
          ) : current ? (
            <JobPane job={current} similar={all.filter((j) => j.id !== current.id && j.field === current.field).slice(0, 3)} onOpen={open} />
          ) : (
            <div className="pt-16">
              <SusiPanel className="max-w-[432px]" title="Find your next creative job" subtitle="New freelance and full-time jobs posted every day" emailLabel="Email address or phone number" />
            </div>
          )}
        </section>
      </div>

      {filterOpen && (
        <JobFilterPanel
          initial={{ type, workplaces, fields }}
          onClose={() => setFilterOpen(false)}
          onApply={({ type: t, workplaces: w, fields: f }) => {
            const next = new URLSearchParams(params)
            t === 'all' ? next.delete('type') : next.set('type', t)
            w.length ? next.set('workplace', w.join(',')) : next.delete('workplace')
            f.length ? next.set('field', f.join(',')) : next.delete('field')
            setParams(next, { replace: true })
            setFilterOpen(false)
          }}
        />
      )}
    </div>
  )
}
