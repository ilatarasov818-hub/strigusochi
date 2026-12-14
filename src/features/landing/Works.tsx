import { assetUrl } from '../../platform/web/history'
import { site } from '../../site.config'
import { Photo } from '../../ui/Photo'
import { Section } from '../../ui/Section'

export function Works() {
  return (
    <Section id="works" eyebrow="Портфолио" title="Работы">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {site.works.map((w, i) => (
          <li key={w.title} className="relative aspect-[4/5] overflow-hidden rounded-card ring-1 ring-line">
            <Photo src={w.photo && assetUrl(w.photo)} alt={w.title} variant={i} />
            <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-bg/90 to-transparent p-3 pt-10 text-caption font-semibold">
              {w.title}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  )
}
