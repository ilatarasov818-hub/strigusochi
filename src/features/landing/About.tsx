import { site } from '../../site.config'
import { Icon } from '../../ui/Icon'
import { Section } from '../../ui/Section'
import { Stars } from '../../ui/Stars'

export function About() {
  const { about, barber, shop } = site
  return (
    <Section id="about" eyebrow={about.title} title="Стрижка, которая подходит именно вам">
      <div className="grid gap-10 md:grid-cols-[2fr_3fr] md:items-center">
        {/* Place card instead of a portrait: no master photo yet. */}
        <div className="relative isolate flex flex-col justify-between gap-10 overflow-hidden rounded-card bg-linear-160 from-deep via-surface to-bg p-6 ring-1 ring-line md:min-h-96 md:p-8">
          <div className="absolute -top-20 -right-20 -z-10 size-64 rounded-full bg-accent/25 blur-3xl" />
          <Icon name="scissors" size={40} className="text-accent-soft" />
          <div className="flex flex-col gap-3">
            <p className="text-caption font-semibold tracking-[0.2em] text-accent-soft uppercase">Где принимаю</p>
            <p className="font-display text-display font-bold">{shop.name}</p>
            <a href={shop.mapLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-body text-fg-2 hover:text-fg-1">
              <Icon name="pin" size={18} className="text-accent-soft" />
              {shop.address}
            </a>
            <div className="flex items-center gap-3 border-t border-line pt-4">
              <Stars value={5} />
              <span className="text-body text-fg-2">
                <span className="font-semibold text-fg-1">{barber.rating}</span> · {barber.reviewsCount} отзывов
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-5">
          {about.paragraphs.map((p) => (
            <p key={p} className="text-lead text-fg-2">
              {p}
            </p>
          ))}
          <ul className="grid gap-3 pt-2 sm:grid-cols-2">
            {about.points.map((point) => (
              <li key={point} className="flex items-center gap-3 rounded-control bg-surface p-3 ring-1 ring-line">
                <span className="flex size-8 items-center justify-center rounded-full bg-accent/15 text-accent-soft">
                  <Icon name="check" size={18} />
                </span>
                <span className="text-body">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
