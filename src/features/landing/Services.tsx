import { formatDuration, formatPrice } from '../../lib/format'
import type { Business } from '../../lib/types'
import { navigate } from '../../platform/web/history'
import { Icon } from '../../ui/Icon'
import { Section } from '../../ui/Section'

export function Services({ business }: { business: Business }) {
  return (
    <Section id="services" eyebrow="Услуги и цены" title="Выберите услугу">
      <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
        {business.services.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => navigate(`/book?service=${encodeURIComponent(s.id)}`)}
              className="group flex w-full items-center gap-4 rounded-card bg-surface p-5 text-left ring-1 ring-line transition hover:ring-accent/70 focus-visible:outline-2 focus-visible:outline-accent active:scale-[0.98]"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-title font-semibold">{s.name}</span>
                {s.description && <span className="block pt-1 text-caption text-fg-2">{s.description}</span>}
                <span className="flex items-center gap-1 pt-3 text-caption text-fg-3">
                  <Icon name="clock" size={14} />
                  {formatDuration(s.duration)}
                </span>
              </span>
              <span className="flex flex-col items-end gap-2">
                <span className="font-display text-title font-bold whitespace-nowrap">{formatPrice(s.price, business.currency)}</span>
                <span className="flex items-center gap-1 text-caption font-semibold text-accent-soft transition group-hover:translate-x-0.5">
                  Записаться <Icon name="arrow-right" size={14} />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Section>
  )
}
