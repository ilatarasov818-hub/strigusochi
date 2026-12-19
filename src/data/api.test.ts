import { describe, expect, it } from 'vitest'
import { api, ApiError, errorText, isSlotProblem, isUnavailable } from './api'

describe('isUnavailable', () => {
  it('treats a missing or broken service as unavailable', () => {
    expect(isUnavailable(new ApiError(0, 'not_configured'))).toBe(true)
    expect(isUnavailable(new ApiError(0, 'offline'))).toBe(true)
    expect(isUnavailable(new ApiError(500, 'server_error'))).toBe(true)
    expect(isUnavailable(new ApiError(502, 'error'))).toBe(true)
    expect(isUnavailable(new ApiError(404, 'not_found', {}, '/api/business'))).toBe(true)
  })

  it('keeps ordinary request errors', () => {
    expect(isUnavailable(new ApiError(404, 'not_found', {}, '/api/my/abc'))).toBe(false)
    expect(isUnavailable(new ApiError(409, 'slot_taken'))).toBe(false)
    expect(isUnavailable(new ApiError(401, 'unauthorized'))).toBe(false)
    expect(isUnavailable(new Error('x'))).toBe(false)
  })
})

describe('slot problems', () => {
  it('a taken time and a time the service does not fit both send the client back to pick another', () => {
    expect(isSlotProblem(new ApiError(409, 'slot_taken'))).toBe(true)
    expect(isSlotProblem(new ApiError(409, 'slot_too_short'))).toBe(true)
    expect(isSlotProblem(new ApiError(422, 'booking_refused'))).toBe(false)
    expect(errorText(new ApiError(409, 'slot_too_short'))).toMatch(/не помещается.*Выберите другое время/)
  })
})

describe('api without VITE_API_BASE', () => {
  it('fails as not_configured', async () => {
    if (import.meta.env.VITE_API_BASE) return
    await expect(api.business()).rejects.toMatchObject({ status: 0, code: 'not_configured' })
  })
})
