import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Gavel, Landmark, Trophy } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import Img from '../common/Img'
import Avatar from '../common/Avatar'
import FeeBreakdown from './FeeBreakdown'
import { acceptJobBid, declineJobBid, selectAllJobs, selectJobBids, selectMyJobBids, withdrawJobBid } from '../../features/hiring/hiringSlice'
import { selectAuctions } from '../../features/auctions/auctionsSlice'
import { auctionStatus, currentPrice, formatTimeLeft, timeLeftMs, topBid } from '../../features/auctions/auctionLogic'
import { selectPlatformEarnings } from '../../features/marketplace/marketplaceSelectors'
import { PLATFORM_FEE_RATE, feeBreakdown, formatRate, formatUSD } from '../../features/marketplace/fees'
import { selectAllUsers } from '../../features/users/usersSlice'
import { ME_ID, selectCurrentUser } from '../../features/auth/authSlice'
import { pushToast } from '../../features/ui/uiSlice'
import useNow from '../../hooks/useNow'
import { timeAgo } from '../../utils/format'

const STATUS_PILL = {
  pending: 'bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300',
  accepted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  declined: 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200',
}
const Section = ({ title, children, action }) => (
  <section className="min-w-0">
    <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{title}</h2>{action}</div>
    {children}
  </section>
)
const Empty = ({ children }) => <div className="card p-6 text-sm text-ink-soft">{children}</div>

