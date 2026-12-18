import type { Review, ReviewInput, ReviewStatus } from '../../src/lib/review'
import type { Settings } from '../../src/lib/settings'
import type { Booking } from '../../src/lib/types'

/** The part of Cloudflare D1 the store uses (real D1 and the test stand-in both fit). */
export type D1Stmt = {
  bind(...values: unknown[]): D1Stmt
  first<T = Record<string, unknown>>(): Promise<T | null>
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>
  run(): Promise<{ meta: { changes: number } }>
}
export type D1Like = { prepare(sql: string): D1Stmt }

type Row = {
  id: string
  token: string
  service_id: string
  service_name: string
  price: number
  date: string
  start: number
  duration: number
  name: string
  phone: string
  comment: string
  status: Booking['status']
  cancelled_by: Booking['cancelledBy'] | null
  created_at: string
  yclients_id: number | null
  yclients_hash: string | null
}

function toBooking(r: Row): Booking {
  const b: Booking = {
    id: r.id,
    token: r.token,
    serviceId: r.service_id,
    serviceName: r.service_name,
    price: r.price,
    date: r.date,
    start: r.start,
    duration: r.duration,
    name: r.name,
    phone: r.phone,
    comment: r.comment,
    status: r.status,
    createdAt: r.created_at,
  }
  if (r.cancelled_by) b.cancelledBy = r.cancelled_by
  if (r.yclients_id) b.yclients = { id: Number(r.yclients_id), hash: r.yclients_hash ?? '' }
  return b
}

type ReviewRow = { id: string; name: string; rating: number; text: string; status: ReviewStatus; created_at: string }

const toReview = (r: ReviewRow): Review => ({
  id: r.id,
  name: r.name,
  rating: r.rating,
  text: r.text,
  status: r.status,
  createdAt: r.created_at,
})

/** An active booking on `date` overlapping [start, end), other than `except`. Params: date, end, start, except. */
const OVERLAP = `SELECT 1 FROM bookings WHERE status = 'active' AND date = ? AND start < ? AND start + duration > ? AND id <> ?`

const isUnique = (err: unknown) => /UNIQUE/i.test(String(err))

/** Bookings and settings in D1. Writes that take a slot are single statements, so two clients can't both win it. */
export class Store {
  constructor(private db: D1Like) {}

  /** Bookings from `fromDate` on (all of them without it), in time order. */
  async bookings(fromDate = ''): Promise<Booking[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM bookings WHERE date >= ? ORDER BY date, start')
      .bind(fromDate)
      .all<Row>()
    return results.map(toBooking)
  }

  async byToken(token: string): Promise<Booking | null> {
    const r = await this.db.prepare('SELECT * FROM bookings WHERE token = ?').bind(token).first<Row>()
    return r ? toBooking(r) : null
  }

  async byId(id: string): Promise<Booking | null> {
    const r = await this.db.prepare('SELECT * FROM bookings WHERE id = ?').bind(id).first<Row>()
    return r ? toBooking(r) : null
  }

  /** Saves the booking only if its time is still free. False = someone took it first. */
  async addBooking(b: Booking): Promise<boolean> {
    try {
      const { meta } = await this.db
        .prepare(
          `INSERT INTO bookings (id, token, service_id, service_name, price, date, start, duration, name, phone, comment, status, created_at, yclients_id, yclients_hash)
           SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?
           WHERE NOT EXISTS (${OVERLAP})`,
        )
        .bind(
          b.id, b.token, b.serviceId, b.serviceName, b.price, b.date, b.start, b.duration, b.name, b.phone, b.comment,
          b.createdAt, b.yclients?.id ?? null, b.yclients?.hash ?? null, b.date, b.start + b.duration, b.start, b.id,
        )
        .run()
      return meta.changes === 1
    } catch (err) {
      if (isUnique(err)) return false
      throw err
    }
  }

  /** Moves an active booking only if the new time is free. Null = taken (or no longer active). */
  async moveBooking(b: Booking, date: string, start: number): Promise<Booking | null> {
    try {
      const { meta } = await this.db
        .prepare(`UPDATE bookings SET date = ?, start = ? WHERE id = ? AND status = 'active' AND NOT EXISTS (${OVERLAP})`)
        .bind(date, start, b.id, date, start + b.duration, start, b.id)
        .run()
      return meta.changes === 1 ? this.byId(b.id) : null
    } catch (err) {
      if (isUnique(err)) return null
      throw err
    }
  }

