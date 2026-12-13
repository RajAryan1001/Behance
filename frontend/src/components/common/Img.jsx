import { useState } from 'react'
import { fallbackImage } from '../../utils/format'

// Image with lazy-loading, a soft placeholder while loading, and a gradient fallback on error.
export default function Img({ src, alt = '', className = '', seed, ...rest }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  return (
    <img
      src={failed || !src ? fallbackImage(seed || alt || 'x') : src}
      alt={alt}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className} ${loaded ? '' : 'bg-neutral-200 dark:bg-neutral-800'}`}
      {...rest}
    />
  )
}
