import { plural } from '../../lib/format'
import { site } from '../../site.config'
import { LinkButton } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { Band, Ornament } from '../../ui/Section'
import { BookLink } from './BookLink'

export function Reviews() {
  const { barber, booking } = site
  const count = `${barber.reviewsCount} ${plural(barber.reviewsCount, 'отзыв', 'отзыва', 'отзывов')}`
  return (
    <Band tone="green" id="reviews">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <p className="text-caption font-semibold tracking-[0.18em] text-gold uppercase">Отзывы клиентов</p>
        <p className="pt-6 font-serif text-[6rem] leading-none font-medium lining-nums md:text-[8rem]">{barber.rating}</p>
        <span className="flex gap-1.5 pt-4 text-gold" aria-label={`Рейтинг ${barber.rating} из 5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Icon key={i} name="star" size={22} className="fill-current" />
          ))}
        </span>
        <p className="pt-5 font-serif text-display font-medium">{count} на yclients</p>
        <Ornament className="w-40 py-6" />
        <p className="text-lead text-fg-2">Отзывы оставляют клиенты после визита в онлайн-журнале барбершопа — там их можно прочитать полностью.</p>
        <div className="flex w-full flex-col gap-3 pt-9 sm:w-auto sm:flex-row">
          <LinkButton href={booking.reviewsUrl} variant="outline" size="lg" icon="star">
            Читать отзывы
          </LinkButton>
          <BookLink size="lg" variant="gold" />
        </div>
      </div>
    </Band>
  )
}
