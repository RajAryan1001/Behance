import { Link } from 'react-router-dom'
import { CATEGORY_BADGE } from '../../data/resources'

// CreativeHub team mark (stands in for the reference's company logo) + verified badge
export const TeamMark = ({ size = 20 }) => (
  <span style={{ width: size, height: size, fontSize: size * 0.42 }} className="flex shrink-0 items-center justify-center rounded-[4px] bg-[#EB1000] font-sans font-extrabold text-white">Ch</span>
)
export const Verified = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#707070" strokeWidth="1.6" aria-label="Verified">
    <path d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z" />
    <path d="m8.5 12 2.4 2.4 4.6-4.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
export const ClockIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="#0057FF" strokeWidth="1.4" aria-hidden><circle cx="8" cy="8" r="6.8" /><path d="M8 4.2V8l2.6 1.6" strokeLinecap="round" /></svg>
)
export const Money = ({ value, large = false, className = 'text-brand' }) => (
  <span className={`inline-flex items-start font-sans font-semibold ${className} ${large ? 'text-[20px] leading-[26px]' : 'text-[15px] leading-[19.5px]'}`}>
    <span className={`pr-px ${large ? 'text-[9px] leading-[12px]' : 'text-[9px] leading-[11.7px]'}`}>US$</span>
    {value.toLocaleString('en-US')}
  </span>
)

// Brief card — measured: 387px wide, 1px #E8E8E8 border, 6px radius, 20px padding; 3-line clamped description.
export function BriefCard({ c, to, applied }) {
  const filled = c.status === 'filled'
  return (
    <article className="flex h-full flex-col rounded-md border border-line bg-white p-5 font-sans transition-shadow duration-100 hover:shadow-[0_2px_12px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex h-[25px] items-center rounded border border-line px-2.5 text-[12px] font-semibold text-black dark:border-neutral-700 dark:text-white">{CATEGORY_BADGE[c.category]}</span>
        <span className={`text-[12px] ${filled ? 'text-[#028901]' : applied ? 'text-brand' : 'text-[#EB1000]'}`}>{filled ? 'Filled' : applied ? 'Applied' : 'Open'}</span>
      </div>
      <Link to={to} className="mt-3 text-[16px] font-semibold leading-[20.8px] text-ink hover:underline dark:text-white">{c.title}</Link>
      <div className="mt-2"><Money value={c.budget} /></div>
      <div className="mt-3 flex items-center gap-2 text-[14px] leading-[18.2px] text-ink dark:text-neutral-200"><ClockIcon /> {c.timeframe}</div>
      <p className="mt-3 text-[14px] leading-[21px] text-ink dark:text-neutral-300" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        Overview: {c.overview}
      </p>
      <div className="mt-auto pt-4">
        <div className="flex items-center gap-2 text-[13px] text-ink dark:text-neutral-200"><TeamMark /> {c.team} <Verified /></div>
        <Link to={to} className="mt-4 flex h-7 w-full items-center justify-center rounded-full border border-line bg-white text-[14px] font-semibold text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white">
          View Job
        </Link>
      </div>
    </article>
  )
}
