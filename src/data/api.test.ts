import { describe, expect, it } from 'vitest'
import { api, ApiError, isUnavailable } from './api'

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

describe('api without VITE_API_BASE', () => {
  it('fails as not_configured', async () => {
    if (import.meta.env.VITE_API_BASE) return
    await expect(api.business()).rejects.toMatchObject({ status: 0, code: 'not_configured' })
  })
})
