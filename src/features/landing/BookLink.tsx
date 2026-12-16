import type { MouseEvent, ReactNode } from 'react'
import { hrefFor, navigate } from '../../platform/web/history'
import { site } from '../../site.config'
import { buttonClass } from '../../ui/Button'
import { Icon } from '../../ui/Icon'

const isExternal = (href: string) => /^https?:\/\//.test(href)

/** Where «Записаться» leads; with a service id the booking opens on that service. */
export function bookingPath(serviceId?: string): string {
  const href = site.bookingHref
  if (!serviceId || isExternal(href)) return href
  return `${href}${href.includes('?') ? '&' : '?'}service=${encodeURIComponent(serviceId)}`
}

/** Props for an <a> that opens the booking: in-app navigation for the site's own page, new tab for an external one. */
export function bookingLinkProps(serviceId?: string) {
  const path = bookingPath(serviceId)
  if (isExternal(path)) return { href: path, target: '_blank', rel: 'noopener noreferrer' }
  return {
    href: hrefFor(path),
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      navigate(path)
    },
  }
}

/** «Записаться» button → the booking page (optionally with a service chosen). */
export function BookLink({
  children = 'Записаться',
  serviceId,
  size = 'md',
  block = false,
  variant = 'primary',
}: {
  children?: ReactNode
  serviceId?: string
  size?: 'md' | 'lg'
  block?: boolean
  variant?: 'primary' | 'gold'
}) {
  return (
    <a {...bookingLinkProps(serviceId)} className={buttonClass(variant, size, block)}>
      <Icon name="calendar" size={size === 'lg' ? 20 : 18} />
      {children}
    </a>
  )
}
