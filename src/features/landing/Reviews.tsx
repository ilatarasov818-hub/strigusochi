import { useState } from 'react'
import type { Resource } from '../../data/hooks'
import { formatDateFull, plural } from '../../lib/format'
import { formatRating, type PublicReview, type ReviewSummary } from '../../lib/review'
import { Button } from '../../ui/Button'
import { Loading } from '../../ui/Loading'
import { Band, Heading, Ornament } from '../../ui/Section'
import { Stars } from '../../ui/Stars'
import { BookLink } from './BookLink'
import { ReviewForm } from './ReviewForm'

export type ReviewsData = { reviews: PublicReview[]; summary: ReviewSummary }

const PAGE = 4

export const reviewsCount = (n: number) => `${n} ${plural(n, 'отзыв', 'отзыва', 'отзывов')}`

function ReviewCard({ review }: { review: PublicReview }) {
  return (
    <li className="flex animate-rise flex-col gap-3 rounded-card bg-ink/30 p-5 ring-1 ring-gold/20 md:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-serif text-title font-medium">{review.name}</p>
          <p className="text-caption text-fg-3">{formatDateFull(review.createdAt)}</p>
        </div>
        <Stars value={review.rating} size={16} className="pt-1.5" />
      </div>
      <p className="text-body break-words whitespace-pre-line text-fg-2">{review.text}</p>
    </li>
  )
}

function ReviewList({ reviews }: { reviews: PublicReview[] }) {
  const [shown, setShown] = useState(PAGE)
  const rest = reviews.length - shown
  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2">
        {reviews.slice(0, shown).map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </ul>
      {rest > 0 && (
        <div className="flex justify-center pt-6">
          <Button variant="outline" onClick={() => setShown((n) => n + PAGE)}>
            Показать ещё
          </Button>
        </div>
      )}
    </>
  )
}

function Summary({ summary }: { summary: ReviewSummary }) {
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-3 pt-8 pb-10">
      <p className="font-serif text-[5rem] leading-none font-medium lining-nums md:text-[6.5rem]">{formatRating(summary.average)}</p>
      <div className="flex flex-col gap-2 pb-2">
        <Stars value={summary.average} size={22} />
        <p className="text-lead text-fg-2">
          {reviewsCount(summary.count)} · средняя оценка
        </p>
      </div>
    </div>
  )
}

function FirstReview() {
  return (
    <div className="flex flex-col gap-5 pt-8">
      <p className="max-w-xl text-lead text-fg-2">
        Здесь пока нет отзывов. Уже были на стрижке? Расскажите, как прошёл визит: ваш отзыв поможет другим выбрать
        мастера.
      </p>
      <Stars value={0} size={26} />
    </div>
  )
}

/** Approved reviews with the average, plus the «Оставить отзыв» form. Without the API: a calm stub, no form. */
export function Reviews({ data }: { data: Resource<ReviewsData> }) {
  if (data.error != null && !data.data) {
    return (
      <Band tone="green" id="reviews">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <Heading eyebrow="Отзывы клиентов" title="Спасибо, что выбираете нас" center />
          <Ornament className="w-40 py-6" />
          <p className="text-lead text-fg-2">Отзывы клиентов скоро появятся здесь.</p>
          <div className="flex w-full flex-col pt-9 sm:w-auto">
            <BookLink size="lg" variant="gold" />
          </div>
        </div>
      </Band>
    )
  }

  const loaded = data.data
  const empty = loaded && loaded.summary.count === 0
  return (
    <Band tone="green" id="reviews">
      <div className="grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <div className="min-w-0">
          <Heading eyebrow="Отзывы клиентов" title={empty ? 'Будьте первым' : 'Что говорят клиенты'} />
          {!loaded && <Loading label="Загружаем отзывы…" />}
          {empty && <FirstReview />}
          {loaded && !empty && (
            <>
              <Summary summary={loaded.summary} />
              <ReviewList reviews={loaded.reviews} />
            </>
          )}
        </div>
        <aside className="self-start rounded-card bg-ink/40 p-2 ring-1 ring-gold/30 backdrop-blur-sm lg:sticky lg:top-24">
          <div className="rounded-control p-5 ring-1 ring-gold/15 md:p-6">
            <p className="text-center text-caption font-semibold tracking-[0.18em] text-gold uppercase">Оставить отзыв</p>
            <Ornament className="py-4" />
            <ReviewForm />
          </div>
        </aside>
      </div>
    </Band>
  )
}
