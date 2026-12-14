/**
 * Demo backend: the same `api` surface as booking-app, but bookings live in this browser's
 * localStorage. Business rules come from the shared pure functions in `lib/`.
 */
import { clientState, type ClientView } from '../lib/manage'
import { parseSettings, pickSettings, type Settings } from '../lib/settings'
import { availability, freeSlots } from '../lib/slots'
import { addDays, isDate, nowIn } from '../lib/time'
import type { Booking, BookingInput, Business, DaySlots, Now } from '../lib/types'
import { parseBookingInput } from '../lib/validate'
import { local } from '../platform/web/storage'
import { site } from '../site.config'

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    /** Field errors by name or path (`services.0.price`). */
    public fields: Record<string, string> = {},
  ) {
    super(code)
  }
}

// v2: rebrand — old visitors start fresh instead of keeping the previous shop's settings.
const KEYS = { bookings: 'demo2:bookings', settings: 'demo2:settings', seeded: 'demo2:seeded' }

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = local.get(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const loadBookings = (): Booking[] => readJson<Booking[]>(KEYS.bookings, [])
const saveBookings = (list: Booking[]) => local.set(KEYS.bookings, JSON.stringify(list))
const biz = (): Business => ({ ...site.business, ...readJson<Partial<Settings>>(KEYS.settings, {}) })
const now = (): Now => nowIn(biz().timezone, new Date())
const service = (id: string) => biz().services.find((s) => s.id === id)

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const FAKE_CLIENTS = [
  ['Максим', '+79001112233'],
  ['Никита', '+79184445566'],
  ['Роман', '+79887778899'],
  ['Олег', '+79620001122'],
  ['Павел', '+79285553344'],
  ['Денис', '+79186667788'],
]

/** A few existing bookings on first visit, so the schedule looks lived-in. */
function seed() {
  if (local.get(KEYS.seeded)) return
  local.set(KEYS.seeded, '1')
  const b = biz()
  const n = now()
  const list = loadBookings()
  FAKE_CLIENTS.forEach(([name, phone], i) => {
    const svc = b.services[i % b.services.length]
    const date = addDays(n.date, i % 4)
    const slots = freeSlots(b, date, svc.duration, list, n)
    if (!slots.length) return
    list.push({
      id: crypto.randomUUID(),
      serviceId: svc.id,
      serviceName: svc.name,
      price: svc.price,
      date,
      start: slots[(i * 5 + 3) % slots.length],
      duration: svc.duration,
      name,
      phone,
      comment: '',
      status: 'active',
      createdAt: new Date().toISOString(),
      token: randomToken(),
    })
  })
  saveBookings(list)
}

/** Feels like a network call and keeps loading states visible. */
async function respond<T>(fn: () => T): Promise<T> {
  await new Promise((r) => setTimeout(r, 150))
  seed()
  return fn()
}

function fail(status: number, code: string, fields?: Record<string, string>): never {
  throw new ApiError(status, code, fields)
}

function mine(token: string): Booking {
  return (token && loadBookings().find((b) => b.token === token)) || fail(404, 'not_found')
}

const myView = (b: Booking): ClientView => ({ booking: b, state: clientState(b, biz(), now()) })

function update(id: string, patch: Partial<Booking>): Booking {
  const list = loadBookings()
  const i = list.findIndex((b) => b.id === id)
  if (i < 0) fail(404, 'not_found')
  list[i] = { ...list[i], ...patch }
  saveBookings(list)
  return list[i]
}

function checkPassword(password: string) {
  if (password !== site.adminPassword) fail(401, 'unauthorized')
}

export const api = {
  business: () => respond(() => ({ business: biz(), today: now().date })),

  availability: (serviceId: string) =>
    respond((): { days: DaySlots[] } => {
      const svc = service(serviceId) ?? fail(404, 'unknown_service')
      return { days: availability(biz(), svc.duration, loadBookings(), now()) }
    }),

  book: (raw: BookingInput & { website?: string }) =>
    respond(() => {
      if (raw.website) fail(400, 'bad_request')
      const parsed = parseBookingInput(raw)
      if (!parsed.ok) fail(400, parsed.message, parsed.errors)
      const { input } = parsed
      const svc = service(input.serviceId) ?? fail(404, 'unknown_service')
      const list = loadBookings()
      if (!freeSlots(biz(), input.date, svc.duration, list, now()).includes(input.start)) fail(409, 'slot_taken')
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
        createdAt: new Date().toISOString(),
        token: randomToken(),
      }
      saveBookings([...list, booking])
      return { booking }
    }),

  my: (token: string) => respond(() => myView(mine(token))),

  myAvailability: (token: string) =>
    respond(() => {
      const b = mine(token)
      const others = loadBookings().filter((o) => o.id !== b.id)
      return { days: availability(biz(), b.duration, others, now()) }
    }),

  myCancel: (token: string) =>
    respond(() => {
      const b = mine(token)
      if (clientState(b, biz(), now()) !== 'active') fail(409, 'too_late')
      return myView(update(b.id, { status: 'cancelled', cancelledBy: 'client' }))
    }),

  myReschedule: (token: string, date: string, start: number) =>
    respond(() => {
      const b = mine(token)
      if (clientState(b, biz(), now()) !== 'active') fail(409, 'too_late')
      if (!isDate(date) || !Number.isInteger(start)) fail(400, 'bad_slot')
      const others = loadBookings().filter((o) => o.id !== b.id)
      if (!freeSlots(biz(), date, b.duration, others, now()).includes(start)) fail(409, 'slot_taken')
      return myView(update(b.id, { date, start }))
    }),

  adminBookings: (password: string) =>
    respond(() => {
      checkPassword(password)
      const bookings = loadBookings().sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
      return { bookings, now: now() }
    }),

  cancel: (password: string, id: string) =>
    respond(() => {
      checkPassword(password)
      return { booking: update(id, { status: 'cancelled', cancelledBy: 'master' }) }
    }),

  settings: (password: string) =>
    respond(() => {
      checkPassword(password)
      return { settings: pickSettings(biz()) }
    }),

  saveSettings: (password: string, body: unknown) =>
    respond(() => {
      checkPassword(password)
      const parsed = parseSettings(body, () => randomToken().slice(0, 8))
      if (!parsed.ok) fail(400, 'bad_settings', parsed.errors)
      local.set(KEYS.settings, JSON.stringify(parsed.settings))
      return { settings: parsed.settings }
    }),
}

export function errorText(err: unknown): string {
  if (!(err instanceof ApiError)) return 'Что-то пошло не так. Попробуйте ещё раз.'
  switch (err.code) {
    case 'offline':
      return 'Нет связи. Проверьте интернет и попробуйте ещё раз.'
    case 'slot_taken':
      return 'Это время только что заняли. Выберите другое.'
    case 'too_late':
      return 'Изменить запись уже нельзя: до визита осталось мало времени. Позвоните мастеру.'
    case 'not_found':
      return 'Запись не найдена. Проверьте ссылку.'
    case 'bad_settings':
      return 'Проверьте поля, отмеченные красным.'
    case 'unauthorized':
      return 'Неверный пароль.'
    default:
      return 'Что-то пошло не так. Попробуйте ещё раз.'
  }
}
