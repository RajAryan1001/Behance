import { Link } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'
import { ChevronRight } from 'lucide-react'
import { StudioArt, LaunchArt } from '../../components/resources/Art'
import { ArticleCard, CourseCard, SectionHead } from '../../components/resources/ResourceCards'
import { selectArticles, selectCourses } from '../../features/catalog/catalogSlice'

// Red line icons (48px), drawn for CreativeHub
const GuideIcon = () => (
  <svg width="48" height="49" viewBox="0 0 48 49" fill="none" stroke="#EB1000" strokeWidth="3" strokeLinejoin="round" aria-hidden>
    <path d="M24 12c-6-4-14-5-21-4v32c7-1 15 0 21 4 6-4 14-5 21-4V8c-7-1-15 0-21 4z" />
    <path d="M24 12v32" />
    <path d="M33 5v14l4-3 4 3V5" />
  </svg>
)
const BriefIcon = () => (
  <svg width="48" height="49" viewBox="0 0 48 49" fill="none" stroke="#EB1000" strokeWidth="3" strokeLinejoin="round" aria-hidden>
    <rect x="4" y="9" width="24" height="30" rx="2" transform="rotate(-8 16 24)" />
    <path d="M10 17h12M10 23h8" />
    <rect x="20" y="24" width="25" height="19" rx="2" />
    <path d="M28 24v-4h9v4M20 32h25" />
  </svg>
)
const CapIcon = () => (
  <svg width="48" height="49" viewBox="0 0 48 49" fill="none" stroke="#EB1000" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
    <path d="M2 18l22-9 22 9-22 9z" />
    <path d="M12 22v10c6 5 18 5 24 0V22" />
    <path d="M6 20v16" /><rect x="3" y="36" width="6" height="8" rx="1" />
  </svg>
)

const ITEMS = [
  { to: '/resources/guides', icon: GuideIcon, title: 'Free Career Guides', text: 'Take courses, find local or virtual events, and read practical tips to start your career journey and level up.' },
  { to: '/resources/commissions', icon: BriefIcon, title: 'Work with CreativeHub', text: 'Apply for a commissioned project and get real freelance experience working with the CreativeHub team.' },
  { to: '/resources/apprenticeship', icon: CapIcon, title: 'CreativeHub Creative Apprenticeship', text: 'Land a creative apprenticeship and gain real-world experience in a top creative workplace.' },
]

export default function ResourcesOverview() {
  const done = useAppSelector((s) => s.resources?.completedCourses || [])
  const articles = useAppSelector(selectArticles)
  const courses = useAppSelector(selectCourses)
  return (
    <div className="mx-auto max-w-[1089px] px-6 font-clean xl:px-0">
      {/* Hero */}
      <section className="grid gap-12 pt-12 lg:grid-cols-[505px_505px] lg:justify-between lg:gap-0 lg:pt-0">
        <figure className="order-2 lg:order-1 lg:pt-[100px]">
          <StudioArt className="mx-auto aspect-square w-full max-w-[505px]" />
          <figcaption className="mt-[15px] text-center font-sans text-[12px] text-[#707070]">
            Art by <Link to="/fields/illustration" className="underline hover:text-ink">CreativeHub Studio</Link>
          </figcaption>
        </figure>
        <div className="order-1 lg:order-2 lg:pt-[88px]">
          <h1 className="text-[44px] font-extrabold leading-[1] tracking-[-1.8px] text-ink sm:text-[60px] dark:text-white">Resources to grow your creative career</h1>
          <p className="mt-8 text-[20px] leading-[26px] tracking-[-0.6px] text-[#707070] dark:text-neutral-400">
            Find everything you need to get started, stand out, level up, and land your dream job — all in one place.
          </p>
          <ul className="mt-8 space-y-9">
            {ITEMS.map(({ to, icon: Icon, title, text }) => (
              <li key={to}>
                <Link to={to} className="group flex items-center gap-6">
                  <span className="shrink-0 self-start pt-[26px]"><Icon /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[24px] font-extrabold tracking-[-0.32px] text-ink group-hover:underline dark:text-white">{title}</span>
                    <span className="mt-2 block text-[16px] leading-[20.8px] text-[#707070] dark:text-neutral-400">{text}</span>
                  </span>
                  <ChevronRight size={18} strokeWidth={2} className="shrink-0 text-ink transition-transform group-hover:translate-x-1 dark:text-white" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Articles */}
      <section className="mt-[76px]">
        <SectionHead title="Articles" sub="Insight and inspiration for your creative career." />
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.slice(0, 3).map((a) => <ArticleCard key={a.slug} a={a} />)}
        </div>
      </section>

      {/* Videos */}
      <section className="mt-32">
        <SectionHead title="Latest Videos" sub="Kickstart your learning with multi-part courses, hosted by creative experts" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.slice(0, 3).map((c) => <CourseCard key={c.slug} c={c} done={done.includes(c.slug)} />)}
        </div>
      </section>

      {/* Apprenticeship promo */}
      <section className="mt-[152px] grid items-center gap-10 pb-24 lg:grid-cols-[505px_1fr] lg:gap-20">
        <div>
          <h2 className="text-[44px] font-extrabold leading-[1] tracking-[-1.8px] text-ink sm:text-[60px] dark:text-white">Want to work for a top creative employer?</h2>
          <p className="mt-8 text-[20px] leading-[26px] tracking-[-0.6px] text-[#707070] dark:text-neutral-400">
            The CreativeHub Creative Apprenticeship places aspiring designers, photographers, and video creators in leading creative workplaces so they can get the real-world training and on-the-job experience they need to launch their careers.
          </p>
          <Link to="/resources/apprenticeship" className="mt-8 inline-flex h-8 items-center rounded-full border border-line bg-white px-5 font-sans text-[14px] font-semibold text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white">
            Learn more
          </Link>
        </div>
        <LaunchArt className="mx-auto w-full max-w-[560px]" />
      </section>
    </div>
  )
}
