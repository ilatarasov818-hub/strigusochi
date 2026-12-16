import type { Business } from '../../lib/types'
import { IconButton } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { Ornament } from '../../ui/Section'

/** Title of the booking page, in the landing's serif style. */
export function BusinessHeader({ business }: { business: Business }) {
  return (
    <header className="flex flex-col items-center gap-3 pt-3 pb-1 text-center">
      <p className="text-caption font-semibold tracking-[0.18em] text-gold uppercase">{business.tagline || 'Онлайн-запись'}</p>
      <h1 className="font-serif text-headline font-medium text-balance">{business.master || business.name}</h1>
      {business.address && (
        <p className="flex items-center gap-1.5 text-caption text-fg-3">
          <Icon name="pin" size={14} className="text-gold" />
          {business.address}
        </p>
      )}
      <Ornament className="w-32 pt-1" />
    </header>
  )
}

/** Back button + where the visitor is in the flow. */
export function StepBar({ title, step, onBack }: { title: string; step?: string; onBack: () => void }) {
  return (
    <div className="-mx-2 -mb-1 flex items-center gap-1">
      <IconButton icon="chevron-left" label="Назад" onClick={onBack} />
      <div className="min-w-0 flex-1">
        {step && <p className="text-caption font-semibold tracking-[0.14em] text-gold uppercase">{step}</p>}
        <p className="truncate font-serif text-title font-medium">{title}</p>
      </div>
    </div>
  )
}
