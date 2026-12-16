import { bookingUrl } from '../../lib/booking'
import { formatPrice, plural } from '../../lib/format'
import { assetUrl, scrollToId } from '../../platform/web/dom'
import { site } from '../../site.config'
import { buttonClass } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { BookLink } from './BookLink'

export function Hero() {
  const { hero, barber, shop } = site
  const popular = site.services.slice(0, 5)
  const facts = [
    {
      icon: 'star' as const,
      text: `${barber.rating} · ${barber.reviewsCount} ${plural(barber.reviewsCount, 'отзыв', 'отзыва', 'отзывов')}`,
    },
    { icon: 'pin' as const, text: shop.address.replace(`${shop.city}, `, '') },
    { icon: 'clock' as const, text: shop.hoursText[0] },
  ]
  return (
    <section id="top" className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-ink">
      {hero.photo ? (
        <>
          <picture className="absolute inset-0 -z-20">
            {hero.photoMobile && <source media="(max-width: 767px)" srcSet={assetUrl(hero.photoMobile)} />}
            <img src={assetUrl(hero.photo)} alt="" fetchPriority="high" className="size-full object-cover object-[70%_center]" />
          </picture>
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/75 to-ink/30 md:bg-linear-to-r md:from-ink md:via-ink/80 md:to-ink/10"
          />
        </>
      ) : (
        <>
          {/* No photo: warm lamp glow over charcoal, a spruce shadow and a large monogram. */}
          <div
            aria-hidden
            className="absolute inset-0 -z-20 bg-[radial-gradient(42rem_32rem_at_82%_18%,rgb(226_200_143/0.22),transparent_65%),radial-gradient(36rem_28rem_at_8%_95%,rgb(31_74_53/0.55),transparent_70%),radial-gradient(30rem_24rem_at_100%_100%,rgb(165_97_46/0.18),transparent_70%),linear-gradient(160deg,#1f1b16,#14120f_55%,#100e0c)]"
          />
        </>
      )}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgb(10_9_7/0.6))]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-(image:--grain)" />

      <div className="mx-auto w-full max-w-6xl px-5 pt-32 pb-10 md:px-8 md:pb-16">
        <div className="grid items-end gap-12 lg:grid-cols-[1fr_22rem]">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-caption font-semibold tracking-[0.18em] text-gold uppercase">
              <span className="h-px w-8 bg-gold/70" />
              {hero.eyebrow}
            </p>
            <h1 className="pt-5 font-serif font-medium">
              <span className="block text-hero md:text-hero-lg">{hero.title}</span>
              <span className="block pt-1 text-headline text-gold-soft italic md:text-hero">{hero.titleAccent}</span>
            </h1>
            <p className="max-w-lg pt-6 text-lead text-fg-2">{hero.subtitle}</p>
            <div className="flex flex-col gap-3 pt-9 sm:flex-row">
              <BookLink size="lg">Записаться онлайн</BookLink>
              <button type="button" onClick={() => scrollToId('services')} className={buttonClass('outline', 'lg')}>
                Услуги и цены
              </button>
            </div>
          </div>
          <aside className="hidden rounded-card bg-ink/70 p-2 ring-1 ring-gold/30 backdrop-blur-sm lg:block">
            <div className="rounded-control p-6 ring-1 ring-gold/15">
              <p className="text-center text-caption font-semibold tracking-[0.18em] text-gold uppercase">Популярное</p>
              <ul className="flex flex-col pt-4">
                {popular.map((s) => (
                  <li key={s.id}>
                    <a
                      href={bookingUrl(site.booking, s.yclientsId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-baseline gap-2 border-b border-gold/15 py-3"
                    >
                      <span className="font-serif text-lead transition group-hover:text-gold-soft">{s.name}</span>
                      <span aria-hidden className="min-w-4 flex-1 border-b border-dotted border-gold/30" />
                      <span className="font-serif text-lead whitespace-nowrap text-gold lining-nums">
                        {formatPrice(s.price, site.currency)}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => scrollToId('services')}
                className="flex w-full items-center justify-center gap-2 pt-5 text-body font-semibold text-gold transition hover:text-gold-soft"
              >
                Весь прайс <Icon name="arrow-right" size={16} />
              </button>
            </div>
          </aside>
        </div>
        <ul className="mt-14 grid gap-3 border-t border-gold/25 pt-6 text-body text-fg-2 sm:grid-cols-3 md:mt-20">
          {facts.map((f) => (
            <li key={f.icon} className="flex items-center gap-3">
              <Icon name={f.icon} size={18} className="text-gold" />
              {f.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
