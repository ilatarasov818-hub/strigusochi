import { useState, type FormEvent } from 'react'
import { api, ApiError, errorText } from '../../data/api'
import { REVIEW_LIMITS, reviewErrors, type ReviewErrors } from '../../lib/review'
import { Button } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { StarInput } from '../../ui/Stars'
import { ErrorText } from '../../ui/States'
import { TextField } from '../../ui/TextField'

/** «Оставить отзыв»: the review waits for the master's approval before it shows up. */
export function ReviewForm() {
  const [name, setName] = useState('')
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [website, setWebsite] = useState('')
  const [touched, setTouched] = useState(false)
  const [serverErrors, setServerErrors] = useState<ReviewErrors>({})
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const errors = touched ? { ...serverErrors, ...reviewErrors(name, rating, text) } : serverErrors

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (Object.keys(reviewErrors(name, rating, text)).length > 0) return
    setSending(true)
    setError(null)
    setServerErrors({})
    try {
      await api.addReview({ name: name.trim(), rating, text: text.trim(), website })
      setSent(true)
    } catch (err) {
      if (err instanceof ApiError) setServerErrors(err.fields)
      setError(errorText(err))
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <div role="status" className="flex animate-rise flex-col items-center gap-3 py-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-gold/15 text-gold ring-1 ring-gold/40">
          <Icon name="check" size={24} />
        </span>
        <p className="font-serif text-title font-medium">Спасибо! Отзыв появится после проверки.</p>
        <p className="text-body text-fg-2">Мастер прочитает его и опубликует на сайте.</p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="relative flex flex-col gap-4">
      <StarInput value={rating} onChange={setRating} error={errors.rating} />
      <TextField label="Ваше имя" value={name} onChange={setName} error={errors.name} autoComplete="given-name" placeholder="Как вас подписать" />
      <TextField
        label="Отзыв"
        value={text}
        onChange={setText}
        error={errors.text ?? (text.length > REVIEW_LIMITS.text ? `Не больше ${REVIEW_LIMITS.text} символов` : undefined)}
        multiline
        placeholder="Как прошёл визит, что понравилось"
      />
      <input
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="absolute -left-[9999px] size-px opacity-0"
      />
      {error && <ErrorText>{error}</ErrorText>}
      <Button type="submit" variant="gold" size="lg" block loading={sending}>
        Отправить отзыв
      </Button>
      <p className="px-2 text-center text-caption text-fg-3">Отзыв появится на сайте после проверки мастером.</p>
    </form>
  )
}
