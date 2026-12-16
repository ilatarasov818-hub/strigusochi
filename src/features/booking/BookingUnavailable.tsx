import { LinkButton } from '../../ui/Button'
import { Ornament } from '../../ui/Section'
import { BookingShell, HomeLink } from './BookingShell'
import { TELEGRAM, TELEGRAM_URL } from './contact'


/** Shown when the booking service is not set up or does not answer: send people to Telegram instead. */
export function BookingUnavailable() {
  return (
    <BookingShell>
      <section className="flex animate-rise flex-col items-center gap-5 pt-[12vh] text-center">
        <p className="text-caption font-semibold tracking-[0.18em] text-gold uppercase">Онлайн-запись</p>
        <h1 className="font-serif text-headline font-medium text-balance">Онлайн-запись скоро заработает</h1>
        <Ornament className="w-32" />
        <p className="max-w-xs text-lead text-fg-2">
          А пока напишите в Telegram <span className="whitespace-nowrap text-gold-soft">@{TELEGRAM}</span> — подберём
          удобное время.
        </p>
        <div className="flex w-full flex-col gap-3 pt-3">
          <LinkButton href={TELEGRAM_URL} size="lg" block icon="send">
            Написать в Telegram
          </LinkButton>
          <HomeLink className="py-2 text-body font-semibold text-gold transition hover:text-gold-soft">
            На главную
          </HomeLink>
        </div>
      </section>
    </BookingShell>
  )
}
