/** Site prefix on GitHub Pages ('/strigusochi'), '' in dev. App paths never include it. */
const PREFIX = import.meta.env.BASE_URL.replace(/\/+$/, '')

const withPrefix = (path: string) => PREFIX + path

function appPath(pathname: string): string {
  const rest = pathname.startsWith(PREFIX) ? pathname.slice(PREFIX.length) : pathname
  return rest || '/'
}

export function currentPath(): string {
  return appPath(window.location.pathname)
}

export function currentSearch(): string {
  return window.location.search
}

export function pushPath(path: string, state: unknown = null) {
  window.history.pushState(state, '', withPrefix(path))
}

/** Go to another screen inside the app (listeners of `onPop` see it like Back/Forward). */
export function navigate(path: string) {
  window.history.pushState(null, '', withPrefix(path))
  window.scrollTo({ top: 0 })
  window.dispatchEvent(new PopStateEvent('popstate', { state: null }))
}

export function absoluteUrl(path: string): string {
  return new URL(withPrefix(path), window.location.origin).href
}

export function pushState(state: unknown) {
  window.history.pushState(state, '')
}

export function replaceState(state: unknown) {
  window.history.replaceState(state, '')
}

/** Swap the current URL without a new history entry. */
export function replacePath(path: string, state: unknown = null) {
  window.history.replaceState(state, '', withPrefix(path))
}

export function goBack() {
  window.history.back()
}

/** Subscribe to Back/Forward. Returns unsubscribe. */
export function onPop(handler: (path: string, state: unknown) => void): () => void {
  const listener = (e: PopStateEvent) => handler(appPath(window.location.pathname) + window.location.search, e.state)
  window.addEventListener('popstate', listener)
  return () => window.removeEventListener('popstate', listener)
}

/** URL of a file from `public/` (respects the site prefix). */
export function assetUrl(file: string): string {
  return import.meta.env.BASE_URL + file.replace(/^\//, '')
}

/** Smooth-scroll to a landing section by id. */
export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
