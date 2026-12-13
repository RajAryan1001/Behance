import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, Gavel, Info, Trophy } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import Img from '../components/common/Img'
import Avatar from '../components/common/Avatar'
import EmptyState from '../components/common/EmptyState'
import DemoBadge from '../components/common/DemoBadge'
import FeeBreakdown from '../components/marketplace/FeeBreakdown'
import { STATUS_BADGE } from '../components/marketplace/statusBadge'
import { cancelAuction, fetchAuction, placeBid, selectAuctionById } from '../features/auctions/auctionsSlice'
import { watchAuction } from '../app/realtime'
import { auctionStatus, bidError, currentPrice, formatTimeLeft, minNextBid, timeLeftMs, topBid } from '../features/auctions/auctionLogic'
import { selectAllUsers } from '../features/users/usersSlice'
import { ME_ID, selectCurrentUser } from '../features/auth/authSlice'
import { feeBreakdown, formatRate, formatUSD } from '../features/marketplace/fees'
import { pushToast } from '../features/ui/uiSlice'
import useAuthGate from '../hooks/useAuthGate'
import useNow from '../hooks/useNow'
import { timeAgo } from '../utils/format'

export default function AuctionDetail() {
  const { id } = useParams()
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const now = useNow(1000)
  const auction = useAppSelector((s) => selectAuctionById(s, id))
  const users = useAppSelector(selectAllUsers)
  const me = useAppSelector(selectCurrentUser)
  const byId = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users])
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const live = auction && !auction.cancelled && new Date(auction.endsAt).getTime() > now

  // Live bids from other people arrive over the socket while this page is open
  useEffect(() => watchAuction(id), [id])
  // When the timer runs out, fetch the server's settled result once
  useEffect(() => {
    if (auction && !live && !auction.settledAt) dispatch(fetchAuction(id))
  }, [live]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!auction) {
    return <EmptyState icon={Gavel} title="Auction not found" text="It may have been removed." action={<Link to="/auctions" className="btn-primary">All auctions</Link>} />
  }

  const status = auctionStatus(auction, now)
  const seller = byId[auction.sellerId]
  const top = topBid(auction)
  const price = currentPrice(auction)
  const min = minNextBid(auction)
  const isSeller = auction.sellerId === ME_ID && !!me
  const sellerPro = isSeller ? !!me?.pro : !!seller?.pro
  const bidsDesc = [...auction.bids].sort((a, b) => b.amount - a.amount)
  const iLead = top?.bidderId === ME_ID && !!me

  const placeMyBid = gate(() => {
    const value = amount === '' ? min : Number(amount)
    const problem = bidError(auction, { amount: value, bidderId: ME_ID }, Date.now())
    if (problem) return setError(problem)
    setError('')
    dispatch(placeBid({ auctionId: auction.id, amount: value }))
      .unwrap()
      .then(() => {
        dispatch(pushToast({ message: `Bid placed: ${formatUSD(value)}` }))
        setAmount('')
      })
      .catch((err) => {
        setError(err.message)
        dispatch(fetchAuction(auction.id)) // someone may have outbid you a moment ago
      })
  }, 'Sign in to place a bid')

  return (
    <div className="container-x max-w-[1200px] py-8">
      <Link to="/auctions" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink"><ArrowLeft size={16} /> All auctions</Link>
      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div>
          <Img src={auction.image} seed={auction.title} alt={auction.title} className="aspect-[4/3] w-full rounded-xl object-cover" />
          <h1 className="mt-6 font-wide text-[28px] font-semibold tracking-[-0.5px]">{auction.title}</h1>
          <div className="mt-3 flex items-center gap-3 text-[14px]">
            <Avatar user={seller} size="md" />
            <div><p className="font-semibold">{seller?.name}{isSeller && ' (you)'}</p><p className="text-ink-soft">{seller?.location}</p></div>
          </div>
          {auction.description && <p className="mt-5 text-[15px] leading-6">{auction.description}</p>}
          {auction.projectSlug && <Link to={`/project/${auction.projectSlug}`} className="mt-3 inline-block text-[14px] font-semibold text-brand hover:underline">View the full project</Link>}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          <section className="rounded-xl border border-line p-6 dark:border-neutral-800" aria-label="Bidding">
            <div className="flex items-center justify-between">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${STATUS_BADGE[status][1]}`}>{STATUS_BADGE[status][0]}</span>
              {status === 'live' && <span className="flex items-center gap-1 text-[14px] font-semibold" aria-live="off"><Clock size={15} /> {formatTimeLeft(timeLeftMs(auction, now))}</span>}
            </div>
            <p className="mt-4 text-[12px] font-semibold uppercase tracking-wide text-ink-soft">{status === 'sold' ? 'Winning bid' : price ? 'Current bid' : 'Starting bid'}</p>
            <p className="text-[32px] font-bold leading-tight" data-testid="current-price">{formatUSD(price ?? auction.startingBid)}</p>
            <p className="text-[13px] text-ink-soft">{auction.bids.length} bid{auction.bids.length === 1 ? '' : 's'} · increments of {formatUSD(auction.increment)} · {status === 'live' ? 'ends' : 'ended'} {new Date(auction.endsAt).toLocaleString()}</p>

            {status === 'live' && !isSeller && (
              <form onSubmit={(e) => { e.preventDefault(); placeMyBid() }} className="mt-5" noValidate>
                {iLead && <p className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-[13px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">You’re the highest bidder.</p>}
                <label htmlFor="bid-input" className="label">Your bid (minimum {formatUSD(min)})</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft">$</span>
                    <input id="bid-input" type="number" min={min} step="1" inputMode="numeric" value={amount} placeholder={String(min)}
                      onChange={(e) => { setAmount(e.target.value); setError('') }} className="input pl-7" aria-invalid={!!error} aria-describedby={error ? 'bid-error' : undefined} />
                  </div>
                  <button className="btn-primary" disabled={iLead}>Place bid</button>
                </div>
                <div className="mt-2 flex gap-2">
                  {[min, min + auction.increment, min + auction.increment * 3].map((v) => (
                    <button key={v} type="button" onClick={() => { setAmount(String(v)); setError('') }} className="rounded-full border border-line px-3 py-1 text-[12px] font-semibold hover:border-neutral-400 dark:border-neutral-700">{formatUSD(v)}</button>
                  ))}
                </div>
                {error && <p id="bid-error" role="alert" className="field-error mt-2">{error}</p>}
                <p className="mt-3 flex gap-1.5 text-[12px] text-ink-soft"><Info size={13} className="mt-0.5 shrink-0" /> You pay exactly your winning bid. The seller pays the platform fee. <DemoBadge /></p>
              </form>
            )}

            {status === 'live' && isSeller && (
              <div className="mt-5 space-y-3">
                <p className="text-[14px] font-semibold">This is your auction. If it ended now:</p>
                <FeeBreakdown amount={price ?? 0} isPro={sellerPro} label="Highest bid" />
                {auction.bids.length === 0 && (
                  <button className="btn-ghost w-full" onClick={() => dispatch(cancelAuction(auction.id)).unwrap().then(() => dispatch(pushToast({ message: 'Auction cancelled' }))).catch(() => {})}>Cancel auction</button>
                )}
              </div>
            )}

            {status === 'sold' && (
              <div className="mt-5 space-y-3">
                <p className="flex items-center gap-2 text-[14px] font-semibold"><Trophy size={16} className="text-amber-500" />
                  {top.bidderId === ME_ID && me ? 'You won this auction!' : `Won by ${byId[top.bidderId]?.name || 'a collector'}`}
                </p>
                <FeeBreakdown amount={top.amount} isPro={sellerPro} label="Winning bid" payoutLabel={isSeller ? 'You receive' : 'Seller receives'} />
                <p className="text-[12px] text-ink-soft">CreativeHub keeps the {formatRate(feeBreakdown(top.amount, sellerPro).rate)} platform fee ({formatUSD(feeBreakdown(top.amount, sellerPro).fee)}).</p>
              </div>
            )}
            {(status === 'unsold' || status === 'cancelled') && <p className="mt-5 text-[14px] text-ink-soft">This auction closed without a sale — no fees were charged.</p>}
          </section>

          <section className="rounded-xl border border-line p-6 dark:border-neutral-800" aria-label="Bid history">
            <h2 className="text-[15px] font-bold">Bid history</h2>
            {bidsDesc.length === 0 ? <p className="mt-2 text-[14px] text-ink-soft">No bids yet — be the first.</p> : (
              <ol className="mt-3 divide-y divide-line dark:divide-neutral-800">
                {bidsDesc.map((b, i) => (
                  <li key={b.id} className="flex items-center gap-3 py-2.5 text-[14px]">
                    <Avatar user={b.bidderId === ME_ID ? me : byId[b.bidderId]} size="sm" link={false} />
                    <span className="min-w-0 flex-1 truncate">{b.bidderId === ME_ID ? 'You' : byId[b.bidderId]?.name || 'Collector'}<span className="ml-2 text-[12px] text-ink-soft">{timeAgo(b.at)}</span></span>
                    <span className={`font-semibold ${i === 0 ? 'text-brand' : ''}`}>{formatUSD(b.amount)}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
