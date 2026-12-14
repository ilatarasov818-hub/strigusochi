import { site } from '../../site.config'

/** Text logo until the shop has a real one. */
export function Wordmark({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  return (
    <span className="flex items-center gap-2 font-display font-bold tracking-tight lowercase">
      <span className={`h-5 w-1 rounded-full bg-accent ${size === 'lg' ? 'md:h-7' : ''}`} />
      <span className={size === 'lg' ? 'text-title md:text-display' : 'text-caption md:text-body'}>{site.brand}</span>
    </span>
  )
}
