import { describe, expect, it } from 'vitest'
import { formatRating, parseReviewInput } from './review'

describe('review input', () => {
  it('accepts a normal review and trims it', () => {
    expect(parseReviewInput({ name: ' Иван ', rating: 5, text: '  Отличная стрижка!\n\n\n\nСпасибо ' })).toEqual({
      ok: true,
      input: { name: 'Иван', rating: 5, text: 'Отличная стрижка!\n\nСпасибо' },
    })
  })

  it('rejects bad fields', () => {
    const r = parseReviewInput({ name: 'И', rating: 6, text: 'ок' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['name', 'rating', 'text'])
    expect(parseReviewInput({ name: 'Иван', rating: 4.5, text: 'Отличная стрижка' }).ok).toBe(false)
    expect(parseReviewInput({ name: 'Иван', rating: 5, text: 'x'.repeat(1001) }).ok).toBe(false)
    expect(parseReviewInput(null).ok).toBe(false)
  })
})

it('formats the rating with one decimal', () => {
  expect(formatRating(5)).toBe('5.0')
  expect(formatRating(4.3)).toBe('4.3')
})
