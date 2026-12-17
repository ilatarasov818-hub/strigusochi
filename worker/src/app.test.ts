import { beforeEach, describe, expect, it } from 'vitest'
import { BIZ } from '../../src/lib/test-fixtures'
import { testD1 } from '../test/d1'
import { createApp } from './app'
import type { Notifier } from './notifier'

// Sunday 2026-10-25, 12:00 Moscow.
const clock = () => new Date('2026-10-25T09:00:00Z')

function setup(opts: { fixedChatId?: string; adminPassword?: string } = {}) {
  const sent: { chat: string; text: string }[] = []
  const notifier: Notifier = {
    configured: true,
    send: async (chat, text) => (sent.push({ chat, text }), true),
    latestChat: async () => '42',
  }
  const db = testD1()
  const app = createApp({ db, business: BIZ, notifier, adminPassword: 'secret', clock, ...opts })
  const last = () => sent.at(-1)?.text ?? ''
  return { app, db, sent, last }
}

const body = { serviceId: 'long', date: '2026-10-26', start: 600, name: 'Иван', phone: '89123456789', comment: '<b>hi</b>' }
const post = (json: unknown, headers: Record<string, string> = {}) => ({
  method: 'POST',
  headers: { 'content-type': 'application/json', ...headers },
  body: JSON.stringify(json),
})
const auth = { authorization: 'Bearer secret' }

