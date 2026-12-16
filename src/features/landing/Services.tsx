import { bookingUrl } from '../../lib/booking'
import { formatDuration, formatPrice } from '../../lib/format'
import { site } from '../../site.config'
import { Icon } from '../../ui/Icon'
import { Band, Heading } from '../../ui/Section'
import { BookLink } from './BookLink'

export function Services() {
  return (
    <Band id="services">
      <Heading eyebrow="Услуги и цены" title="Прайс-лист" />
      <ul className="grid gap-x-16 pt-12 md:grid-cols-2 md:pt-16">
        {site.services.map((s) => (
          <li key={s.id}>
            <a
              href={bookingUrl(site.booking, s.yclientsId)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Записаться: ${s.name}, ${formatPrice(s.price, site.currency)}`}
              className="group block border-b border-gold/15 py-6 transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              <span className="flex items-baseline gap-3">
                <span className="font-serif text-title font-medium transition group-hover:text-gold-soft">{s.name}</span>
                <span aria-hidden className="min-w-6 flex-1 -translate-y-1 border-b border-dotted border-gold/35" />
                <span className="font-serif text-title font-semibold whitespace-nowrap text-gold lining-nums">{formatPrice(s.price, site.currency)}</span>
              </span>
              <span className="block pt-1.5 text-body text-fg-2">{s.description}</span>
              <span className="flex items-center justify-between pt-3 text-caption text-fg-3">
                <span className="flex items-center gap-1.5">
                  <Icon name="clock" size={14} />
                  {formatDuration(s.duration)}
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-gold transition group-hover:translate-x-1">
                  Записаться <Icon name="arrow-right" size={14} />
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-start gap-4 pt-12 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-body text-fg-3">Запись в онлайн-журнале барбершопа: выберите услугу, день и удобное время.</p>
        <BookLink size="lg">{`Записаться к ${site.barber.nameDative}`}</BookLink>
      </div>
    </Band>
  )
}
