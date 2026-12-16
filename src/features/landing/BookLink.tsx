import { site } from '../../site.config'
import { LinkButton } from '../../ui/Button'

/** «Записаться» → the single booking target `site.bookingHref`. */
export function BookLink({
  children = 'Записаться',
  size = 'md',
  block = false,
  variant = 'primary',
}: {
  children?: string
  size?: 'md' | 'lg'
  block?: boolean
  variant?: 'primary' | 'gold'
}) {
  return (
    <LinkButton href={site.bookingHref} size={size} variant={variant} block={block} icon="calendar">
      {children}
    </LinkButton>
  )
}
