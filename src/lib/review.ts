/** A client's review. Only published ones are shown on the site. */
export type ReviewStatus = 'pending' | 'published' | 'hidden'

export type Review = {
  id: string
  name: string
  /** 1–5 stars. */
  rating: number
  text: string
  status: ReviewStatus
  createdAt: string
}

export type PublicReview = Omit<Review, 'status'>

export type ReviewSummary = { count: number; /** Average of published ratings, 0 when there are none. */ average: number }

export type ReviewInput = { name: string; rating: number; text: string }

export type ReviewErrors = Partial<Record<keyof ReviewInput, string>>

export const REVIEW_LIMITS = { name: 60, textMin: 10, text: 1000 }

export function reviewErrors(name: string, rating: number, text: string): ReviewErrors {
  const errors: ReviewErrors = {}
  const n = name.trim()
  const t = text.trim()
  if (n.length < 2) errors.name = 'Укажите имя'
  else if (n.length > REVIEW_LIMITS.name) errors.name = 'Слишком длинное имя'
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = 'Поставьте оценку'
  if (t.length < REVIEW_LIMITS.textMin) errors.text = 'Напишите хотя бы пару слов'
  else if (t.length > REVIEW_LIMITS.text) errors.text = `Не больше ${REVIEW_LIMITS.text} символов`
  return errors
}

export type ParsedReview = { ok: true; input: ReviewInput } | { ok: false; errors: ReviewErrors }

/** Validate an untrusted review body (server side). */
export function parseReviewInput(body: unknown): ParsedReview {
  const b = (body ?? {}) as Record<string, unknown>
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const input = {
    name: str(b.name).trim(),
    rating: typeof b.rating === 'number' ? b.rating : 0,
    // Collapse runs of blank lines, keep paragraphs.
    text: str(b.text).trim().replace(/\n{3,}/g, '\n\n'),
  }
  const errors = reviewErrors(input.name, input.rating, input.text)
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, input }
}

/** "4.8" (one decimal, dot like the rest of the site). */
export function formatRating(average: number): string {
  return average.toFixed(1)
}
