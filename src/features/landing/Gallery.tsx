import { assetUrl } from '../../platform/web/dom'
import type { Photo } from '../../site.config'

/** Uniform 3:4 photo grid: 2 columns on phones, 3 on desktop. */
export function Gallery({ photos }: { photos: Photo[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
      {photos.map((p) => (
        <li key={p.photo} className="overflow-hidden rounded-card ring-1 ring-gold/25">
          <img
            src={assetUrl(p.photo)}
            alt={p.title}
            loading="lazy"
            decoding="async"
            className="aspect-[3/4] size-full object-cover transition duration-700 hover:scale-[1.03]"
          />
        </li>
      ))}
    </ul>
  )
}
