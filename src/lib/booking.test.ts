import { describe, expect, it } from 'vitest'
import { bookingUrl } from './booking'

const links = { url: 'https://x.yclients.com/company/1/personal/menu?o=m7', serviceUrl: 'https://x.yclients.com/company/1/personal/select-time?o=m7s{id}' }

describe('bookingUrl', () => {
  it('uses the master link without a service id', () => {
    expect(bookingUrl(links)).toBe(links.url)
    expect(bookingUrl({ ...links, serviceUrl: '' }, 5)).toBe(links.url)
  })
  it('puts the service id into the template', () => {
    expect(bookingUrl(links, 42)).toBe('https://x.yclients.com/company/1/personal/select-time?o=m7s42')
  })
})