describe('booking API on D1', () => {
  let t: ReturnType<typeof setup>
  beforeEach(() => {
    t = setup()
  })

  it('serves business info and availability', async () => {
    const biz = await (await t.app.request('/api/business')).json()
    expect(biz.today).toBe('2026-10-25')
    const { days } = await (await t.app.request('/api/availability?service=long')).json()
    expect(days[1]).toMatchObject({ date: '2026-10-26' })
    expect(days[1].slots).toContain(600)
    expect((await t.app.request('/api/availability?service=nope')).status).toBe(404)
  })

  it('books a free slot once, then refuses the same slot', async () => {
    const first = await t.app.request('/api/bookings', post(body))
    expect(first.status).toBe(201)
    const { booking } = await first.json()
    expect(booking).toMatchObject({ phone: '+79123456789', serviceName: 'Длинная', status: 'active' })

    expect((await t.app.request('/api/bookings', post(body))).status).toBe(409)
    expect((await t.app.request('/api/bookings', post({ ...body, start: 630 }))).status).toBe(409)

    const { days } = await (await t.app.request('/api/availability?service=long')).json()
    expect(days[1].slots).not.toContain(600)
  })

  it('double booking rejected: of simultaneous requests for one slot exactly one wins', async () => {
    const results = await Promise.all(
      Array.from({ length: 5 }, (_, i) => t.app.request('/api/bookings', post({ ...body, name: `Клиент ${i}` }))),
    )
    expect(results.map((r) => r.status).sort()).toEqual([201, 409, 409, 409, 409])
    const rows = t.db.raw.exec("SELECT count(*) FROM bookings WHERE status = 'active'")
    expect(rows[0].values[0][0]).toBe(1)
  })

  it('double booking rejected by the database even when the slot check is bypassed', async () => {
    const { Store } = await import('./store')
    const store = new Store(t.db)
    const base = { ...body, serviceName: 'x', price: 1, duration: 60, status: 'active' as const, createdAt: 'now' }
    expect(await store.addBooking({ ...base, id: 'a', token: 'ta', start: 600 })).toBe(true)
    // Same start, and a shorter one starting inside it.
    expect(await store.addBooking({ ...base, id: 'b', token: 'tb', start: 600 })).toBe(false)
    expect(await store.addBooking({ ...base, id: 'c', token: 'tc', start: 630, duration: 30 })).toBe(false)
    // Right after it ends is fine.
    expect(await store.addBooking({ ...base, id: 'd', token: 'td', start: 660 })).toBe(true)
  })

  it('validates input and drops bots', async () => {
    const bad = await t.app.request('/api/bookings', post({ ...body, phone: '123' }))
    expect(bad.status).toBe(400)
    expect((await bad.json()).fields.phone).toBeTruthy()
    expect((await t.app.request('/api/bookings', post({ ...body, website: 'x' }))).status).toBe(400)
    expect((await t.app.request('/api/bookings', post({ ...body, start: 9 * 60 }))).status).toBe(409)
    expect((await t.app.request('/api/bookings', post({ ...body, serviceId: 'nope' }))).status).toBe(404)
  })

  it('admin auth required: no password, a wrong one, or none configured', async () => {
    expect((await t.app.request('/api/admin/bookings')).status).toBe(401)
    expect((await t.app.request('/api/admin/bookings', { headers: { authorization: 'Bearer nope' } })).status).toBe(401)
    expect((await t.app.request('/api/admin/settings', { method: 'PUT', headers: auth })).status).toBe(400)
    expect((await t.app.request('/api/admin/bookings', { headers: auth })).status).toBe(200)

    const closed = setup({ adminPassword: '' })
    expect((await closed.app.request('/api/admin/bookings', { headers: { authorization: 'Bearer ' } })).status).toBe(401)
  })

  it('notifies the master once linked, and admin cancel frees the slot', async () => {
    await t.app.request('/api/bookings', post(body))
    expect(t.sent).toEqual([])

    const link = await t.app.request('/api/admin/notify/link', post({}, auth))
    expect(await link.json()).toEqual({ linked: true })
    expect(await (await t.app.request('/api/admin/notify', { headers: auth })).json()).toMatchObject({ linked: true })

    const second = await (await t.app.request('/api/bookings', post({ ...body, start: 750 }))).json()
    expect(t.last()).toContain('Новая запись')
    expect(t.last()).toContain('&lt;b&gt;hi&lt;/b&gt;')

    const list = await (await t.app.request('/api/admin/bookings', { headers: auth })).json()
    expect(list.bookings).toHaveLength(2)

    const cancel = await t.app.request(`/api/admin/bookings/${second.booking.id}/cancel`, post({}, auth))
    expect((await cancel.json()).booking).toMatchObject({ status: 'cancelled', cancelledBy: 'master' })
    expect(t.last()).toContain('отменена')
    const { days } = await (await t.app.request('/api/availability?service=long')).json()
    expect(days[1].slots).toContain(750)
    expect((await t.app.request('/api/admin/bookings/nope/cancel', post({}, auth))).status).toBe(404)
  })

  it('sends to TELEGRAM_CHAT_ID when the owner set it', async () => {
    const fixed = setup({ fixedChatId: '777' })
    await fixed.app.request('/api/bookings', post(body))
    expect(fixed.sent).toMatchObject([{ chat: '777' }])
  })

  it('manage token cancel: the client reschedules and cancels by their own link', async () => {
    const { booking } = await (await t.app.request('/api/bookings', post(body))).json()
    expect(booking.token).toMatch(/^[\w-]{20,}$/)
    expect((await t.app.request('/api/my/wrong')).status).toBe(404)
    expect((await t.app.request('/api/my/aaaaaaaaaaaaaaaaaaaaaa')).status).toBe(404)

    const view = await (await t.app.request(`/api/my/${booking.token}`)).json()
    expect(view.state).toBe('active')
    const { days } = await (await t.app.request(`/api/my/${booking.token}/availability`)).json()
    expect(days[1].slots).toContain(600)

    await t.app.request('/api/admin/notify/link', post({}, auth))
    const other = await (await t.app.request('/api/bookings', post({ ...body, start: 780 }))).json()
    const taken = await t.app.request(`/api/my/${booking.token}/reschedule`, post({ date: '2026-10-26', start: 780 }))
    expect(taken.status).toBe(409)

    const moved = await t.app.request(`/api/my/${booking.token}/reschedule`, post({ date: '2026-10-27', start: 660 }))
    expect((await moved.json()).booking).toMatchObject({ date: '2026-10-27', start: 660, status: 'active' })
    expect(t.last()).toContain('перенёс')
    expect(t.last()).toContain('Было:')

    const cancel = await t.app.request(`/api/my/${booking.token}/cancel`, post({}))
    expect(await cancel.json()).toMatchObject({ state: 'cancelled', booking: { cancelledBy: 'client' } })
    expect(t.last()).toContain('Клиент отменил')
    expect((await t.app.request(`/api/my/${booking.token}/cancel`, post({}))).status).toBe(409)
    expect(other.booking.token).not.toBe(booking.token)
    // The freed time is bookable again.
    expect((await t.app.request('/api/bookings', post({ ...body, date: '2026-10-27', start: 660 }))).status).toBe(201)
  })

  it('lets the master edit services, hours and days off', async () => {
    const put = (json: unknown) => ({ ...post(json, auth), method: 'PUT' })
    expect((await t.app.request('/api/admin/settings')).status).toBe(401)
    const { settings } = await (await t.app.request('/api/admin/settings', { headers: auth })).json()
    expect(settings.services).toHaveLength(2)

    const bad = await t.app.request('/api/admin/settings', put({ ...settings, services: [] }))
    expect(bad.status).toBe(400)
    expect((await bad.json()).fields.services).toBeTruthy()

    const next = {
      ...settings,
      name: 'Новое имя',
      hours: { ...settings.hours, mon: null, sun: { start: '15:00', end: '18:00' } },
      daysOff: ['2026-10-27'],
      services: [{ ...settings.services[1], price: 3000 }, { name: 'Массаж', duration: 30, price: 1500 }],
    }
    const saved = await (await t.app.request('/api/admin/settings', put(next))).json()
    expect(saved.settings.services[1].id).toMatch(/^[\w-]+$/)

    const { business } = await (await t.app.request('/api/business')).json()
    expect(business).toMatchObject({ name: 'Новое имя', timezone: 'Europe/Moscow', daysOff: ['2026-10-27'] })
    expect(business.services.map((s: { price: number }) => s.price)).toEqual([3000, 1500])
    // Monday is now closed, Tuesday is a day off, Sunday (today, 12:00) open from 15:00.
    const { days } = await (await t.app.request('/api/availability?service=long')).json()
    expect(days[1].slots).toEqual([])
    expect(days[2].slots).toEqual([])
    expect(days[0].slots[0]).toBe(900)
    expect((await t.app.request('/api/availability?service=short')).status).toBe(404)
  })

  describe('reviews', () => {
    const review = { name: 'Пётр', rating: 4, text: 'Хорошая стрижка, <b>рекомендую</b>' }
    const ip = (n: number) => ({ 'cf-connecting-ip': `10.0.0.${n}` })
    const publicList = async () => (await t.app.request('/api/reviews')).json()
    const adminList = async () => (await (await t.app.request('/api/admin/reviews', { headers: auth })).json()).reviews

    it('create review: a valid one is saved as pending and the master is notified', async () => {
      await t.app.request('/api/admin/notify/link', post({}, auth))
      const res = await t.app.request('/api/reviews', post(review, ip(1)))
      expect(res.status).toBe(201)
      const { review: saved } = await res.json()
      expect(saved).toMatchObject({ name: 'Пётр', rating: 4 })
      expect(saved.status).toBeUndefined()
      expect(t.last()).toContain('Новый отзыв')
      expect(t.last()).toContain('★★★★☆')
      expect(t.last()).toContain('&lt;b&gt;рекомендую')
      expect(await adminList()).toMatchObject([{ id: saved.id, status: 'pending' }])
      // Not public until approved.
      expect(await publicList()).toEqual({ reviews: [], summary: { count: 0, average: 0 } })
    })

    it('create review: invalid input and the honeypot are rejected', async () => {
      const bad = await t.app.request('/api/reviews', post({ ...review, rating: 0, text: 'ок' }))
      expect(bad.status).toBe(400)
      expect(Object.keys((await bad.json()).fields).sort()).toEqual(['rating', 'text'])
      expect((await t.app.request('/api/reviews', post({ ...review, website: 'spam.example' }))).status).toBe(400)
      expect((await t.app.request('/api/reviews', { method: 'POST', body: 'nope' })).status).toBe(400)
      expect(await adminList()).toEqual([])
    })

    it('create review: rate limited per IP', async () => {
      for (let i = 0; i < 3; i++) expect((await t.app.request('/api/reviews', post(review, ip(1)))).status).toBe(201)
      expect((await t.app.request('/api/reviews', post(review, ip(1)))).status).toBe(429)
      expect((await t.app.request('/api/reviews', post(review, ip(2)))).status).toBe(201)
      expect(t.db.raw.exec('SELECT ip_hash FROM reviews')[0].values.flat().every((h) => /^[0-9a-f]{64}$/.test(String(h)))).toBe(true)
    })

    it('public list returns only approved ones, newest first, with the average', async () => {
      const ids: string[] = []
      for (const [i, rating] of [5, 4, 2].entries()) {
        const { review: r } = await (await t.app.request('/api/reviews', post({ ...review, rating }, ip(i)))).json()
        ids.push(r.id)
      }
      // Distinct timestamps for the order check.
      t.db.raw.run(`UPDATE reviews SET created_at = '2026-10-0' || rating || 'T00:00:00Z'`)
      await t.app.request(`/api/admin/reviews/${ids[0]}/publish`, post({}, auth))
      await t.app.request(`/api/admin/reviews/${ids[1]}/publish`, post({}, auth))
      const list = await publicList()
      expect(list.summary).toEqual({ count: 2, average: 4.5 })
      expect(list.reviews.map((r: { rating: number }) => r.rating)).toEqual([5, 4])
      expect(list.reviews[0].status).toBeUndefined()

      await t.app.request(`/api/admin/reviews/${ids[0]}/hide`, post({}, auth))
      expect((await publicList()).summary).toEqual({ count: 1, average: 4 })
      expect((await adminList()).map((r: { status: string }) => r.status).sort()).toEqual(['hidden', 'pending', 'published'])

      const del = await t.app.request(`/api/admin/reviews/${ids[1]}`, { method: 'DELETE', headers: auth })
      expect(await del.json()).toEqual({ deleted: true })
      expect(await publicList()).toEqual({ reviews: [], summary: { count: 0, average: 0 } })
      expect((await t.app.request(`/api/admin/reviews/${ids[1]}`, { method: 'DELETE', headers: auth })).status).toBe(404)
      expect((await t.app.request('/api/admin/reviews/nope/publish', post({}, auth))).status).toBe(404)
    })

    it('admin approve/hide/delete require auth', async () => {
      const { review: r } = await (await t.app.request('/api/reviews', post(review))).json()
      const wrong = { authorization: 'Bearer nope' }
      for (const headers of [{}, wrong]) {
        expect((await t.app.request('/api/admin/reviews', { headers })).status).toBe(401)
        expect((await t.app.request(`/api/admin/reviews/${r.id}/publish`, post({}, headers))).status).toBe(401)
        expect((await t.app.request(`/api/admin/reviews/${r.id}/hide`, post({}, headers))).status).toBe(401)
        expect((await t.app.request(`/api/admin/reviews/${r.id}`, { method: 'DELETE', headers })).status).toBe(401)
      }
      expect(await adminList()).toMatchObject([{ id: r.id, status: 'pending' }])
    })
  })

  it('allows the site and localhost origins only', async () => {
    const pre = (origin: string) =>
      t.app.request('/api/bookings', {
        method: 'OPTIONS',
        headers: { origin, 'access-control-request-method': 'POST' },
      })
    const allow = async (origin: string) => (await pre(origin)).headers.get('access-control-allow-origin')
    expect(await allow('https://ilatarasov818-hub.github.io')).toBe('https://ilatarasov818-hub.github.io')
    expect(await allow('http://localhost:5173')).toBe('http://localhost:5173')
    expect(await allow('https://evil.example')).toBeNull()
  })
})
