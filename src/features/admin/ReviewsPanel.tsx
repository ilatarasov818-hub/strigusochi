import { useState } from 'react'
import { errorText } from '../../data/api'
import type { Resource } from '../../data/hooks'
import { formatDateFull } from '../../lib/format'
import type { Review, ReviewStatus } from '../../lib/review'
import { Button } from '../../ui/Button'
import { SectionTitle } from '../../ui/Card'
import { Dialog } from '../../ui/Dialog'
import { Loading } from '../../ui/Loading'
import { Stars } from '../../ui/Stars'
import { EmptyState, ErrorText } from '../../ui/States'

type Action = 'publish' | 'hide' | 'delete'

const GROUPS: { status: ReviewStatus; title: string; hint: string }[] = [
  { status: 'pending', title: 'Ждут проверки', hint: 'Новые отзывы. На сайте их не видно, пока вы их не опубликуете.' },
  { status: 'published', title: 'Опубликованы', hint: 'Видны на сайте и входят в среднюю оценку.' },
  { status: 'hidden', title: 'Скрытые', hint: 'Не видны на сайте. Можно опубликовать снова.' },
]

function ReviewItem({ review, onAction }: { review: Review; onAction: (action: Action, id: string) => Promise<void> }) {
  const [busy, setBusy] = useState<Action | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)

  const run = async (action: Action) => {
    setBusy(action)
    setError(null)
    try {
      await onAction(action, review.id)
      setConfirming(false)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <li className="flex flex-col gap-2 px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-body font-semibold">{review.name}</p>
          <p className="text-caption text-fg-3">{formatDateFull(review.createdAt)}</p>
        </div>
        <Stars value={review.rating} size={16} className="pt-1" />
      </div>
      <p className="text-body break-words whitespace-pre-line text-fg-2">{review.text}</p>
      {error && !confirming && <ErrorText>{error}</ErrorText>}
      <div className="flex flex-wrap justify-end gap-2 pt-1">
        <Button variant="danger" icon="trash" onClick={() => setConfirming(true)} disabled={busy !== null}>
          Удалить
        </Button>
        {review.status === 'published' ? (
          <Button variant="secondary" onClick={() => run('hide')} loading={busy === 'hide'} disabled={busy !== null}>
            Скрыть
          </Button>
        ) : (
          <Button icon="check" onClick={() => run('publish')} loading={busy === 'publish'} disabled={busy !== null}>
            Опубликовать
          </Button>
        )}
      </div>
      <Dialog open={confirming} onClose={() => setConfirming(false)} title="Удалить отзыв?">
        <p className="text-body text-fg-2">
          {review.name}: отзыв удалится насовсем. Если нужно просто убрать его с сайта, нажмите «Скрыть».
        </p>
        {error && <ErrorText>{error}</ErrorText>}
        <div className="flex flex-col gap-2">
          <Button variant="danger" size="lg" block loading={busy === 'delete'} onClick={() => run('delete')}>
            Удалить отзыв
          </Button>
          <Button variant="secondary" size="lg" block onClick={() => setConfirming(false)}>
            Оставить
          </Button>
        </div>
      </Dialog>
    </li>
  )
}

/** Cabinet: new reviews to check, published and hidden ones. */
export function ReviewsPanel({
  reviews,
  onAction,
}: {
  reviews: Resource<{ reviews: Review[] }>
  onAction: (action: Action, id: string) => Promise<void>
}) {
  const list = reviews.data?.reviews
  if (!list && reviews.loading) return <Loading />
  if (!list) return <ErrorText onRetry={reviews.refresh}>{errorText(reviews.error)}</ErrorText>
  if (list.length === 0) {
    return (
      <EmptyState icon="star" title="Отзывов пока нет">
        Когда клиент оставит отзыв на сайте, он появится здесь, а бот пришлёт вам сообщение.
      </EmptyState>
    )
  }

  return (
    <>
      {GROUPS.map((g) => {
        const items = list.filter((r) => r.status === g.status)
        if (items.length === 0 && g.status !== 'pending') return null
        return (
          <section key={g.status} className="animate-rise">
            <SectionTitle>
              {g.title} · {items.length}
            </SectionTitle>
            <p className="px-1 pb-3 text-caption text-fg-2">{items.length ? g.hint : 'Новых отзывов нет — всё проверено.'}</p>
            {items.length > 0 && (
              <ul className="divide-y divide-gold/15 overflow-hidden rounded-card bg-ink-2 ring-1 ring-gold/15">
                {items.map((r) => (
                  <ReviewItem key={r.id} review={r} onAction={onAction} />
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </>
  )
}
