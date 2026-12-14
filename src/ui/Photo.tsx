import { Icon } from './Icon'

const FALLBACKS = [
  'bg-radial-[at_30%_20%] from-accent/50 via-surface to-bg',
  'bg-linear-160 from-surface-2 via-bg to-accent/35',
  'bg-radial-[at_70%_85%] from-accent-soft/35 via-surface to-bg',
  'bg-linear-20 from-bg via-surface-2 to-accent/25',
]

/** A photo, or a tasteful blue-black placeholder until a real one is added in the config. */
export function Photo({
  src,
  alt,
  variant = 0,
  className = '',
  eager = false,
  mark = true,
}: {
  src?: string
  alt: string
  variant?: number
  className?: string
  eager?: boolean
  /** Show the scissors mark on the placeholder. */
  mark?: boolean
}) {
  if (src) {
    return (
      <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`size-full object-cover ${className}`} />
    )
  }
  return (
    <div role="img" aria-label={alt} className={`relative flex size-full items-center justify-center ${FALLBACKS[variant % FALLBACKS.length]} ${className}`}>
      {mark && <Icon name="scissors" size={56} className="text-fg-1/10" />}
    </div>
  )
}
