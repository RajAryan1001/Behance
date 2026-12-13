import { Link } from 'react-router-dom'
import { feeBreakdown, formatRate, formatUSD } from '../../features/marketplace/fees'

/**
 * Amount → platform fee → payout, as shown to sellers and freelancers before they commit.
 * `label` names the gross amount (e.g. "Winning bid", "Your bid").
 */
export default function FeeBreakdown({ amount, isPro, label = 'Amount', payoutLabel = 'You receive', className = '' }) {
  const { fee, payout, rate } = feeBreakdown(amount, isPro)
  return (
    <dl className={`rounded-xl border border-line bg-canvas p-4 text-[14px] dark:border-neutral-800 dark:bg-neutral-900 ${className}`} aria-label="Fee breakdown">
      <div className="flex justify-between"><dt>{label}</dt><dd className="font-semibold">{formatUSD(Number(amount) || 0)}</dd></div>
      <div className="mt-2 flex justify-between text-[#707070]">
        <dt>Platform fee ({formatRate(rate)}){isPro && <span className="ml-1 rounded bg-brand px-1 text-[10px] font-bold text-white">PRO</span>}</dt>
        <dd className={isPro ? 'text-[#028901]' : ''}>{fee ? `− ${formatUSD(fee)}` : formatUSD(0)}</dd>
      </div>
      <div className="mt-2 flex justify-between border-t border-line pt-2 font-bold dark:border-neutral-800"><dt>{payoutLabel}</dt><dd className="text-brand">{formatUSD(payout)}</dd></div>
      {!isPro && <p className="mt-2 text-[12px] text-[#707070]">Pro members pay 0% platform fees. <Link to="/pro" className="font-semibold text-brand hover:underline">Try Pro</Link></p>}
    </dl>
  )
}
