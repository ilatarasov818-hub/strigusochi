import { Icon } from '../../ui/Icon'
import type { Business } from '../../lib/types'

export function BusinessHeader({ business, compact }: { business: Business; compact: boolean }) {
  if (compact) {
    return <p className="truncate text-body font-semibold">{business.name}</p>
  }
  return (
    <header className="flex flex-col items-center gap-3 pt-4 pb-2 text-center">
      <span className="flex size-14 items-center justify-center rounded-card bg-deep text-accent-soft ring-1 ring-deep-2">
        <Icon name="scissors" size={28} />
      </span>
      <div>
        <h1 className="font-display text-title font-bold tracking-tight">{business.name}</h1>
        <p className="pt-1 text-body text-fg-2">{business.master}</p>
      </div>
      <p className="max-w-xs text-body text-fg-2">{business.tagline}</p>
      <p className="flex items-center gap-1 text-caption text-fg-3">
        <Icon name="pin" size={14} />
        {business.address}
      </p>
    </header>
  )
}
