import { Link } from 'react-router-dom'
import { Clock, Gavel } from 'lucide-react'
import Img from '../common/Img'
import Avatar from '../common/Avatar'
import { auctionStatus, currentPrice, formatTimeLeft, timeLeftMs, topBid } from '../../features/auctions/auctionLogic'
import { ME_ID } from '../../features/auth/authSlice'
import { formatUSD } from '../../features/marketplace/fees'
import { STATUS_BADGE } from './statusBadge'


/** Grid card for one auction; `now` comes from the page clock so every card ticks together. */
export default function AuctionCard({ auction, seller, now }) {
  const status = auctionStatus(auction, now)
  const left = timeLeftMs(auction, now)
  const price = currentPrice(auction)
  const top = topBid(auction)
  const endingSoon = status === 'live' && left < 3600 * 1000
  return (
    <article className="group overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-pop dark:border-neutral-800 dark:bg-neutral-900" aria-label={auction.title}>
      <Link to={`/auctions/${auction.id}`} className="relative block">
        <Img src={auction.image} seed={auction.title} alt="" className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
        <span className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${STATUS_BADGE[status][1]}`}>
          {status === 'live' && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />}{STATUS_BADGE[status][0]}
        </span>
        {status === 'live' && (
          <span className={`absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[12px] font-semibold ${endingSoon ? 'text-[#FFB4AE]' : 'text-white'}`}><Clock size={12} /> {formatTimeLeft(left)}</span>
        )}
      </Link>
      <div className="p-4">
        <Link to={`/auctions/${auction.id}`} className="line-clamp-1 text-[16px] font-semibold hover:underline">{auction.title}</Link>
        <div className="mt-1 flex items-center gap-2 text-[13px] text-ink-soft">
          <Avatar user={seller} size="xs" /> <span className="truncate">{seller?.name}</span>
        </div>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">{status === 'sold' ? 'Sold for' : price ? 'Current bid' : 'Starting bid'}</p>
            <p className="text-[18px] font-bold">{formatUSD(price ?? auction.startingBid)}</p>
          </div>
          <p className="flex items-center gap-1 text-[13px] text-ink-soft">
            <Gavel size={14} /> {auction.bids.length} bid{auction.bids.length === 1 ? '' : 's'}
            {top?.bidderId === ME_ID && status === 'live' && <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/10">You lead</span>}
          </p>
        </div>
      </div>
    </article>
  )
}
