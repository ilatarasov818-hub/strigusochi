import { Hono, type Context } from 'hono'
import { cors } from 'hono/cors'
import { formatDateLong, formatPrice, formatRange } from '../../src/lib/format'
import { clientState } from '../../src/lib/manage'
import { parseReviewInput, type PublicReview, type Review } from '../../src/lib/review'
import { prettyPhone } from '../../src/lib/phone'
import { parseSettings, pickSettings } from '../../src/lib/settings'
import { availability, freeSlots } from '../../src/lib/slots'
import { addDays, daysBetween, isDate, nowIn } from '../../src/lib/time'
import type { Booking, BookingInput, Business, DaySlots, Now } from '../../src/lib/types'
import { parseBookingInput } from '../../src/lib/validate'
import type { Notifier } from './notifier'
import { Store, type D1Like } from './store'
import { YclientsError, type Yclients, type YclientsRecord } from './yclients'

export type Deps = {
  db: D1Like
  business: Business
  notifier: Notifier
  /** Empty = the cabinet is closed (every admin call is 401). */
  adminPassword: string
  /** Chat for notifications set by the owner (TELEGRAM_CHAT_ID); otherwise the chat linked from the cabinet. */
  fixedChatId?: string
  /** Origins allowed to call the API from a browser. */
  origins?: string[]
  clock?: () => Date
  /** Set = one schedule with the barbershop: free times come from YCLIENTS and bookings are created there. */
  yclients?: Yclients
}

export const SITE_ORIGINS = ['https://ilatarasov818-hub.github.io']
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/

function escapeHtml(text: string): string {
  return text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)
}

async function sameSecret(a: string, b: string): Promise<boolean> {
  const hash = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
  const [x, y] = await Promise.all([hash(a), hash(b)])
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}

