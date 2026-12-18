/**
 * The barbershop's YCLIENTS online booking (public API, partner token only).
 * Free times come from there and bookings are created there, so the master has one schedule.
 * Docs: https://developers.yclients.com/ru/ (section «Онлайн-запись»).
 */

export type YclientsConfig = {
  companyId: number
  staffId: number
  /** Site service id → YCLIENTS service id. Services without a pair are not bookable online. */
  services: Record<string, number>
}

/** A free start time: minutes of the day, length in minutes, and the exact datetime YCLIENTS wants back. */
export type YclientsSlot = { start: number; length: number; datetime: string }

export type YclientsRecord = { id: number; hash: string }

/**
 * - `taken`: the time is no longer free.
 * - `refused`: YCLIENTS said no for another reason (phone format, blacklist...).
 * - `unavailable`: no answer, a server error or a bad token: the schedule can't be read right now.
 */
export type YclientsFailure = 'taken' | 'refused' | 'unavailable'

export class YclientsError extends Error {
  constructor(
    public kind: YclientsFailure,
    message: string,
  ) {
    super(message)
  }
}

export type Yclients = {
  config: YclientsConfig
  /** Dates (YYYY-MM-DD) with free time for the service. */
  dates(serviceId: number): Promise<string[]>
  /** Free start times on `date`; `fresh` skips the cache. */
  times(serviceId: number, date: string, fresh?: boolean): Promise<YclientsSlot[]>
  /** Validates an appointment without creating it. Throws YclientsError. */
  check(serviceId: number, datetime: string): Promise<void>
  /** Creates the record in the barbershop's schedule. Throws YclientsError. */
  record(input: { serviceId: number; datetime: string; phone: string; name: string; comment: string }): Promise<YclientsRecord>
  /** Deletes a record made through the site. False = YCLIENTS did not confirm it. */
  cancel(rec: YclientsRecord): Promise<boolean>
  /** Drops cached free times (after a booking changed them). */
  forget(): void
}

export const YCLIENTS_API = 'https://api.yclients.com/api/v1'
const TIMEOUT_MS = 8000

export function createYclients({
  token,
  config,
  fetch: doFetch = (...args) => fetch(...args),
  base = YCLIENTS_API,
  cacheMs = 45_000,
  clock = () => Date.now(),
}: {
  token: string
  config: YclientsConfig
  fetch?: typeof fetch
  base?: string
  cacheMs?: number
  clock?: () => number
}): Yclients {
  const { companyId, staffId } = config
  const cache = new Map<string, { at: number; value: unknown }>()

  async function call(method: string, path: string, body?: unknown): Promise<{ status: number; json: any }> {
    let res: Response
    try {
      res = await doFetch(`${base}${path}`, {
        method,
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'application/vnd.yclients.v2+json',
          'content-type': 'application/json',
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
    } catch (err) {
      throw new YclientsError('unavailable', `YCLIENTS ${method} ${path}: ${String(err)}`)
    }
    const json = await res.json().catch(() => null)
    return { status: res.status, json }
  }

  const message = (json: any) => String(json?.meta?.message ?? json?.errors?.message ?? '')

  async function read<T>(path: string, fresh = false): Promise<T> {
    const hit = cache.get(path)
    if (!fresh && hit && clock() - hit.at < cacheMs) return hit.value as T
    const { status, json } = await call('GET', path)
    if (status !== 200 || !json?.success) throw new YclientsError('unavailable', `YCLIENTS GET ${path}: HTTP ${status} ${message(json)}`)
    cache.set(path, { at: clock(), value: json.data })
    return json.data as T
  }

  /** 4xx answers mean "no" for this appointment; anything else means YCLIENTS can't be used right now. */
  function failure(status: number, json: any, what: string): YclientsError {
    const text = `YCLIENTS ${what}: HTTP ${status} ${message(json)}`
    if (status === 422 || status === 409 || status === 403) {
      // 433: the time is taken; 437: overlaps another appointment of the same request. The free-time check answers 422 alone.
      const code = JSON.stringify(json ?? {})
      const taken = what === 'book_check' || /\b43[37]\b/.test(code) || /врем/i.test(message(json))
      return new YclientsError(taken ? 'taken' : 'refused', text)
    }
    return new YclientsError('unavailable', text)
  }

  const appointment = (serviceId: number, datetime: string) => ({ id: 1, services: [serviceId], staff_id: staffId, datetime })
  const svc = (serviceId: number) => `service_ids%5B%5D=${serviceId}`

  return {
    config,

    async dates(serviceId) {
      const data = await read<{ booking_dates?: string[] }>(`/book_dates/${companyId}?staff_id=${staffId}&${svc(serviceId)}`)
      return data?.booking_dates ?? []
    },

    async times(serviceId, date, fresh = false) {
      const data = await read<{ time: string; seance_length: number; datetime: string }[]>(
        `/book_times/${companyId}/${staffId}/${date}?${svc(serviceId)}`,
        fresh,
      )
      return (data ?? []).flatMap((t) => {
        const m = /^(\d{1,2}):(\d{2})$/.exec(t.time)
        if (!m || !String(t.datetime).startsWith(date)) return []
        return [{ start: Number(m[1]) * 60 + Number(m[2]), length: Math.round(t.seance_length / 60), datetime: t.datetime }]
      })
    },

    async check(serviceId, datetime) {
      const { status, json } = await call('POST', `/book_check/${companyId}`, { appointments: [appointment(serviceId, datetime)] })
      if (status >= 300 || !json?.success) throw failure(status, json, 'book_check')
    },

    async record({ serviceId, datetime, phone, name, comment }) {
      const { status, json } = await call('POST', `/book_record/${companyId}`, {
        phone: phone.replace(/\D/g, ''),
        fullname: name,
        email: '',
        comment,
        appointments: [appointment(serviceId, datetime)],
      })
      if (status >= 300 || !json?.success) throw failure(status, json, 'book_record')
      const rec = Array.isArray(json.data) ? json.data[0] : null
      if (!rec?.record_id) throw new YclientsError('unavailable', `YCLIENTS book_record: no record id in the answer`)
      return { id: Number(rec.record_id), hash: String(rec.record_hash ?? '') }
    },

    async cancel({ id, hash }) {
      try {
        const { status } = await call('DELETE', `/user/records/${id}/${encodeURIComponent(hash)}`)
        return status >= 200 && status < 300
      } catch {
        return false
      }
    },

    forget() {
      cache.clear()
    },
  }
}
