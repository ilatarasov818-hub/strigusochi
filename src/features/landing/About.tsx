import { assetUrl } from '../../platform/web/history'
import { site } from '../../site.config'
import { Icon } from '../../ui/Icon'
import { Photo } from '../../ui/Photo'
import { Section } from '../../ui/Section'

export function About() {
  const { about, barber } = site
  return (
    <Section id="about" eyebrow={about.title} title="Стрижка, которая подходит именно вам">
      <div className="grid gap-10 md:grid-cols-[2fr_3fr] md:items-center">
        <div className="aspect-[4/5] overflow-hidden rounded-card ring-1 ring-line">
          <Photo src={barber.photo && assetUrl(barber.photo)} alt={barber.name} variant={1} />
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
