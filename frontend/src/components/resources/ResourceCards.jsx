import { Link } from 'react-router-dom'
import Img from '../common/Img'

export const ArticleCard = ({ a }) => (
  <Link to={`/resources/articles/${a.slug}`} className="group block font-clean">
    <Img src={a.image} seed={a.slug} alt="" className="aspect-[350/197] w-full rounded-lg object-cover transition-opacity group-hover:opacity-90" />
    <p className="mt-2 text-[20px] font-bold leading-[26px] text-ink group-hover:underline dark:text-white">{a.title}</p>
    <p className="mt-2 text-[16px] leading-[20.8px] text-ink dark:text-neutral-300">{a.excerpt}</p>
  </Link>
)

export const CourseCard = ({ c, done }) => (
  <Link to={`/resources/courses/${c.slug}`} className="group block font-clean">
    <div className="relative">
      <Img src={c.image} seed={c.slug} alt="" className="aspect-[350/197] w-full rounded-lg bg-canvas object-cover transition-opacity group-hover:opacity-90" />
      {done && <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[12px] font-semibold text-white">✓ Watched</span>}
    </div>
    <p className="mt-2 text-[20px] font-bold leading-[26px] text-ink group-hover:underline dark:text-white">{c.title}</p>
    <p className="mt-2 text-[16px] leading-[20.8px] text-ink dark:text-neutral-300">{c.parts} part{c.parts > 1 ? 's' : ''} • {c.minutes} minutes</p>
  </Link>
)

export function SectionHead({ title, sub, link = '/resources/guides', linkLabel = 'Go to Career Guides' }) {
  return (
    <div className="font-clean">
      <h2 className="text-[30px] font-extrabold leading-[1.3] tracking-[-1.08px] text-ink sm:text-[36px] dark:text-white">{title}</h2>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[18px] text-[#707070] dark:text-neutral-400">{sub}</p>
        {link && <Link to={link} className="text-[18px] tracking-[-0.54px] text-[#707070] hover:text-ink hover:underline dark:text-neutral-400 dark:hover:text-white">{linkLabel}</Link>}
      </div>
    </div>
  )
}
