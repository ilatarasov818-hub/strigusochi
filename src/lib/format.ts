export function formatPrice(amount: number, currency = '₽'): string {
  const grouped = String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return `${grouped} ${currency}`
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return `${m} мин`
  return m ? `${h} ч ${m} мин` : `${h} ч`
}

/** "12 отзывов", "1 отзыв", "3 отзыва". */
export function plural(n: number, one: string, few: string, many: string): string {
  const d = n % 10
  const dd = n % 100
  if (d === 1 && dd !== 11) return one
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return few
  return many
}
