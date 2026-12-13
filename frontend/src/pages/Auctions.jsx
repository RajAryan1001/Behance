import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Gavel, Plus } from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import AuctionCard from '../components/marketplace/AuctionCard'
import EmptyState from '../components/common/EmptyState'
import DemoBadge from '../components/common/DemoBadge'
import { selectAuctions } from '../features/auctions/auctionsSlice'
import { auctionStatus, timeLeftMs } from '../features/auctions/auctionLogic'
import { selectAllUsers } from '../features/users/usersSlice'
import { ME_ID } from '../features/auth/authSlice'
import { PLATFORM_FEE_RATE, formatRate } from '../features/marketplace/fees'
import useNow from '../hooks/useNow'

const FILTERS = [
  ['live', 'Live'],
  ['ending', 'Ending soon'],
  ['ended', 'Ended'],
  ['bids', 'My bids'],
  ['mine', 'My auctions'],
]

export default function Auctions() {
  const [params, setParams] = useSearchParams()
  const filter = FILTERS.some(([k]) => k === params.get('filter')) ? params.get('filter') : 'live'
  const auctions = useAppSelector(selectAuctions)
  const users = useAppSelector(selectAllUsers)
  const signedIn = useAppSelector((s) => !!s.auth.user)
  const byId = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users])
  const now = useNow(1000)

  const list = useMemo(() => {
    const live = (a) => auctionStatus(a, now) === 'live'
    const pick = {
      live,
      ending: (a) => live(a) && timeLeftMs(a, now) < 24 * 3600 * 1000,
      ended: (a) => !live(a),
      bids: (a) => a.bids.some((b) => b.bidderId === ME_ID),
      mine: (a) => a.sellerId === ME_ID,
    }[filter]
    const out = auctions.filter(pick)
    // Live lots: soonest-ending first; finished lots: most recently ended first
    return out.sort((a, b) => (filter === 'ended' ? b.endsAt.localeCompare(a.endsAt) : a.endsAt.localeCompare(b.endsAt)))
  }, [auctions, filter, now])

  return (
    <div className="container-x max-w-[1400px] py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 font-wide text-[34px] font-semibold tracking-[-1px] sm:text-[44px]"><Gavel className="text-brand" /> Art Auctions <DemoBadge /></h1>
          <p className="mt-2 max-w-2xl text-[16px] text-ink-soft">Bid on original work from CreativeHub creators. The highest bid when the timer runs out wins. Sellers pay a {formatRate(PLATFORM_FEE_RATE)} platform fee on the winning bid — 0% with Pro.</p>
        </div>
        <Link to="/auctions/new" className="btn-primary"><Plus size={16} /> Start an auction</Link>
      </div>

      <div role="tablist" aria-label="Auction filter" className="mt-8 flex flex-wrap gap-2">
        {FILTERS.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={filter === k} onClick={() => setParams(k === 'live' ? {} : { filter: k }, { replace: true })}
            className={`inline-flex h-9 items-center rounded-full px-4 text-[14px] font-semibold ${filter === k ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'bg-neutral-100 text-ink hover:bg-neutral-200 dark:bg-neutral-800 dark:text-white'}`}>
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Gavel}
          title={filter === 'mine' ? 'You haven’t listed anything yet' : filter === 'bids' ? 'You haven’t bid yet' : 'No auctions here right now'}
          text={(filter === 'mine' || filter === 'bids') && !signedIn ? 'Sign in to see your auctions and bids.' : 'Check the other tabs or start an auction of your own.'}
          action={<Link to="/auctions/new" className="btn-primary">Start an auction</Link>} />
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((a) => <AuctionCard key={a.id} auction={a} seller={byId[a.sellerId]} now={now} />)}
        </div>
      )}
    </div>
  )
}
