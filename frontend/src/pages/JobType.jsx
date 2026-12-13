import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'

// Hire › Post Job: "Choose your job type" — measured from behance.net/hire/jobs at 1280px:
// #F5F8FF→white gradient page, 44px/700 wide heading, 20px subline, two 460×250 cards
// (6px radius, #E0EAFF border, 20px gap) with 56px blue line icons, 20px/600 titles and 14px copy.
const BriefcaseIcon = () => (
  <svg width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="#0057FF" strokeWidth="2.2" strokeLinejoin="round" aria-hidden>
    <rect x="7" y="16" width="42" height="31" rx="3" />
    <path d="M21 16v-4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M7 25h42M17 32h22M17 39h22" strokeLinecap="round" />
  </svg>
)
const ClipboardClockIcon = () => (
  <svg width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="#0057FF" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
    <path d="M33 49H12a3 3 0 0 1-3-3V14a3 3 0 0 1 3-3h4M36 11h4a3 3 0 0 1 3 3v9" />
    <path d="M18 7h16v8H18zM22 7a4 4 0 0 1 8 0" />
    <path d="M15 25h4M23 25h6M15 33h4M23 33h3M15 41h4" />
    <circle cx="41" cy="39" r="10" />
    <path d="M41 33v6h5" />
  </svg>
)

const TYPES = [
  { to: '/jobs/new?type=full-time', Icon: BriefcaseIcon, title: 'Full-Time or Contract Job', text: 'Hire for a full-time or contract role at your company' },
  { to: '/jobs/new?type=freelance', Icon: ClipboardClockIcon, title: 'Freelance Job', text: 'Find the perfect freelancer for one-off projects' },
]

export default function JobType() {
  const navigate = useNavigate()
  return (
    <div className="min-h-[calc(100vh-55px-33px)] bg-[linear-gradient(rgba(245,248,255,0.7)_0%,#fff_100%)] pb-10 font-wide dark:bg-none dark:bg-neutral-950">
      <div className="px-6 pt-5">
        <button onClick={() => navigate('/dashboard?tab=hiring')} className="inline-flex h-8 items-center gap-4 font-sans text-[14px] font-semibold text-ink dark:text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white dark:border-neutral-700 dark:bg-neutral-900"><ChevronLeft size={16} /></span>
          Return to Dashboard
        </button>
      </div>
      <div className="px-4 text-center">
        <h1 className="mt-12 text-[32px] sm:mt-[140px] font-bold leading-tight tracking-[-1.2px] sm:text-[44px] sm:leading-[57px]">Choose your job type</h1>
        <p className="mt-[10px] text-[17px] leading-[26px] tracking-[-0.36px] sm:text-[20px]">Select the option that best matches what you’re hiring for.</p>
      </div>
      <div className="mx-auto mt-14 grid max-w-[972px] gap-5 px-4 sm:mt-[66px] md:grid-cols-2">
        {TYPES.map(({ to, Icon, title, text }) => (
          <Link key={to} to={to} className="group flex min-h-[250px] flex-col items-center justify-center rounded-[6px] border border-[#E0EAFF] bg-white p-5 text-center transition-shadow hover:shadow-[0_4px_20px_rgba(0,87,255,0.12)] focus-visible:outline-2 focus-visible:outline-brand dark:border-neutral-800 dark:bg-neutral-900">
            <Icon />
            <span className="mt-[28px] inline-flex items-center gap-3 text-[20px] font-semibold leading-6 tracking-[-0.6px] text-ink dark:text-white">
              {title} <ChevronRight size={16} strokeWidth={2.5} className="text-brand transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="mt-3 text-[14px] leading-5 tracking-[-0.28px] text-ink dark:text-neutral-300">{text}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
