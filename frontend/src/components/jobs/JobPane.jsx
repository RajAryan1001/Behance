import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { Bookmark, CheckCircle2, Clock, Gavel, MapPin, Share2, Users, MoreHorizontal, Flag, Link2 } from 'lucide-react'
import Dropdown from '../common/Dropdown'
import { JobLogo, TypeBadge, Budget } from './JobBits'
import { fieldBySlug } from '../../data/fields'
import { selectBidsForJob, selectMyBidForJob, toggleSaveJob, withdrawApplication, withdrawJobBid } from '../../features/hiring/hiringSlice'
import { formatUSD } from '../../features/marketplace/fees'
import { openModal, pushToast } from '../../features/ui/uiSlice'
import { timeAgo } from '../../utils/format'
import useAuthGate from '../../hooks/useAuthGate'

// Right-hand job detail card (also the full page on mobile).
export default function JobPane({ job, similar = [], onOpen }) {
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const saved = useAppSelector((s) => s.hiring.savedJobs.includes(job.id))
  const application = useAppSelector((s) => s.hiring.applications.find((a) => a.jobId === job.id))
  const field = fieldBySlug(job.field)
  const freelance = job.type === 'Freelance'
  const myBid = useAppSelector((s) => selectMyBidForJob(s, job.id))
  const bids = useAppSelector((s) => selectBidsForJob(s, job.id))
  const BID_STATUS = { pending: ['Bid sent', 'bg-brand-soft text-brand'], accepted: ['Hired 🎉', 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'] }

  const share = () => dispatch(openModal({ type: 'share', props: { url: `/jobs/${job.id}`, title: job.title } }))
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${window.location.origin}/jobs/${job.id}`) } catch { /* ignore */ }
    dispatch(pushToast({ message: 'Job link copied' }))
  }

  return (
    <article className="mx-auto max-w-[760px]">
      <div className="rounded-xl border border-[#E0EAFF] bg-white p-6 shadow-[0_4px_20px_rgba(0,87,255,0.1)] sm:p-8 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-start gap-4">
          <JobLogo job={job} size={56} />
          <div className="min-w-0 flex-1">
            <h1 className="text-[24px] font-bold leading-[30px] text-black dark:text-white">{job.title}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[14px] text-ink dark:text-neutral-200">
              {freelance ? 'Freelance client' : job.company}
              {!freelance && job.companyPro && <span className="inline-flex h-[18px] items-center rounded-[6px] bg-ink px-[6px] text-[9px] font-bold text-white dark:bg-white dark:text-ink">PRO</span>}
            </div>
          </div>
          <Dropdown align="right" trigger={({ toggle }) => (
            <button onClick={toggle} className="icon-btn -mr-2 -mt-1" aria-label="More options"><MoreHorizontal size={20} /></button>
          )}>
            <button data-close className="menu-item" onClick={copy}><Link2 size={15} /> Copy link</button>
            <button data-close className="menu-item" onClick={() => dispatch(pushToast({ message: 'Thanks — this listing was reported (demo)' }))}><Flag size={15} /> Report job</button>
          </Dropdown>
        </div>

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-[#707070] dark:text-neutral-400">
          <span className="flex items-center gap-1.5"><MapPin size={15} /> {job.location}{job.extraLocations ? ` + ${job.extraLocations} others` : ''} • {job.workplace}</span>
          <span className="flex items-center gap-1.5"><Clock size={15} /> Posted {timeAgo(job.postedAt)}</span>
          <span className="flex items-center gap-1.5"><Users size={15} /> {job.applicants + (application ? 1 : 0)} applicants</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <TypeBadge type={job.type} />
          <Budget job={job} large />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {job.postedByMe ? (
            <Link to="/dashboard?tab=bids" className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-7 text-[16px] font-semibold text-white hover:bg-brand-dark">
              <Gavel size={17} /> {job.hiredBidId ? 'Hired — view details' : `Review bids (${bids.length})`}
            </Link>
          ) : freelance && myBid ? (
            <>
              <span className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-[14px] font-semibold ${BID_STATUS[myBid.status]?.[1] || ''}`}><Gavel size={16} /> {BID_STATUS[myBid.status]?.[0]} · {formatUSD(myBid.amount)}</span>
              {myBid.status === 'pending' && (
                <>
                  <button className="inline-flex h-10 items-center rounded-full px-4 text-[14px] font-semibold text-ink hover:bg-neutral-100 dark:text-white dark:hover:bg-neutral-800" onClick={() => dispatch(openModal({ type: 'bid', props: { jobId: job.id } }))}>Edit bid</button>
                  <button className="inline-flex h-10 items-center rounded-full px-4 text-[14px] font-semibold text-ink-soft hover:bg-neutral-100 dark:hover:bg-neutral-800" onClick={() => { dispatch(withdrawJobBid(job.id)); dispatch(pushToast({ message: 'Bid withdrawn' })) }}>Withdraw</button>
                </>
              )}
            </>
          ) : application ? (
            <>
              <span className="inline-flex h-10 items-center gap-2 rounded-full bg-emerald-50 px-5 text-[14px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"><CheckCircle2 size={17} /> Applied {timeAgo(application.at)}</span>
              <button className="inline-flex h-10 items-center rounded-full px-4 text-[14px] font-semibold text-ink-soft hover:bg-neutral-100 dark:hover:bg-neutral-800" onClick={() => { dispatch(withdrawApplication(job.id)); dispatch(pushToast({ message: 'Application withdrawn' })) }}>Withdraw</button>
            </>
          ) : (
            <button className="inline-flex h-10 items-center rounded-full bg-brand px-7 text-[16px] font-semibold text-white hover:bg-brand-dark" onClick={gate(() => dispatch(openModal({ type: freelance ? 'bid' : 'apply', props: { jobId: job.id } })), freelance ? 'Sign in to bid on jobs' : 'Sign in to apply for jobs')}>
              {freelance ? 'Send Proposal' : 'Apply Now'}
            </button>
          )}
          <button
            className={`inline-flex h-10 items-center gap-2 rounded-full border px-5 text-[14px] font-semibold ${saved ? 'border-brand bg-brand-soft text-brand' : 'border-line text-ink hover:border-neutral-400 dark:border-neutral-700 dark:text-white'}`}
            onClick={gate(() => { dispatch(toggleSaveJob(job.id)); dispatch(pushToast({ message: saved ? 'Removed from saved jobs' : 'Job saved' })) }, 'Sign in to save jobs')}
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
          </button>
          <button className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line hover:border-neutral-400 dark:border-neutral-700" onClick={share} aria-label="Share job"><Share2 size={16} /></button>
        </div>

        <div className="my-7 h-px bg-line dark:bg-neutral-800" />

        <h2 className="text-[16px] font-bold">{freelance ? 'Project description' : 'About the role'}</h2>
        <p className="mt-2 text-[15px] leading-6 text-ink dark:text-neutral-300">{job.description}</p>
        <h2 className="mt-6 text-[16px] font-bold">Responsibilities</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-6 text-ink dark:text-neutral-300">{job.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
        <h2 className="mt-6 text-[16px] font-bold">Requirements</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-6 text-ink dark:text-neutral-300">{job.requirements.map((r) => <li key={r}>{r}</li>)}</ul>

        <div className="mt-7 grid gap-4 rounded-xl bg-canvas p-5 text-[14px] sm:grid-cols-3 dark:bg-neutral-800">
          <div><div className="text-[12px] text-[#707070]">Creative field</div>{field ? <Link to={`/fields/${field.slug}`} className="font-semibold hover:underline">{field.name}</Link> : '—'}</div>
          <div><div className="text-[12px] text-[#707070]">Job type</div><div className="font-semibold">{job.type}</div></div>
          <div><div className="text-[12px] text-[#707070]">{freelance ? 'Budget' : 'Salary'}</div><div className="font-semibold">{freelance && job.budgetMin != null ? `US$ ${job.budgetMin.toLocaleString()}–${job.budgetMax.toLocaleString()}` : job.salary || job.budget}</div></div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-6">
          <h3 className="mb-3 text-[15px] font-bold">Similar jobs</h3>
          <div className="space-y-3">
            {similar.map((j) => (
              <button key={j.id} onClick={() => onOpen(j)} className="flex w-full items-center gap-3 rounded-xl border border-[#E0EAFF] bg-white p-4 text-left hover:shadow-[0_4px_20px_rgba(0,87,255,0.1)] dark:border-neutral-800 dark:bg-neutral-900">
                <JobLogo job={j} />
                <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-bold">{j.title}</div><div className="text-[13px] text-[#707070]">{j.type === 'Freelance' ? j.location : j.company} · {j.type}</div></div>
                <Budget job={j} />
              </button>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
