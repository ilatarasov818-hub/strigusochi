import { site } from '../../site.config'
import { Icon } from '../../ui/Icon'
import { Band, Heading } from '../../ui/Section'
import { Gallery } from './Gallery'

/** The barbershop where the master works: name, address, a warm line and interior photos. */
export function Barbershop() {
  const { shop } = site
  if (!shop.photos.length) return null
  return (
    <Band id="barbershop">
      <div className="grid gap-6 pb-12 md:grid-cols-[1fr_auto] md:items-end md:pb-16">
        <div className="flex flex-col gap-5">
          <Heading eyebrow="Где я стригу" title={shop.name} />
          {shop.note && <p className="max-w-lg text-lead text-fg-2">{shop.note}</p>}
        </div>
        <a
          href={shop.mapLink}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 text-body text-fg-2 transition hover:text-gold"
        >
          <Icon name="pin" size={18} className="shrink-0 text-gold" />
          {shop.address}
        </a>
      </div>
      <Gallery photos={shop.photos} />
    </Band>
  )
}
