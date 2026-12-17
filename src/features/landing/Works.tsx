import { assetUrl } from '../../platform/web/dom'
import { site, type BeforeAfter } from '../../site.config'
import { Band, Heading } from '../../ui/Section'

function Shot({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={assetUrl(src)}
      alt={alt}
      loading="lazy"
      decoding="async"
      className="aspect-[3/4] size-full rounded-card object-cover ring-1 ring-gold-deep/25"
    />
  )
}

function Pair({ pair }: { pair: BeforeAfter }) {
  return (
    <li className="contents">
      <Shot src={pair.before} alt={`${pair.title}: до стрижки`} />
      <Shot src={pair.after} alt={`${pair.title}: после стрижки`} />
    </li>
  )
}

/** Before/after pairs of the same client in two columns: «До» left, «После» right. Hidden until `site.works` lists some. */
export function Works() {
  if (!site.works.length) return null
  return (
    <Band tone="light" id="works">
      <div className="pb-12 md:pb-16">
        <Heading tone="light" eyebrow="Портфолио" title="До и после" />
        <p className="max-w-lg pt-5 text-lead text-on-cream-2">Кадры из моих роликов: слева клиент до стрижки, справа готовый результат</p>
      </div>
      <div className="mx-auto max-w-sm md:max-w-md">
        <div className="sticky top-16 z-10 grid grid-cols-2 gap-3 bg-cream/90 py-3 text-center font-serif text-title font-medium text-on-cream backdrop-blur-sm md:gap-6">
          <p>До</p>
          <p className="text-gold-deep">После</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 pt-3 md:gap-6">
          {site.works.map((p) => (
            <Pair key={p.before} pair={p} />
          ))}
        </ul>
      </div>
    </Band>
  )
}
