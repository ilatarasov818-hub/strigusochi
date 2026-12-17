import { assetUrl } from '../../platform/web/dom'
import { formatRating, type ReviewSummary } from '../../lib/review'
import { site } from '../../site.config'
import { Icon } from '../../ui/Icon'
import { Band, Heading, Ornament } from '../../ui/Section'

export function About({ summary }: { summary: ReviewSummary | null }) {
  const { about, shop, barber } = site
  return (
    <Band tone="light" id="about">
      <div className="grid gap-14 md:grid-cols-[6fr_5fr] md:gap-20">
        <div className="flex flex-col gap-6">
          <Heading tone="light" eyebrow={about.title} title={about.lead} />
          {about.paragraphs.map((p) => (
            <p key={p} className="text-lead text-on-cream-2">
              {p}
            </p>
          ))}
          <ol className="flex flex-col pt-4">
            {about.points.map((point, i) => (
              <li key={point} className="flex items-baseline gap-5 border-b border-gold-deep/25 py-4 first:pt-0">
                <span className="w-7 shrink-0 font-serif text-title text-gold-deep italic lining-nums">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-lead">{point}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col gap-8 md:pt-10">
          {about.photo && (
            <figure className="overflow-hidden rounded-card ring-1 ring-gold-deep/30">
              <img
                src={assetUrl(about.photo)}
                alt={`${barber.name} (Лёва), барбер в Сочи`}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover"
              />
            </figure>
          )}
          <div className="rounded-card bg-cream-2/70 p-6 ring-1 ring-gold-deep/25">
            <p className="text-caption font-semibold tracking-[0.18em] text-gold-deep uppercase">Где принимаю</p>
            <p className="flex items-center gap-2 pt-2 font-serif text-display font-medium">
              <Icon name="pin" size={22} className="shrink-0 text-gold-deep" />
              {shop.address.replace(`${shop.city}, `, '')}
            </p>
            <p className="pt-2 text-body text-on-cream-2">
              {shop.city} · {shop.hoursText[0]}
            </p>
            {summary && (
              <>
                <Ornament tone="light" className="py-4" />
                <p className="flex items-center gap-2 text-body text-on-cream-2">
                  <Icon name="star" size={18} className="fill-current text-gold-deep" />
                  <span>
                    <span className="font-semibold text-on-cream">{formatRating(summary.average)}</span> · оценка клиентов
                  </span>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </Band>
  )
}
