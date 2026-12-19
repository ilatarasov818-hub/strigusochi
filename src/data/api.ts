import type { ClientView } from '../lib/manage'
import type { PublicReview, Review, ReviewInput, ReviewSummary } from '../lib/review'
import type { Settings } from '../lib/settings'
import type { Booking, BookingInput, Business, DaySlots, Now } from '../lib/types'
import { site } from '../site.config'

/** Booking API (Cloudflare Worker). Empty = online booking is not set up for this build. */
const BASE = String(import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    /** Field errors by name or path (`services.0.price`). */
    public fields: Record<string, string> = {},
    public path = '',
  ) {
    super(code)
  }
}

async function request<T>(path: string, init: RequestInit & { password?: string } = {}): Promise<T> {
  if (!BASE) throw new ApiError(0, 'not_configured', {}, path)
  const headers: Record<string, string> = { 'content-type': 'application/json' }
  if (init.password) headers.authorization = `Bearer ${init.password}`
  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(0, 'offline', {}, path)
  }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, body.error ?? 'error', body.fields, path)
  return body as T
}

/** Where free times come from: the site's own schedule or the barbershop's YCLIENTS. */
export type ScheduleSource = 'own' | 'yclients'

export type NotifyStatus = { configured: boolean; linked: boolean; fixed: boolean }

export const api = {
  business: () => request<{ business: Business; today: string; schedule?: ScheduleSource }>('/api/business'),
  availability: (serviceId: string) =>
    request<{ days: DaySlots[] }>(`/api/availability?service=${encodeURIComponent(serviceId)}`),
  book: (input: BookingInput) =>
    request<{ booking: Booking }>('/api/bookings', { method: 'POST', body: JSON.stringify(input) }),

  reviews: () => request<{ reviews: PublicReview[]; summary: ReviewSummary }>('/api/reviews'),
  addReview: (input: ReviewInput & { website: string }) =>
    request<{ review: PublicReview }>('/api/reviews', { method: 'POST', body: JSON.stringify(input) }),

  my: (token: string) => request<ClientView>(`/api/my/${encodeURIComponent(token)}`),
  myAvailability: (token: string) => request<{ days: DaySlots[] }>(`/api/my/${encodeURIComponent(token)}/availability`),
  myCancel: (token: string) => request<ClientView>(`/api/my/${encodeURIComponent(token)}/cancel`, { method: 'POST' }),
  myReschedule: (token: string, date: string, start: number) =>
    request<ClientView>(`/api/my/${encodeURIComponent(token)}/reschedule`, {
      method: 'POST',
      body: JSON.stringify({ date, start }),
    }),

  adminBookings: (password: string) => request<{ bookings: Booking[]; now: Now }>('/api/admin/bookings', { password }),
  cancel: (password: string, id: string) =>
    request<{ booking: Booking }>(`/api/admin/bookings/${encodeURIComponent(id)}/cancel`, { method: 'POST', password }),
  settings: (password: string) => request<{ settings: Settings; schedule?: ScheduleSource }>('/api/admin/settings', { password }),
  saveSettings: (password: string, settings: unknown) =>
    request<{ settings: Settings }>('/api/admin/settings', { method: 'PUT', password, body: JSON.stringify(settings) }),
  adminReviews: (password: string) => request<{ reviews: Review[] }>('/api/admin/reviews', { password }),
  publishReview: (password: string, id: string) =>
    request<{ review: Review }>(`/api/admin/reviews/${encodeURIComponent(id)}/publish`, { method: 'POST', password }),
  hideReview: (password: string, id: string) =>
    request<{ review: Review }>(`/api/admin/reviews/${encodeURIComponent(id)}/hide`, { method: 'POST', password }),
  deleteReview: (password: string, id: string) =>
    request<{ deleted: boolean }>(`/api/admin/reviews/${encodeURIComponent(id)}`, { method: 'DELETE', password }),
  notifyStatus: (password: string) => request<NotifyStatus>('/api/admin/notify', { password }),
  notifyLink: (password: string) => request<{ linked: boolean }>('/api/admin/notify/link', { method: 'POST', password }),
  notifyTest: (password: string) => request<{ ok: boolean }>('/api/admin/notify/test', { method: 'POST', password }),
}

/** The booking service itself is missing or down (not a problem with this request): show the fallback. */
export function isUnavailable(err: unknown): boolean {
  if (!(err instanceof ApiError)) return false
  if (err.code === 'offline' || err.code === 'not_configured' || err.code === 'server_error') return true
  if (err.status === 0 || err.status >= 500) return true
  return err.status === 404 && (err.path === '/api/business' || err.path === '/api/reviews')
}

/** The chosen time can't be booked (taken, or the service does not fit): the client goes back to pick another. */
export const isSlotProblem = (err: unknown): err is ApiError =>
  err instanceof ApiError && (err.code === 'slot_taken' || err.code === 'slot_too_short')

export function errorText(err: unknown): string {
  if (!(err instanceof ApiError)) return 'Что-то пошло не так. Попробуйте ещё раз.'
  switch (err.code) {
    case 'offline':
      return 'Нет связи. Проверьте интернет и попробуйте ещё раз.'
    case 'not_configured':
      return 'Онлайн-запись пока не работает.'
    case 'slot_taken':
      return 'Это время только что заняли. Выберите другое.'
    case 'slot_too_short':
      return 'На это время выбранная услуга не помещается: до следующей записи мало времени. Выберите другое время.'
    case 'schedule_unavailable':
      return `Расписание сейчас не открывается. Позвоните мастеру: ${site.contacts.phone}`
    case 'booking_refused':
      return `Не получилось записаться онлайн. Позвоните мастеру: ${site.contacts.phone}`
    case 'too_late':
      return 'Изменить запись уже нельзя: до визита осталось мало времени. Свяжитесь с мастером напрямую.'
    case 'not_found':
      return 'Запись не найдена. Проверьте ссылку.'
    case 'unknown_service':
      return 'Такой услуги больше нет. Выберите другую.'
    case 'bad_settings':
      return 'Проверьте поля, отмеченные красным.'
    case 'bad_review':
      return 'Проверьте поля, отмеченные красным.'
    case 'too_many':
      return 'Слишком много отзывов подряд. Попробуйте позже.'
    case 'unauthorized':
      return 'Неверный пароль.'
    case 'no_token':
      return 'Бот для уведомлений ещё не подключён. Попросите того, кто настраивал сайт, подключить его.'
    case 'no_messages':
      return 'Бот пока не получил от вас сообщений. Напишите ему /start и нажмите ещё раз.'
    default:
      return 'Что-то пошло не так. Попробуйте ещё раз.'
  }
}
