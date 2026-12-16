/**
 * Link to the master's yclients booking page.
 * `serviceUrl` holds `{id}` for the yclients service id; without an id the plain master link is used.
 */
export function bookingUrl(links: { url: string; serviceUrl: string }, yclientsId?: number): string {
  if (yclientsId == null || !links.serviceUrl.includes('{id}')) return links.url
  return links.serviceUrl.replace('{id}', String(yclientsId))
}
