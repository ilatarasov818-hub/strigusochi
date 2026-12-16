import { site } from '../../site.config'
import { Band, Heading } from '../../ui/Section'
import { Gallery } from './Gallery'

/** Real work photos of the master. Hidden until `site.works` lists some. */
export function Works() {
  if (!site.works.length) return null
  return (
    <Band tone="light" id="works">
      <div className="pb-12 md:pb-16">
        <Heading tone="light" eyebrow="Портфолио" title="Работы" />
        <p className="max-w-lg pt-5 text-lead text-on-cream-2">Кадры из роликов в моём Telegram-канале — стрижки клиентов сразу после визита.</p>
      </div>
      <Gallery photos={site.works} />
    </Band>
  )
}
