import { Link } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'

// "Upgrade to Pro" strip that sits above the footer on the reference's resource pages.
export default function ProUpsell() {
  const pro = useAppSelector((s) => s.auth.user?.pro)
  if (pro) return null
  return (
    <div className="bg-canvas dark:bg-neutral-900">
      <div className="h-1" style={{ background: 'linear-gradient(90deg,#5B6CFF 0%,#FFC400 8%,#FF6A00 30%,#FF3B30 45%,#FFC3D8 55%,#FF7A1A 70%,#FF3B30 80%,#7FB8FF 90%,#C7DDFF 100%)' }} />
      <p className="px-6 py-[18px] text-center text-[16px] leading-[21px] text-ink dark:text-neutral-200">
        <strong>Upgrade to CreativeHub Pro today:</strong> Get advanced analytics, a custom portfolio website, and more features to grow your creative career.
        <br />
        <Link to="/pro" className="font-bold text-brand hover:underline">Start your 7 day free trial</Link>
      </p>
    </div>
  )
}