  /**
   * YCLIENTS mode: YCLIENTS just gave this time to a booking, so any active booking here that overlaps it is stale
   * (cancelled or moved in the barbershop's schedule). Marks those cancelled; returns how many.
   */
  async releaseOverlaps(date: string, start: number, end: number, exceptId = ''): Promise<number> {
    const { meta } = await this.db
      .prepare(
        `UPDATE bookings SET status = 'cancelled', cancelled_by = 'master'
         WHERE status = 'active' AND date = ? AND start < ? AND start + duration > ? AND id <> ?`,
      )
      .bind(date, end, start, exceptId)
      .run()
    return meta.changes
  }

  /** YCLIENTS mode: the booking moved to a new YCLIENTS record (overlaps already released). */
  async relocate(id: string, date: string, start: number, duration: number, yclients: { id: number; hash: string }) {
    await this.db
      .prepare(`UPDATE bookings SET date = ?, start = ?, duration = ?, yclients_id = ?, yclients_hash = ? WHERE id = ? AND status = 'active'`)
      .bind(date, start, duration, yclients.id, yclients.hash, id)
      .run()
    return this.byId(id)
  }

  async cancelBooking(id: string, by: 'client' | 'master'): Promise<Booking | null> {
    await this.db
      .prepare(`UPDATE bookings SET status = 'cancelled', cancelled_by = ? WHERE id = ? AND status = 'active'`)
      .bind(by, id)
      .run()
    return this.byId(id)
  }

  private async get(key: string): Promise<string | null> {
    const r = await this.db.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first<{ value: string }>()
    return r?.value ?? null
  }

  private async set(key: string, value: string) {
    await this.db
      .prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value')
      .bind(key, value)
      .run()
  }

  /** What the master changed in the cabinet; overrides the defaults. */
  async settings(): Promise<Partial<Settings>> {
    const raw = await this.get('business')
    return raw ? (JSON.parse(raw) as Partial<Settings>) : {}
  }

  setSettings(settings: Settings) {
    return this.set('business', JSON.stringify(settings))
  }

  notifyChatId() {
    return this.get('notify_chat_id')
  }

  setNotifyChatId(chatId: string) {
    return this.set('notify_chat_id', chatId)
  }

  /** Reviews with `status` (all of them without it), newest first. */
  async reviews(status?: ReviewStatus, limit = 500): Promise<Review[]> {
    const where = status ? 'WHERE status = ?' : ''
    const stmt = this.db.prepare(`SELECT * FROM reviews ${where} ORDER BY created_at DESC, id LIMIT ?`)
    const { results } = await (status ? stmt.bind(status, limit) : stmt.bind(limit)).all<ReviewRow>()
    return results.map(toReview)
  }

  /** Count and sum of the published ratings. */
  async reviewStats(): Promise<{ count: number; sum: number }> {
    const r = await this.db
      .prepare(`SELECT count(*) AS count, coalesce(sum(rating), 0) AS sum FROM reviews WHERE status = 'published'`)
      .first<{ count: number; sum: number }>()
    return { count: Number(r?.count ?? 0), sum: Number(r?.sum ?? 0) }
  }

  /** How many reviews this sender left since `sinceIso`. */
  async reviewsFrom(ipHash: string, sinceIso: string): Promise<number> {
    const r = await this.db
      .prepare('SELECT count(*) AS n FROM reviews WHERE ip_hash = ? AND created_at >= ?')
      .bind(ipHash, sinceIso)
      .first<{ n: number }>()
    return Number(r?.n ?? 0)
  }

  async addReview(id: string, input: ReviewInput, ipHash: string, createdAt: string): Promise<Review> {
    await this.db
      .prepare(`INSERT INTO reviews (id, name, rating, text, status, ip_hash, created_at) VALUES (?, ?, ?, ?, 'pending', ?, ?)`)
      .bind(id, input.name, input.rating, input.text, ipHash, createdAt)
      .run()
    return { id, ...input, status: 'pending', createdAt }
  }

  async setReviewStatus(id: string, status: ReviewStatus): Promise<Review | null> {
    await this.db.prepare('UPDATE reviews SET status = ? WHERE id = ?').bind(status, id).run()
    const r = await this.db.prepare('SELECT * FROM reviews WHERE id = ?').bind(id).first<ReviewRow>()
    return r ? toReview(r) : null
  }

  async deleteReview(id: string): Promise<boolean> {
    const { meta } = await this.db.prepare('DELETE FROM reviews WHERE id = ?').bind(id).run()
    return meta.changes === 1
  }
}
