export type Route =
  | { name: 'home' }
  | { name: 'book'; serviceId?: string }
  | { name: 'admin' }
  | { name: 'my'; token: string }

export function routeFromPath(path: string, search = ''): Route {
  const clean = path.replace(/\/+$/, '')
  if (clean === '/admin') return { name: 'admin' }
  if (clean === '/book') return { name: 'book', serviceId: new URLSearchParams(search).get('service') ?? undefined }
  const my = clean.match(/^\/my\/([\w-]+)$/)
  return my ? { name: 'my', token: my[1] } : { name: 'home' }
}
