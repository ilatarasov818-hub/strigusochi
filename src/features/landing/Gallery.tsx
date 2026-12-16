import { assetUrl } from '../../platform/web/dom'
import type { Photo } from '../../site.config'

/** Editorial photo grid: first photo large on desktop. */
export function Gallery({ photos, tone = 'dark' }: { photos: Photo[]; tone?: 'dark' | 'light' }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:auto-rows-[15rem] md:grid-cols-3 md:gap-5">
      {photos.map((p, i) => (
        <li key={p.photo} className={i === 0 ? 'col-span-2 md:row-span-2' : ''}>
          <figure className="flex h-full flex-col gap-2.5">
            <div className={`relative min-h-0 flex-1 overflow-hidden rounded-card ring-1 ${tone === 'light' ? 'ring-gold-deep/25' : 'ring-gold/20'}`}>
              <img
                src={assetUrl(p.photo)}
                alt={p.title}
                loading="lazy"
                decoding="async"
                className={`size-full object-cover transition duration-700 hover:scale-[1.03] ${i === 0 ? 'aspect-[16/10] md:aspect-auto' : 'aspect-[4/5] md:aspect-auto'}`}
              />
            </div>
            <figcaption className={`font-serif text-lead italic ${tone === 'light' ? 'text-on-cream-2' : 'text-fg-2'}`}>{p.title}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}
