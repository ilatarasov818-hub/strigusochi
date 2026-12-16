import { site } from '../../site.config'

/** Text logo until the shop has a real one. */
export function Wordmark({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  return (
    <span className="flex items-center gap-2.5 font-serif font-semibold lowercase">
      <span aria-hidden className="size-1.5 rotate-45 bg-gold" />
      <span className={size === 'lg' ? 'text-display' : 'text-title md:text-[1.5rem]'}>{site.brand}</span>
    </span>
  )
}