/** Dashboard › Bids & Auctions: job bids (sent and received), auctions, and the platform's fee ledger. */
export default function BidsDashboard() {
  const dispatch = useAppDispatch()
  const now = useNow(5000)
  const me = useAppSelector(selectCurrentUser)
  const jobs = useAppSelector(selectAllJobs)
  const allBids = useAppSelector(selectJobBids)
  const myBids = useAppSelector(selectMyJobBids)
  const auctions = useAppSelector(selectAuctions)
  const users = useAppSelector(selectAllUsers)
  const earnings = useAppSelector((s) => selectPlatformEarnings(s, now))
  const byId = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users])
  const jobById = useMemo(() => Object.fromEntries(jobs.map((j) => [j.id, j])), [jobs])
  const postedFreelance = jobs.filter((j) => j.postedByMe && j.type === 'Freelance')
  const myAuctions = auctions.filter((a) => a.sellerId === ME_ID)
  const biddingOn = auctions.filter((a) => a.sellerId !== ME_ID && a.bids.some((b) => b.bidderId === ME_ID))

  return (
    <div className="space-y-10">
      {/* Platform ledger */}
      <section className="rounded-2xl border border-[#E0EAFF] bg-[linear-gradient(135deg,#F5F8FF,#fff)] p-6 dark:border-neutral-800 dark:bg-none dark:bg-neutral-900" aria-label="Platform earnings">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Landmark size={20} className="text-brand" /> Platform earnings <span className="text-[12px] font-normal text-ink-soft">(demo ledger · {formatRate(PLATFORM_FEE_RATE)} fee, 0% for Pro sellers)</span></h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="card p-4"><p className="text-[12px] font-semibold uppercase text-ink-soft">Total fees earned</p><p className="mt-1 text-[26px] font-bold text-brand" data-testid="platform-total">{formatUSD(earnings.total)}</p><p className="text-[12px] text-ink-soft">on {formatUSD(earnings.volume)} of sales</p></div>
          <div className="card p-4"><p className="text-[12px] font-semibold uppercase text-ink-soft">From auctions</p><p className="mt-1 text-[22px] font-bold">{formatUSD(earnings.auctions.fees)}</p><p className="text-[12px] text-ink-soft">{earnings.auctions.count} sold · {formatUSD(earnings.auctions.volume)}</p></div>
          <div className="card p-4"><p className="text-[12px] font-semibold uppercase text-ink-soft">From job bids</p><p className="mt-1 text-[22px] font-bold">{formatUSD(earnings.jobs.fees)}</p><p className="text-[12px] text-ink-soft">{earnings.jobs.count} hired · {formatUSD(earnings.jobs.volume)}</p></div>
        </div>
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Client side: bids on my posted freelance jobs */}
        <Section title="Bids on my jobs" action={<Link to="/hire/jobs" className="btn-outline btn-sm">Post a job</Link>}>
          {postedFreelance.length === 0 ? <Empty>Post a freelance job and creatives will bid on it. <Link to="/hire/jobs" className="font-semibold text-brand">Post a job</Link></Empty> : (
            <div className="space-y-4">
              {postedFreelance.map((job) => {
                const bids = allBids.filter((b) => b.jobId === job.id).sort((a, b) => a.amount - b.amount)
                return (
                  <article key={job.id} className="card p-5" aria-label={`Bids for ${job.title}`}>
                    <div className="flex items-center justify-between gap-3">
                      <Link to={`/jobs/${job.id}`} className="font-semibold hover:underline">{job.title}</Link>
                      <span className="text-[12px] text-ink-soft">Budget {job.budget}</span>
                    </div>
                    {bids.length === 0 ? <p className="mt-3 text-[14px] text-ink-soft">No bids yet — they usually arrive within a few seconds in this demo.</p> : (
                      <ul className="mt-3 divide-y divide-line dark:divide-neutral-800">
                        {bids.map((b) => {
                          const u = byId[b.bidderId]
                          const split = feeBreakdown(b.amount, u?.pro)
                          return (
                            <li key={b.id} className="flex flex-wrap items-center gap-3 py-3">
                              <Avatar user={u} size="sm" />
                              <div className="min-w-0 flex-1">
                                <p className="text-[14px] font-semibold">{u?.name} {u?.pro && <span className="ml-1 rounded bg-brand px-1 text-[10px] font-bold text-white">PRO</span>}</p>
                                <p className="truncate text-[12px] text-ink-soft">{b.days} days · {b.note}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold">{formatUSD(b.amount)}</p>
                                <p className="text-[11px] text-ink-soft">platform fee {formatUSD(split.fee)}</p>
                              </div>
                              {b.status === 'pending' && !job.hiredBidId ? (
                                <span className="flex gap-1">
                                  <button className="btn-primary btn-sm" onClick={() => { dispatch(acceptJobBid({ jobId: job.id, bidId: b.id })); dispatch(pushToast({ message: `Hired ${u?.name} for ${formatUSD(b.amount)}` })) }}>Accept</button>
                                  <button className="btn-ghost btn-sm" onClick={() => dispatch(declineJobBid(b.id))}>Decline</button>
                                </span>
                              ) : <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_PILL[b.status]}`}>{b.status === 'accepted' ? 'Hired' : b.status}</span>}
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </Section>

        {/* Freelancer side: my bids on jobs */}
        <Section title="My job bids" action={<Link to="/jobs" className="btn-outline btn-sm">Find jobs</Link>}>
          {myBids.length === 0 ? <Empty>Bid on freelance jobs with “Send Proposal”. <Link to="/jobs" className="font-semibold text-brand">Browse jobs</Link></Empty> : (
            <ul className="card divide-y divide-line dark:divide-neutral-800">
              {myBids.map((b) => {
                const j = jobById[b.jobId]
                const split = feeBreakdown(b.amount, me?.pro)
                return (
                  <li key={b.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                    <Img src={j?.logo} seed={j?.company} className="h-10 w-10 rounded-lg object-cover" alt="" />
                    <Link to={`/jobs/${b.jobId}`} className="min-w-0 flex-1"><div className="truncate font-semibold hover:underline">{j?.title || 'Job'}</div><div className="text-xs text-ink-soft">{j?.company} · bid {timeAgo(b.at)} · you’d receive {formatUSD(split.payout)}</div></Link>
                    <span className="font-bold">{formatUSD(b.amount)}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_PILL[b.status]}`}>{b.status === 'accepted' ? 'Hired' : b.status}</span>
                    {b.status === 'pending' && <button className="btn-ghost btn-sm" onClick={() => { dispatch(withdrawJobBid(b.jobId)); dispatch(pushToast({ message: 'Bid withdrawn' })) }}>Withdraw</button>}
                  </li>
                )
              })}
            </ul>
          )}
        </Section>

        {/* Seller side: my auctions */}
        <Section title="My auctions" action={<Link to="/auctions/new" className="btn-outline btn-sm"><Gavel size={14} /> New auction</Link>}>
          {myAuctions.length === 0 ? <Empty>List a piece and let collectors bid. <Link to="/auctions/new" className="font-semibold text-brand">Start an auction</Link></Empty> : (
            <ul className="space-y-3">
              {myAuctions.map((a) => {
                const status = auctionStatus(a, now)
                const price = currentPrice(a)
                return (
                  <li key={a.id} className="card p-4">
                    <div className="flex items-center gap-3">
                      <Img src={a.image} seed={a.title} alt="" className="h-12 w-16 rounded-md object-cover" />
                      <Link to={`/auctions/${a.id}`} className="min-w-0 flex-1"><p className="truncate font-semibold hover:underline">{a.title}</p><p className="text-xs text-ink-soft">{status === 'live' ? formatTimeLeft(timeLeftMs(a, now)) : status} · {a.bids.length} bids</p></Link>
                      <span className="font-bold">{formatUSD(price ?? a.startingBid)}</span>
                    </div>
                    {status === 'sold' && <FeeBreakdown className="mt-3" amount={price} isPro={!!me?.pro} label="Winning bid" />}
                  </li>
                )
              })}
            </ul>
          )}
        </Section>

        {/* Buyer side: auctions I bid on */}
        <Section title="Auctions I’m bidding on" action={<Link to="/auctions" className="btn-outline btn-sm">Browse auctions</Link>}>
          {biddingOn.length === 0 ? <Empty>No bids yet. <Link to="/auctions" className="font-semibold text-brand">Browse live auctions</Link></Empty> : (
            <ul className="card divide-y divide-line dark:divide-neutral-800">
              {biddingOn.map((a) => {
                const status = auctionStatus(a, now)
                const leading = topBid(a)?.bidderId === ME_ID
                const mine = Math.max(...a.bids.filter((b) => b.bidderId === ME_ID).map((b) => b.amount))
                const label = status === 'live' ? (leading ? 'Winning' : 'Outbid') : leading ? 'Won' : 'Lost'
                return (
                  <li key={a.id} className="flex items-center gap-3 px-5 py-3">
                    <Img src={a.image} seed={a.title} alt="" className="h-10 w-14 rounded-md object-cover" />
                    <Link to={`/auctions/${a.id}`} className="min-w-0 flex-1"><div className="truncate font-semibold hover:underline">{a.title}</div><div className="text-xs text-ink-soft">your bid {formatUSD(mine)} · top {formatUSD(currentPrice(a))}</div></Link>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${leading ? STATUS_PILL.accepted : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300'}`}>{label === 'Won' && <Trophy size={12} />}{label}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </Section>
      </div>
    </div>
  )
}
