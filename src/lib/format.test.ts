import { describe, expect, it } from 'vitest'
import { formatDuration, formatPrice, plural } from './format'

describe('format', () => {
  it('formats money and time', () => {
    expect(formatPrice(12500, '₽')).toBe('12 500 ₽')
    expect(formatDuration(45)).toBe('45 мин')
    expect(formatDuration(90)).toBe('1 ч 30 мин')
    expect(formatDuration(120)).toBe('2 ч')
  })

  it('picks Russian plural forms', () => {
    const f = (n: number) => plural(n, 'отзыв', 'отзыва', 'отзывов')
    expect([1, 3, 5, 11, 12, 21, 22].map(f)).toEqual(['отзыв', 'отзыва', 'отзывов', 'отзывов', 'отзывов', 'отзыв', 'отзыва'])
  })
})
