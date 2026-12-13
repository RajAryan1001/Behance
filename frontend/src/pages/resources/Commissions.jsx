import { useMemo } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'
import { BurstArt } from '../../components/resources/Art'
import { BriefCard } from '../../components/resources/CommissionBits'
import CommissionModal from '../../components/resources/CommissionModal'
import { COMMISSION_CATEGORIES } from '../../data/resources'
import { selectCommissionById, selectCommissions } from '../../features/catalog/catalogSlice'

const STEPS = ['Present your best work on CreativeHub', 'Apply for a commission', 'Work directly with CreativeHub']

// Measured from behance.net/resources/commissions at 1280px: 32px margins; hero text 505px (16px red eyebrow,
// 60px/800 title, 20px/500 grey copy, 3 numbered steps 24px/700 with 32px pink circles) + 600px art;
// centered category pills (14px/700, 8px 20px 10px, 20px radius); 36px/800 section titles;
// 3-column grid of 387px brief cards with 20px gaps.
export default function Commissions() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const apps = useAppSelector((s) => s.resources?.commissionApplications || [])
  const commissions = useAppSelector(selectCommissions)
  const current = useAppSelector((s) => (id ? selectCommissionById(s, id) : null))
  const category = params.get('category') || 'all'
  const qs = category === 'all' ? '' : `?category=${category}`

  const inCat = useMemo(() => commissions.filter((c) => category === 'all' || c.category === category), [commissions, category])
  const open = inCat.filter((c) => c.status === 'open')
  const past = inCat.filter((c) => c.status === 'filled')
  const cardTo = (c) => `/resources/commissions/${c.id}${qs}`

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-20 font-clean sm:px-8">
      {/* Hero */}
      <section className="grid items-start gap-10 lg:grid-cols-[minmax(0,505px)_minmax(0,600px)] lg:justify-between">
        <div className="pt-12 lg:pt-[109px]">
          <p className="text-[16px] font-bold leading-[20.8px] text-[#EB1000]">CreativeHub Commissioned Projects</p>
          <h1 className="mt-2.5 text-[44px] font-extrabold leading-none tracking-[-1.8px] text-ink sm:text-[60px] dark:text-white">Kickstart your career with CreativeHub as your first client</h1>
          <p className="mt-8 text-[20px] font-medium leading-[26px] tracking-[-0.6px] text-[#707070] dark:text-neutral-400">
            Get experience working on a real project with CreativeHub. Receive guidance and mentorship to help you succeed and take your next steps.
          </p>
          <ol className="mt-8 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FEF5F5] text-[16px] font-extrabold leading-[20.8px] tracking-[-0.48px] text-[#EB1000] dark:bg-red-500/10">{i + 1}</span>
                <span className="text-[22px] font-bold leading-[31.2px] tracking-[-0.72px] text-ink sm:text-[24px] dark:text-white">{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <figure className="lg:pt-8">
          <BurstArt className="mx-auto aspect-square w-full max-w-[600px]" />
          <figcaption className="mt-3 text-center text-[12px] leading-[15.6px] text-[#707070]">
            Art by <Link to="/fields/illustration" className="underline hover:text-ink">CreativeHub Studio</Link>
          </figcaption>
        </figure>
      </section>

      {/* Category pills */}
      <nav className="mt-9 flex justify-start gap-1 overflow-x-auto scrollbar-none sm:justify-center" aria-label="Commission categories">
        {COMMISSION_CATEGORIES.map(([key, label]) => (
          <Link
            key={key}
            to={key === 'all' ? '/resources/commissions' : `/resources/commissions?category=${key}`}
            replace
            aria-current={category === key ? 'page' : undefined}
            className={`shrink-0 rounded-[20px] px-5 pb-2.5 pt-2 text-[14px] font-bold text-ink hover:bg-neutral-100 dark:text-white dark:hover:bg-neutral-800 ${category === key ? 'bg-neutral-100 dark:bg-neutral-800' : ''}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {/* New */}
      <section className="mt-11">
        <h2 className="text-[30px] font-extrabold leading-9 tracking-[-1.08px] text-ink sm:text-[36px] dark:text-white">New Commissioned Projects</h2>
        {open.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {open.map((c) => <BriefCard key={c.id} c={c} to={cardTo(c)} applied={apps.some((a) => a.id === c.id)} />)}
          </div>
        ) : (
          <div className="mt-6 flex min-h-[239px] items-center justify-center">
            <p className="max-w-[428px] text-center font-sans text-[20px] leading-6 text-ink dark:text-neutral-200">Please check back soon, we'll be adding new commissioned projects shortly.</p>
          </div>
        )}
      </section>

      {/* Past */}
      <section className="mt-10">
        <h2 className="text-[30px] font-extrabold leading-9 tracking-[-1.08px] text-ink sm:text-[36px] dark:text-white">Past Commissioned Projects</h2>
        {past.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((c) => <BriefCard key={c.id} c={c} to={cardTo(c)} />)}
          </div>
        ) : (
          <p className="mt-6 font-sans text-[16px] text-[#707070]">No past commissions in this category yet.</p>
        )}
      </section>

      {current && <CommissionModal c={current} onClose={() => navigate(`/resources/commissions${qs}`)} />}
      {id && !current && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4">
          <div className="rounded-lg bg-white p-8 text-center font-sans dark:bg-neutral-900">
            <p className="text-[18px] font-semibold">This commission is no longer available.</p>
            <Link to="/resources/commissions" className="btn-primary mt-4">Back to commissions</Link>
          </div>
        </div>
      )}
    </div>
  )
}
