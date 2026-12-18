import type { YclientsConfig } from '../src/yclients'

export const YCL_CONFIG: YclientsConfig = { companyId: 100, staffId: 7, services: { long: 555 } }

export type Call = { method: string; url: string; body: any; headers: Record<string, string> }

/** A stand-in for the YCLIENTS API: answers by "METHOD path" prefix (last match wins), records every call. Never touches the network. */
export function fakeYclients(routes: Record<string, (call: Call) => { status?: number; json: unknown } | Promise<never>>) {
  const calls: Call[] = []
  const doFetch = (async (url: string, init: RequestInit = {}) => {
    const call: Call = {
      method: init.method ?? 'GET',
      url: String(url).replace('https://api.yclients.com/api/v1', ''),
      body: init.body ? JSON.parse(String(init.body)) : undefined,
      headers: init.headers as Record<string, string>,
    }
    calls.push(call)
    // The last matching route wins, so a test can override a default one with a shorter prefix.
    const key = Object.keys(routes).findLast((k) => `${call.method} ${call.url}`.startsWith(k))
    if (!key) return new Response(JSON.stringify({ success: false, meta: { message: 'not found' } }), { status: 404 })
    const { status = 200, json } = await routes[key](call)
    return new Response(JSON.stringify(json), { status })
  }) as typeof fetch
  return { fetch: doFetch, calls }
}

export const times = (date: string, ...hm: string[]) => ({
  json: {
    success: true,
    data: hm.map((t) => ({ time: t, seance_length: 3600, sum_length: 3600, datetime: `${date}T${t}:00+03:00` })),
  },
})
