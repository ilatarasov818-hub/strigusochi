import { assetUrl } from '../../platform/web/dom'
import type { Photo } from '../../site.config'

/** Uniform 4:5 photo grid: 2 columns on phones, 4 on desktop. */
export function Gallery({ photos }: { photos: Photo[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
      {photos.map((p) => (
        <li key={p.photo} className="overflow-hidden rounded-card ring-1 ring-gold-deep/25">
          <img
            src={assetUrl(p.photo)}
            alt={p.title}
            loading="lazy"
            decoding="async"
            className="aspect-[4/5] size-full object-cover transition duration-700 hover:scale-[1.03]"
          />
        </li>
      ))}
    </ul>
  )
}
