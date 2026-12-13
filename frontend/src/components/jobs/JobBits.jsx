import { ClipboardList } from 'lucide-react'
import Img from '../common/Img'

// Freelance = document with a magnifier, Full-Time = briefcase (20px line icons like the reference)
export const FreelanceIcon = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden>
    <path d="M14 8V4.5A1.5 1.5 0 0 0 12.5 3h-1M5.5 3h-1A1.5 1.5 0 0 0 3 4.5v12A1.5 1.5 0 0 0 4.5 18H8" strokeLinecap="round" />
    <rect x="6" y="1.5" width="5" height="3" rx="1" />
    <path d="M6 8h5M6 11h2.5" strokeLinecap="round" />
    <circle cx="13.5" cy="14" r="3.2" /><path d="m15.8 16.3 2.2 2.2" strokeLinecap="round" />
  </svg>
)
export const FullTimeIcon = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden>
    <rect x="1.5" y="5.5" width="17" height="12" rx="2" />
    <path d="M7 5.5V3.8A1.3 1.3 0 0 1 8.3 2.5h3.4A1.3 1.3 0 0 1 13 3.8v1.7M7 5.5v12M13 5.5v12" />
  </svg>
)

// Company mark: letter avatar, generic brief icon, or an image — 32px circles.
export function JobLogo({ job, size = 32 }) {
  const box = { width: size, height: size }
  if (job.logoStyle === 'letter')
    return (
      <span style={{ ...box, background: job.letterColor || '#7C8B97', fontSize: size * 0.5 }} className="flex shrink-0 items-center justify-center self-start rounded-full font-normal text-white">
        {job.company?.[0]?.toUpperCase() || 'J'}
      </span>
    )
  if (job.logoStyle === 'icon' || !job.logo)
    return (
      <span style={box} className="flex shrink-0 items-center justify-center self-start rounded-full bg-[#EEF3FF] text-brand dark:bg-blue-500/15">
        <ClipboardList size={size * 0.55} strokeWidth={1.6} />
      </span>
    )
  return <Img src={job.logo} seed={job.company} alt="" style={box} className="shrink-0 self-start rounded-full object-cover" />
}

export function TypeBadge({ type }) {
  const freelance = type === 'Freelance'
  return (
    <span
      className={`inline-flex h-8 items-center gap-1 rounded-lg px-1.5 text-[13px] font-semibold leading-none shadow-[0_1px_4px_rgba(255,255,255,0.05)] ${
        freelance ? 'bg-[rgba(177,37,192,0.1)] text-[#B125C0]' : 'bg-[rgba(13,128,145,0.1)] text-[#0D7C8C]'
      }`}
    >
      {freelance ? <FreelanceIcon size={18} /> : <FullTimeIcon size={18} />} {freelance ? 'Freelance' : 'Full-Time'}
    </span>
  )
}

export function Budget({ job, large = false }) {
  if (job.budgetMin != null && job.budgetMax != null)
    return (
      <span className={`inline-flex items-start font-semibold text-brand ${large ? 'text-[20px] leading-6' : 'text-[15px] leading-[19.5px]'}`}>
        <span className={`pr-1 ${large ? 'text-[11px] leading-[14px]' : 'text-[9px] leading-[11.7px]'}`}>US$</span>
        {job.budgetMin.toLocaleString('en-US')}-{job.budgetMax.toLocaleString('en-US')}
      </span>
    )
  if (job.salary || job.budget) return <span className={`font-semibold text-brand ${large ? 'text-[20px]' : 'text-[15px]'}`}>{job.salary || job.budget}</span>
  return null
}
