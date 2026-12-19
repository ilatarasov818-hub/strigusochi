import { describe, expect, it } from 'vitest'
import { fakeYclients, times, YCL_CONFIG } from '../test/yclients'
import { createYclients, YclientsError } from './yclients'

describe('YCLIENTS client', () => {
  it('reads dates and free times with the partner token, and caches them briefly', async () => {
    let now = 0
    const api = fakeYclients({
      'GET /book_dates/100?staff_id=7': () => ({ json: { success: true, data: { booking_dates: ['2026-10-26'] } } }),
      'GET /book_times/100/7/2026-10-26': () => times('2026-10-26', '10:00', '13:30'),
    })
    const y = createYclients({ token: 'tok', config: YCL_CONFIG, fetch: api.fetch, clock: () => now })
    expect(await y.dates()).toEqual(['2026-10-26'])
    expect(await y.times('2026-10-26')).toEqual([
      { start: 600, datetime: '2026-10-26T10:00:00+03:00' },
      { start: 810, datetime: '2026-10-26T13:30:00+03:00' },
    ])
    // No service filter: the same free times for every service, like the YCLIENTS widget before a service is picked.
    expect(api.calls.map((c) => c.url)).toEqual(['/book_dates/100?staff_id=7', '/book_times/100/7/2026-10-26'])
    expect(api.calls[0].headers).toMatchObject({ authorization: 'Bearer tok', accept: 'application/vnd.yclients.v2+json' })

    await y.times('2026-10-26')
    expect(api.calls).toHaveLength(2)
    await y.times('2026-10-26', true)
    expect(api.calls).toHaveLength(3)
    now = 60_000
    await y.dates()
    expect(api.calls).toHaveLength(4)
  })

  it('book_check then book_record send the documented body; the answer gives id and hash', async () => {
    const api = fakeYclients({
      'POST /book_check/100': () => ({ status: 201, json: { success: true, data: null, meta: { message: 'Created' } } }),
      'POST /book_record/100': () => ({
        status: 201,
        json: { success: true, data: [{ id: 1, record_id: 2820023, record_hash: 'abc' }], meta: [] },
      }),
    })
    const y = createYclients({ token: 'tok', config: YCL_CONFIG, fetch: api.fetch })
    const datetime = '2026-10-26T10:00:00+03:00'
    await y.check(555, datetime)
    const rec = await y.record({ serviceId: 555, datetime, phone: '+79123456789', name: 'Иван', comment: 'Запись с сайта' })
    expect(rec).toEqual({ id: 2820023, hash: 'abc' })
    const appointments = [{ id: 1, services: [555], staff_id: 7, datetime }]
    expect(api.calls[0].body).toEqual({ appointments })
    expect(api.calls[1].body).toEqual({ phone: '79123456789', fullname: 'Иван', email: '', comment: 'Запись с сайта', appointments })
  })

  it('sorts failures: taken time, refusal, no answer', async () => {
    const busy = { status: 422, json: { success: false, data: null, meta: { message: 'Услуга недоступна в выбранное время.' } } }
    const kind = async (p: Promise<unknown>) => p.then(() => 'ok', (e) => (e instanceof YclientsError ? e.kind : 'other'))
    const make = (routes: Parameters<typeof fakeYclients>[0]) => createYclients({ token: 't', config: YCL_CONFIG, fetch: fakeYclients(routes).fetch })
    const rec = { serviceId: 555, datetime: 'x', phone: '1', name: 'a', comment: '' }

    expect(await kind(make({ 'POST /book_check': () => busy }).check(555, 'x'))).toBe('taken')
    expect(await kind(make({ 'POST /book_record': () => ({ status: 422, json: { success: false, meta: { message: 'x' }, errors: { code: 433 } } }) }).record(rec))).toBe('taken')
    expect(await kind(make({ 'POST /book_record': () => ({ status: 422, json: { success: false, meta: { message: 'Неверный телефон' } } }) }).record(rec))).toBe('refused')
    expect(await kind(make({ 'POST /book_check': () => ({ status: 401, json: { success: false } }) }).check(555, 'x'))).toBe('unavailable')
    expect(await kind(make({ 'GET /book_dates': () => ({ status: 502, json: null }) }).dates())).toBe('unavailable')
    expect(await kind(make({ 'GET /book_dates': () => Promise.reject(new TypeError('network down')) }).dates())).toBe('unavailable')
  })

  it('cancels a record by id and hash', async () => {
    const api = fakeYclients({ 'DELETE /user/records/2820023/abc': () => ({ json: { success: true } }) })
    const y = createYclients({ token: 'tok', config: YCL_CONFIG, fetch: api.fetch })
    expect(await y.cancel({ id: 2820023, hash: 'abc' })).toBe(true)
    expect(await y.cancel({ id: 1, hash: 'nope' })).toBe(false)
  })
})