function randomToken(bytes = 16): string {
  const raw = crypto.getRandomValues(new Uint8Array(bytes))
  return btoa(String.fromCharCode(...raw)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function bookingMessage(title: string, b: Booking, currency: string, note?: string): string {
  const lines = [
    `<b>${title}</b>`,
    `${escapeHtml(b.serviceName)} · ${formatPrice(b.price, currency)}`,
    `${formatDateLong(b.date)}, ${formatRange(b.start, b.duration)}`,
    `${escapeHtml(b.name)}, ${prettyPhone(b.phone)}`,
  ]
  if (b.comment) lines.push(`💬 ${escapeHtml(b.comment)}`)
  if (note) lines.push(note)
  return lines.join('\n')
}

/** Reviews one sender (IP) may leave per hour. */
export const REVIEWS_PER_HOUR = 3

export function reviewMessage(r: Review): string {
  return [
    '<b>⭐ Новый отзыв</b>',
    `${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)} · ${escapeHtml(r.name)}`,
    escapeHtml(r.text),
    '',
    'На сайте он появится после того, как вы его опубликуете: кабинет мастера → «Отзывы».',
  ].join('\n')
}

const publicReview = (r: Review): PublicReview => ({ id: r.id, name: r.name, rating: r.rating, text: r.text, createdAt: r.createdAt })

async function sha256(text: string): Promise<string> {
  const raw = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
  return Array.from(raw, (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Run after the response when the platform allows it (Workers), otherwise wait (tests). */
async function later(c: Context, task: Promise<unknown>) {
  let ctx: { waitUntil(p: Promise<unknown>): void } | undefined
  try {
    ctx = c.executionCtx
  } catch {
    ctx = undefined
  }
  if (ctx) ctx.waitUntil(task)
  else await task
}

export function createApp({
  db,
  business: base,
  notifier,
  adminPassword,
  fixedChatId,
  origins = SITE_ORIGINS,
  clock = () => new Date(),
  yclients,
}: Deps) {
  const store = new Store(db)
  const app = new Hono()

  app.use(
    '/api/*',
    cors({
      origin: (origin) => (origins.includes(origin) || LOCAL.test(origin) ? origin : null),
      allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowHeaders: ['content-type', 'authorization'],
      maxAge: 86400,
    }),
  )

  // Defaults plus whatever the master changed in the cabinet.
  const biz = async (): Promise<Business> => ({ ...base, ...(await store.settings()) })
  const nowOf = (b: Business) => nowIn(b.timezone, clock())
  const chatId = async () => fixedChatId || (await store.notifyChatId())

  const notify = (c: Context, text: string) =>
    later(
      c,
      chatId().then((id) => (id ? notifier.send(id, text) : false)),
    )

  // --- One schedule with the barbershop (YCLIENTS) ---

  const ycId = (serviceId: string) => yclients?.config.services[serviceId]
  /** With YCLIENTS only services that have a pair there can be booked online. */
  const bookable = (b: Business): Business => (yclients ? { ...b, services: b.services.filter((s) => ycId(s.id)) } : b)

  /**
   * Free times from YCLIENTS, as far ahead as the barbershop opens booking there.
   * Asked without a service, like the YCLIENTS widget: every service sees the same times.
   * Whether the chosen service fits is checked when booking.
   */
  async function yclientsDays(b: Business, serviceId: string, now: Now): Promise<DaySlots[]> {
    const ahead = (days: number) => Array.from({ length: days }, (_, i) => addDays(now.date, i))
    if (!yclients || !ycId(serviceId)) return ahead(b.horizonDays).map((date) => ({ date, slots: [] }))
    const open = new Set((await yclients.dates()).filter((d) => d >= now.date))
    const last = [...open].sort().at(-1)
    const dates = last ? ahead(daysBetween(now.date, last) + 1) : []
    // Closed days cost no request: Workers allow only 50 subrequests per call.
    return Promise.all(
      dates.map(async (date) => ({ date, slots: open.has(date) ? (await yclients.times(date)).map((t) => t.start) : [] })),
    )
  }

  /**
   * The YCLIENTS record for a new or moved booking: the time must still be free there,
   * and the service must fit before the next appointment (YCLIENTS checks that).
   */
  async function yclientsRecord(serviceId: number, date: string, start: number, who: { name: string; phone: string; comment: string }) {
    const slot = (await yclients!.times(date, true)).find((t) => t.start === start)
    if (!slot) throw new YclientsError('taken', `YCLIENTS: ${date} ${start} is not free`)
    try {
      await yclients!.check(serviceId, slot.datetime)
    } catch (err) {
      // The time is free (just checked), so a "no" here means this service is too long for the gap.
      if (err instanceof YclientsError && err.kind === 'taken') throw new YclientsError('too_short', err.message)
      throw err
    }
    const comment = who.comment ? `Запись с сайта: ${who.comment}` : 'Запись с сайта'
    const rec = await yclients!.record({ serviceId, datetime: slot.datetime, phone: who.phone, name: who.name, comment })
    yclients!.forget()
    return rec
  }

  /** Deletes the booking's YCLIENTS record; a warning line for the master when that did not work. */
  async function yclientsCancel(bk: Booking, what = 'Запись'): Promise<string | undefined> {
    if (!yclients || !bk.yclients) return undefined
    const ok = await yclients.cancel(bk.yclients)
    yclients.forget()
    return ok ? undefined : `⚠️ ${what} в YCLIENTS не удалилась — удалите её там вручную.`
  }

  const yclientsFailed = (c: Context, err: unknown) => {
    if (!(err instanceof YclientsError)) throw err
    console.error(err.message)
    if (err.kind === 'taken') return c.json({ error: 'slot_taken' }, 409)
    if (err.kind === 'too_short') return c.json({ error: 'slot_too_short' }, 409)
    if (err.kind === 'refused') return c.json({ error: 'booking_refused' }, 422)
    return c.json({ error: 'schedule_unavailable' }, 503)
  }

  app.get('/', (c) => c.text('Онлайн-запись: API работает.'))

  app.get('/api/business', async (c) => {
    const b = await biz()
    return c.json({ business: bookable(b), today: nowOf(b).date, schedule: yclients ? 'yclients' : 'own' })
  })

  app.get('/api/availability', async (c) => {
    const b = bookable(await biz())
    const svc = b.services.find((s) => s.id === (c.req.query('service') ?? ''))
    if (!svc) return c.json({ error: 'unknown_service' }, 404)
    const now = nowOf(b)
    if (yclients) {
      try {
        return c.json({ days: await yclientsDays(b, svc.id, now) })
      } catch (err) {
        return yclientsFailed(c, err)
      }
    }
    return c.json({ days: availability(b, svc.duration, await store.bookings(now.date), now) })
  })

  app.post('/api/bookings', async (c) => {
    const body = await c.req.json().catch(() => null)
    // Hidden field only bots fill in.
    if (body?.website) return c.json({ error: 'bad_request' }, 400)
    const parsed = parseBookingInput(body)
    if (!parsed.ok) return c.json({ error: parsed.message, fields: parsed.errors }, 400)
    const { input } = parsed
    const b = bookable(await biz())
    const svc = b.services.find((s) => s.id === input.serviceId)
    if (!svc) return c.json({ error: 'unknown_service' }, 404)
    const now = nowOf(b)
    if (yclients) return bookInYclients(c, b, svc, input)
    if (!freeSlots(b, input.date, svc.duration, await store.bookings(now.date), now).includes(input.start)) {
      return c.json({ error: 'slot_taken' }, 409)
    }
    const booking: Booking = {
      id: crypto.randomUUID(),
      serviceId: svc.id,
      serviceName: svc.name,
      price: svc.price,
      date: input.date,
      start: input.start,
      duration: svc.duration,
      name: input.name,
      phone: input.phone,
      comment: input.comment,
      status: 'active',
      createdAt: clock().toISOString(),
      token: randomToken(),
    }
    // The check above is for a friendly answer; this insert is what really guards the slot.
    if (!(await store.addBooking(booking))) return c.json({ error: 'slot_taken' }, 409)
    await notify(c, bookingMessage('🆕 Новая запись', booking, b.currency))
    return c.json({ booking }, 201)
  })

  async function bookInYclients(c: Context, b: Business, svc: Business['services'][number], input: BookingInput) {
    let rec: YclientsRecord
    try {
      rec = await yclientsRecord(ycId(svc.id)!, input.date, input.start, { name: input.name, phone: input.phone, comment: input.comment ?? '' })
    } catch (err) {
      if (err instanceof YclientsError && (err.kind === 'refused' || err.kind === 'unavailable')) {
        // The client gets the phone fallback; the master still learns who wanted which time.
        const why = err.kind === 'refused' ? 'YCLIENTS отказал' : 'YCLIENTS не ответил'
        const lost = [
          `<b>⚠️ Клиент не смог записаться онлайн</b> (${why})`,
          `${escapeHtml(svc.name)}, ${formatDateLong(input.date)}, ${formatRange(input.start, svc.duration)}`,
          `${escapeHtml(input.name)}, ${prettyPhone(input.phone)}`,
        ].join('\n')
        await notify(c, lost)
      }
      return yclientsFailed(c, err)
    }
    const booking: Booking = {
      id: crypto.randomUUID(),
      serviceId: svc.id,
      serviceName: svc.name,
      price: svc.price,
      date: input.date,
      start: input.start,
      duration: svc.duration,
      name: input.name,
      phone: input.phone,
      comment: input.comment ?? '',
      status: 'active',
      createdAt: clock().toISOString(),
      token: randomToken(),
      yclients: rec,
    }
    // YCLIENTS just gave this time away, so anything overlapping it here is out of date.
    await store.releaseOverlaps(booking.date, booking.start, booking.start + booking.duration)
    if (!(await store.addBooking(booking))) {
      await yclientsCancel(booking)
      return c.json({ error: 'slot_taken' }, 409)
    }
    await notify(c, bookingMessage('🆕 Новая запись', booking, b.currency, 'Уже в расписании YCLIENTS.'))
    return c.json({ booking }, 201)
  }

  app.get('/api/reviews', async (c) => {
    const [reviews, { count, sum }] = await Promise.all([store.reviews('published', 100), store.reviewStats()])
    const average = count ? Math.round((sum / count) * 10) / 10 : 0
    return c.json({ reviews: reviews.map(publicReview), summary: { count, average } })
  })

  app.post('/api/reviews', async (c) => {
    const body = await c.req.json().catch(() => null)
    // Hidden field only bots fill in.
    if (body?.website) return c.json({ error: 'bad_request' }, 400)
    const parsed = parseReviewInput(body)
    if (!parsed.ok) return c.json({ error: 'bad_review', fields: parsed.errors }, 400)
    const ip = c.req.header('cf-connecting-ip') ?? ''
    const ipHash = ip ? await sha256(`review:${ip}`) : ''
    const now = clock()
    const hourAgo = new Date(now.getTime() - 3600_000).toISOString()
    if (ipHash && (await store.reviewsFrom(ipHash, hourAgo)) >= REVIEWS_PER_HOUR) return c.json({ error: 'too_many' }, 429)
    const review = await store.addReview(crypto.randomUUID(), parsed.input, ipHash, now.toISOString())
    await notify(c, reviewMessage(review))
    return c.json({ review: publicReview(review) }, 201)
  })

  // The client's own link: the token is the only credential, so it is long and random.
  const mine = (token: string) => (token.length >= 16 ? store.byToken(token) : Promise.resolve(null))

  app.get('/api/my/:token', async (c) => {
    const bk = await mine(c.req.param('token'))
    if (!bk) return c.json({ error: 'not_found' }, 404)
    const b = await biz()
    return c.json({ booking: bk, state: clientState(bk, b, nowOf(b)) })
  })

  app.get('/api/my/:token/availability', async (c) => {
    const bk = await mine(c.req.param('token'))
    if (!bk) return c.json({ error: 'not_found' }, 404)
    const b = await biz()
    const now = nowOf(b)
    if (yclients) {
      try {
        return c.json({ days: await yclientsDays(b, bk.serviceId, now) })
      } catch (err) {
        return yclientsFailed(c, err)
      }
    }
    const others = (await store.bookings(now.date)).filter((o) => o.id !== bk.id)
    return c.json({ days: availability(b, bk.duration, others, now) })
  })

  app.post('/api/my/:token/cancel', async (c) => {
    const bk = await mine(c.req.param('token'))
    if (!bk) return c.json({ error: 'not_found' }, 404)
    const b = await biz()
    if (clientState(bk, b, nowOf(b)) !== 'active') return c.json({ error: 'too_late' }, 409)
    const booking = (await store.cancelBooking(bk.id, 'client'))!
    const warning = await yclientsCancel(bk)
    await notify(c, bookingMessage('❌ Клиент отменил запись', booking, b.currency, warning))
    return c.json({ booking, state: clientState(booking, b, nowOf(b)) })
  })

  app.post('/api/my/:token/reschedule', async (c) => {
    const bk = await mine(c.req.param('token'))
    if (!bk) return c.json({ error: 'not_found' }, 404)
    const b = await biz()
    const now = nowOf(b)
    if (clientState(bk, b, now) !== 'active') return c.json({ error: 'too_late' }, 409)
    const body = await c.req.json().catch(() => null)
    const date = typeof body?.date === 'string' ? body.date : ''
    const start = body?.start
    if (!isDate(date) || !Number.isInteger(start)) return c.json({ error: 'bad_slot' }, 400)
    const was = `Было: ${formatDateLong(bk.date)}, ${formatRange(bk.start, bk.duration)}`
    if (yclients) {
      const id = ycId(bk.serviceId)
      if (!id) return c.json({ error: 'slot_taken' }, 409)
      let rec: YclientsRecord
      try {
        rec = await yclientsRecord(id, date, start, bk)
      } catch (err) {
        return yclientsFailed(c, err)
      }
      // The new record is in place; now drop the old one.
      const warning = await yclientsCancel(bk, 'Старая запись')
      await store.releaseOverlaps(date, start, start + bk.duration, bk.id)
      const booking = (await store.relocate(bk.id, date, start, bk.duration, rec))!
      await notify(c, bookingMessage('🔁 Клиент перенёс запись', booking, b.currency, [was, warning].filter(Boolean).join('\n')))
      return c.json({ booking, state: clientState(booking, b, now) })
    }
    const others = (await store.bookings(now.date)).filter((o) => o.id !== bk.id)
    if (!freeSlots(b, date, bk.duration, others, now).includes(start)) return c.json({ error: 'slot_taken' }, 409)
    const booking = await store.moveBooking(bk, date, start)
    if (!booking) return c.json({ error: 'slot_taken' }, 409)
    await notify(c, bookingMessage('🔁 Клиент перенёс запись', booking, b.currency, was))
    return c.json({ booking, state: clientState(booking, b, now) })
  })

  const admin = new Hono()
  admin.use(async (c, next) => {
    const token = c.req.header('authorization')?.replace(/^Bearer /, '') ?? ''
    if (!adminPassword || !(await sameSecret(token, adminPassword))) return c.json({ error: 'unauthorized' }, 401)
    await next()
  })

  admin.get('/bookings', async (c) => {
    const b = await biz()
    const now = nowOf(b)
    // The last three months are enough for the cabinet's "past" tab.
    return c.json({ bookings: await store.bookings(addDays(now.date, -90)), now })
  })

  admin.post('/bookings/:id/cancel', async (c) => {
    const found = await store.byId(c.req.param('id'))
    if (!found) return c.json({ error: 'not_found' }, 404)
    const booking = (await store.cancelBooking(found.id, 'master'))!
    if (found.status === 'active') {
      const warning = await yclientsCancel(found)
      await notify(c, bookingMessage('❌ Запись отменена', booking, (await biz()).currency, warning))
    }
    return c.json({ booking })
  })

  admin.get('/reviews', async (c) => c.json({ reviews: await store.reviews() }))

  for (const [action, status] of [['publish', 'published'], ['hide', 'hidden']] as const) {
    admin.post(`/reviews/:id/${action}`, async (c) => {
      const review = await store.setReviewStatus(c.req.param('id'), status)
      return review ? c.json({ review }) : c.json({ error: 'not_found' }, 404)
    })
  }

  admin.delete('/reviews/:id', async (c) =>
    (await store.deleteReview(c.req.param('id'))) ? c.json({ deleted: true }) : c.json({ error: 'not_found' }, 404),
  )

  admin.get('/notify', async (c) =>
    c.json({ configured: notifier.configured, linked: Boolean(await chatId()), fixed: Boolean(fixedChatId) }),
  )

  admin.post('/notify/link', async (c) => {
    if (!notifier.configured) return c.json({ error: 'no_token' }, 400)
    const id = await notifier.latestChat()
    if (!id) return c.json({ error: 'no_messages' }, 400)
    await store.setNotifyChatId(id)
    await notifier.send(id, '✅ Готово! Сюда будут приходить новые записи, отмены и отзывы.')
    return c.json({ linked: true })
  })

  admin.post('/notify/test', async (c) => {
    const id = await chatId()
    const ok = id ? await notifier.send(id, '🔔 Проверка: уведомления работают.') : false
    return c.json({ ok })
  })

  admin.get('/settings', async (c) => c.json({ settings: pickSettings(await biz()), schedule: yclients ? 'yclients' : 'own' }))

  admin.put('/settings', async (c) => {
    const parsed = parseSettings(await c.req.json().catch(() => null), () => randomToken(6))
    if (!parsed.ok) return c.json({ error: 'bad_settings', fields: parsed.errors }, 400)
    await store.setSettings(parsed.settings)
    return c.json({ settings: parsed.settings })
  })

  app.route('/api/admin', admin)
  app.notFound((c) => c.json({ error: 'not_found' }, 404))
  app.onError((err, c) => {
    console.error(err)
    return c.json({ error: 'server_error' }, 500)
  })
  return app
}
