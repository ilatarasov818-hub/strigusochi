import { assetUrl } from '../../platform/web/dom'
import { site, type BeforeAfter } from '../../site.config'
import { Band, Heading } from '../../ui/Section'

function Shot({ src, label, alt }: { src: string; label: string; alt: string }) {
  return (
    <div className="relative overflow-hidden">
      <img src={assetUrl(src)} alt={alt} loading="lazy" decoding="async" className="aspect-[3/4] size-full object-cover" />
      <span className="absolute bottom-2 left-2 rounded-full bg-ink/75 px-3 py-1 text-caption font-semibold tracking-[0.14em] text-gold-soft uppercase backdrop-blur-sm">
        {label}
      </span>
    </div>
  )
}

function Pair({ pair }: { pair: BeforeAfter }) {
  return (
    <li className="grid grid-cols-2 gap-1 overflow-hidden rounded-card bg-gold-deep/30 ring-1 ring-gold-deep/25">
      <Shot src={pair.before} label="До" alt={`${pair.title}: до стрижки`} />
      <Shot src={pair.after} label="После" alt={`${pair.title}: после стрижки`} />
    </li>
  )
}

/** Before/after pairs of the same client. Hidden until `site.works` lists some. */
export function Works() {
  if (!site.works.length) return null
  return (
    <Band tone="light" id="works">
      <div className="pb-12 md:pb-16">
        <Heading tone="light" eyebrow="Портфолио" title="До и после" />
        <p className="max-w-lg pt-5 text-lead text-on-cream-2">Кадры из моих роликов: слева клиент до стрижки, справа готовый результат</p>
      </div>
      <ul className="grid gap-5 md:grid-cols-2 md:gap-8">
        {site.works.map((p) => (
          <Pair key={p.before} pair={p} />
        ))}
      </ul>
    </Band>
  )
}
