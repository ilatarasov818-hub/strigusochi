import { site } from '../../site.config'
import { Section } from '../../ui/Section'
import { Stars } from '../../ui/Stars'

export function Reviews() {
  return (
    <Section id="reviews" eyebrow="Отзывы" title="Что говорят клиенты">
      <ul className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0">
        {site.reviews.map((r) => (
          <li key={r.name} className="flex w-[85%] shrink-0 snap-center flex-col gap-4 rounded-card bg-surface p-5 ring-1 ring-line md:w-auto">
            <Stars value={r.rating} />
            <p className="flex-1 text-body text-fg-1">«{r.text}»</p>
            <p className="text-caption text-fg-2">
              <span className="font-semibold text-fg-1">{r.name}</span> · {r.date}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
