import { site } from '../../site.config'
import { LinkButton } from '../../ui/Button'

/** «Написать в Telegram» → the master's personal Telegram. Hidden when `contacts.telegram` is empty. */
export function TelegramLink({
  children = 'Написать в Telegram',
  size = 'md',
  variant = 'outline',
}: {
  children?: string
  size?: 'md' | 'lg'
  variant?: 'outline' | 'outline-dark' | 'link'
}) {
  if (!site.contacts.telegram) return null
  return (
    <LinkButton href={site.contacts.telegram} size={size} variant={variant} icon="send">
      {children}
    </LinkButton>
  )
}
