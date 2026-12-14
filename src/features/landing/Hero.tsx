import { assetUrl, navigate, scrollToId } from '../../platform/web/history'
import { site } from '../../site.config'
import { Button } from '../../ui/Button'
import { Photo } from '../../ui/Photo'

export function Hero() {
  const { hero, barber } = site
  const stats = [
    { value: `${barber.years} лет`, label: 'опыта' },
    { value: barber.clients, label: 'клиентов' },
    { value: '4.9', label: 'рейтинг' },
  ]
  return (
    <section id="top" className="relative isolate flex min-h-svh items-end overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Photo src={hero.photo && assetUrl(hero.photo)} alt={`${barber.name} за работой`} eager mark={false} />
        <div className="absolute inset-0 bg-linear-to-t from-bg via-bg/70 to-bg/10" />
        <div className="absolute -top-32 -right-32 size-96 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute bottom-10 -left-40 size-80 rounded-full bg-accent/15 blur-3xl" />
      </div>
      <div className="mx-auto w-full max-w-6xl px-5 pt-28 pb-24 md:px-8 md:pb-28">
        <p className="text-caption font-semibold tracking-[0.2em] text-accent-soft uppercase">{hero.eyebrow}</p>
        <h1 className="pt-4 font-display text-hero font-bold tracking-tight md:text-hero-lg">
          {hero.title.split(' ').map((word, i) => (
            <span key={word} className={`block ${i === 1 ? 'text-accent' : ''}`}>
              {word}
            </span>
          ))}
        </h1>
        <p className="max-w-xl pt-5 text-lead text-fg-2">{hero.subtitle}</p>
        <div className="flex flex-col gap-3 pt-8 sm:flex-row">
          <Button size="lg" icon="calendar" onClick={() => navigate('/book')}>
            Записаться онлайн
          </Button>
          <Button size="lg" variant="secondary" onClick={() => scrollToId('services')}>
            Услуги и цены
          </Button>
        </div>
        <dl className="grid max-w-md grid-cols-3 gap-4 pt-10">
          {stats.map((s) => (
            <div key={s.label} className="border-l border-accent/60 pl-3">
              <dt className="font-display text-title font-bold">{s.value}</dt>
              <dd className="text-caption text-fg-2">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
