import { Link } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import BrowseSection from '../components/project/BrowseSection'
import SusiPanel from '../components/auth/SusiPanel'
import { selectCurrentUser } from '../features/auth/authSlice'

// Hero — measured from the reference at 1280px: 80px/68px headline (-4px tracking, wide cut),
// 20px/30px subtitle (550px wide), two 40px pill buttons with 10px gap.
function Hero() {
  return (
    <section className="relative -mx-4 bg-gradient-to-b from-[#F5F8FF] via-[#FAFBFF] to-white px-4 pb-6 pt-10 text-center sm:-mx-6 sm:px-6 sm:pb-[14px] sm:pt-[34px] dark:from-neutral-900 dark:via-neutral-950 dark:to-neutral-950">
      <h1 style={{ fontStretch: '125%' }} className="mx-auto text-[40px] font-semibold leading-[0.86] tracking-[-0.055em] text-ink sm:text-[64px] lg:text-[80px] dark:text-white">
        The World’s
        <br />
        <span className="text-brand">Best Creators</span>
        <br />
        Are On CreativeHub
      </h1>
      <p style={{ fontStretch: '118%' }} className="mx-auto mt-[22px] max-w-[560px] text-[17px] font-normal leading-[1.5] tracking-[-0.02em] text-ink sm:text-[20px] dark:text-neutral-300">
        A comprehensive platform to help hirers and creators navigate the creative world from discovering inspiration, to connecting with one another
      </p>
      <div className="mt-[28px] flex flex-wrap justify-center gap-[10px]">
        <Link to="/freelancers" className="inline-flex h-10 items-center rounded-full bg-brand px-7 text-[16px] font-semibold text-white hover:bg-brand-dark">
          Hire a Freelancer
        </Link>
        <Link to="/pro" className="inline-flex h-10 items-center rounded-full border border-[#E0EAFF] bg-brand-soft px-7 text-[16px] font-semibold text-brand hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
          Try CreativeHub Pro
        </Link>
      </div>
    </section>
  )
}

function SignInWall() {
  return (
    <div className="relative -mt-56 bg-gradient-to-b from-white/0 via-white via-30% to-white pb-20 pt-48 dark:from-neutral-950/0 dark:via-neutral-950 dark:to-neutral-950">
      <SusiPanel />
    </div>
  )
}

export default function Home() {
  const me = useAppSelector(selectCurrentUser)
  return (
    <div className="container-x">
      {!me && <Hero />}
      <div className={me ? 'pt-3' : 'pt-3'}>
        <BrowseSection
          searchMode="global"
          gridProps={{
            promoAt: me?.pro ? -1 : 2,
            limit: me ? undefined : 23,
            after: () => (me ? null : <SignInWall />),
          }}
        />
      </div>
    </div>
  )
}
