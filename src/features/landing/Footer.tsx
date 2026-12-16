import { site } from '../../site.config'
import { TelegramLink } from './TelegramLink'
import { Wordmark } from './Wordmark'

export function Footer() {
  return (
    <footer className="relative isolate bg-ink">
      <div aria-hidden className="absolute inset-0 -z-10 bg-(image:--grain)" />
      <div className="mx-auto flex max-w-6xl flex-col gap-6 border-t border-gold/25 px-5 pt-12 pb-32 md:flex-row md:items-end md:justify-between md:px-8 md:pb-12">
        <div className="flex flex-col gap-3">
          <Wordmark size="lg" />
          <p className="text-body text-fg-2">
            {site.barber.name} (Лёва) · {site.barber.role.toLowerCase()} · {site.shop.city}
          </p>
          <p className="text-body text-fg-3">{site.shop.address}</p>
          <div className="pt-1">
            <TelegramLink variant="link" />
          </div>
        </div>
        <p className="text-caption text-fg-3">© {new Date().getFullYear()} {site.brand}</p>
      </div>
    </footer>
  )
}
