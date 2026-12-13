import { Link } from 'react-router-dom'

// Original CreativeHub wordmark (bold wide grotesk, like the reference's wordmark weight).
export default function Logo({ className = '', light = false, size = 'text-[22px]' }) {
  return (
    <Link
      to="/"
      className={`font-wide ${size} font-extrabold leading-none tracking-[-0.04em] ${light ? 'text-white' : 'text-ink dark:text-white'} ${className}`}
      aria-label="CreativeHub home"
    >
      CreativeHub
    </Link>
  )
}
