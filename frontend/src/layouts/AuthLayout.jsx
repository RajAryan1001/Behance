import { Link, Outlet } from 'react-router-dom'
import Img from '../components/common/Img'

// Full-bleed photo with the brand mark on the left and a white sign-in panel (≈40% wide) set
// to the right of centre — the layout of the reference sign-in screen, with CreativeHub branding.
export default function AuthLayout() {
  return (
    <div className="relative min-h-screen bg-[#2b3340] font-clean">
      <Img src="https://picsum.photos/seed/ch-auth-glacier/2400/1500" seed="ch-auth" alt="" className="fixed inset-0 hidden h-full w-full object-cover lg:block" />
      <div className="fixed inset-0 hidden bg-black/25 lg:block" aria-hidden />

      <Link to="/" className="fixed left-[8.3%] top-1/2 hidden -translate-y-1/2 items-center gap-7 text-white lg:flex" aria-label="CreativeHub home">
        <span className="flex h-[52px] w-[52px] items-center justify-center rounded-[10px] bg-[#0b1220] text-[26px] font-black tracking-[-1px]">Ch</span>
        <span className="text-[34px] font-bold tracking-[-0.5px] drop-shadow">CreativeHub</span>
      </Link>

      <main className="relative min-h-screen bg-white px-6 pb-10 pt-8 dark:bg-neutral-950 sm:px-12 lg:ml-[50.8%] lg:w-[40.3%] lg:px-[57px] lg:pt-[38px]">
        <Link to="/" className="mb-8 flex items-center gap-3 lg:hidden" aria-label="CreativeHub home">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b1220] text-[17px] font-black text-white">Ch</span>
          <span className="text-[20px] font-bold">CreativeHub</span>
        </Link>
        <div className="max-w-[400px] lg:max-w-none"><Outlet /></div>
        <p className="mt-10 text-[12px] text-[#6E6E6E]">Background: demo photo. Your CreativeHub account is stored by the CreativeHub API.</p>
      </main>
    </div>
  )
}
