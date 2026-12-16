/** URL of a file from `public/` (respects the GitHub Pages prefix). */
export function assetUrl(file: string): string {
  return import.meta.env.BASE_URL + file.replace(/^\//, '')
}

/** Smooth-scroll to a landing section by id. */
export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
