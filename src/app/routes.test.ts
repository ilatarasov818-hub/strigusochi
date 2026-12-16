import { describe, expect, it } from 'vitest'
import { routeFromPath } from './routes'

describe('routeFromPath', () => {
  it('maps app paths', () => {
    expect(routeFromPath('/')).toEqual({ name: 'home' })
    expect(routeFromPath('/book')).toEqual({ name: 'book', serviceId: undefined })
    expect(routeFromPath('/book/', '?service=beard')).toEqual({ name: 'book', serviceId: 'beard' })
    expect(routeFromPath('/admin')).toEqual({ name: 'admin' })
    expect(routeFromPath('/my/abc_D-1')).toEqual({ name: 'my', token: 'abc_D-1' })
    expect(routeFromPath('/whatever')).toEqual({ name: 'home' })
  })
})
