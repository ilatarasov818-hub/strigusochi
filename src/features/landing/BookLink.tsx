import { bookingUrl } from '../../lib/booking'
import { site } from '../../site.config'
import { LinkButton } from '../../ui/Button'

/** «Записаться» → the master's yclients page in a new tab (optionally with a service chosen). */
export function BookLink({
  children = 'Записаться',
  yclientsId,
  size = 'md',
  block = false,
  variant = 'primary',
}: {
  children?: string
  yclientsId?: number
  size?: 'md' | 'lg'
  block?: boolean
  variant?: 'primary' | 'gold'
}) {
  return (
    <LinkButton href={bookingUrl(site.booking, yclientsId)} size={size} variant={variant} block={block} icon="calendar">
      {children}
    </LinkButton>
  )
}
