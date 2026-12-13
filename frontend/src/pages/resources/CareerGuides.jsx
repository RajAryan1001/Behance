import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import Carousel from '../../components/resources/Carousel'
import LiveCard from '../../components/resources/LiveCard'
import { ArticleCard, CourseCard } from '../../components/resources/ResourceCards'
import { selectArticles, selectCourses, selectLiveEvents } from '../../features/catalog/catalogSlice'
import { toggleCommunity } from '../../features/resources/resourcesSlice'
import { pushToast } from '../../features/ui/uiSlice'

const PAGE = 6

// Career Guides — measured from the reference at 1280px: 32px side padding, centered hero (16px red eyebrow,
// 60px/800 title 820px wide, 20px/500 grey subtitle), 44px section titles, 371×209 cards with 44px gaps,
// "View more articles" pill, 20px-radius gradient banner with 80px title.
export default function CareerGuides() {
  const dispatch = useAppDispatch()
  const { completedCourses = [], joinedCommunity = false } = useAppSelector((s) => s.resources || {})
  const articles = useAppSelector(selectArticles)
  const courses = useAppSelector(selectCourses)
  const liveEvents = useAppSelector(selectLiveEvents)
  const [shown, setShown] = useState(PAGE)
  const watchedLive = completedCourses

  return (
    <div className="mx-auto max-w-[1600px] px-4 font-clean sm:px-8">
      <header className="mx-auto max-w-[820px] pt-12 text-center">
        <p className="text-[16px] font-bold leading-[20.8px] text-[#EB1000]">Career Guides</p>
        <h1 className="mt-2.5 text-[40px] font-extrabold leading-none tracking-[-1.8px] text-ink sm:text-[60px] dark:text-white">Learn, grow, and thrive in your creative career</h1>
        <p className="mt-8 text-[20px] font-medium leading-[26px] tracking-[-0.6px] text-[#707070] dark:text-neutral-400">Explore resources designed to help you reach new professional heights.</p>
      </header>

      <Carousel title="Community Videos" className="mt-8">
        {courses.map((c) => (
          <div key={c.slug} className="snap-start"><CourseCard c={c} done={completedCourses.includes(c.slug)} /></div>
        ))}
      </Carousel>

      <Carousel title="Live Events" className="mt-10">
        {liveEvents.map((ev) => <LiveCard key={ev.id} ev={ev} watched={watchedLive.includes(ev.id)} />)}
      </Carousel>

      <section className="mt-9">
        <h2 className="text-[34px] font-extrabold leading-[1.3] tracking-[-0.88px] text-ink sm:text-[44px] dark:text-white">Articles</h2>
        <div className="mt-4 grid gap-x-[44px] gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {articles.slice(0, shown).map((a) => <ArticleCard key={a.slug} a={a} />)}
        </div>
        {shown < articles.length && (
          <div className="mt-8 flex justify-center">
            <button onClick={() => setShown((n) => n + PAGE)} className="inline-flex h-8 items-center rounded-full border border-[#E0EAFF] bg-brand-soft px-5 text-[14px] font-semibold text-brand hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
              View more articles
            </button>
          </div>
        )}
      </section>

      <section
        className="relative mb-14 mt-14 overflow-hidden rounded-[20px] px-6 py-16 text-center text-white sm:py-20"
        style={{
          background:
            'linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5)), radial-gradient(40% 60% at 8% 70%, #F2A814 0%, transparent 70%), radial-gradient(35% 55% at 35% 80%, #E0408A 0%, transparent 70%), radial-gradient(30% 50% at 62% 60%, #3E8FD8 0%, transparent 70%), radial-gradient(28% 70% at 82% 40%, #C7D93B 0%, transparent 70%), radial-gradient(30% 60% at 95% 25%, #E02A1F 0%, transparent 70%), #0a0a12',
        }}
      >
        <h2 className="mx-auto max-w-[945px] text-[44px] font-extrabold leading-none tracking-[-2.4px] sm:text-[80px]">Join the CreativeHub Student Community</h2>
        <p className="mx-auto mt-9 max-w-[851px] text-[18px] leading-[30px] tracking-[-0.78px] sm:text-[20px] sm:leading-[35px]">Connect with fellow students, get career support, live events, and early access — all in one place.</p>
        <button
          onClick={() => { dispatch(toggleCommunity()); dispatch(pushToast({ message: joinedCommunity ? 'You left the student community' : 'Welcome to the student community! (demo)' })) }}
          className="mt-9 inline-flex h-10 items-center rounded-full border border-line bg-white px-7 pb-px text-[16px] font-semibold text-ink hover:bg-neutral-100"
        >
          {joinedCommunity ? '✓ You’re in — leave community' : 'Tap to join!'}
        </button>
      </section>
    </div>
  )
}
