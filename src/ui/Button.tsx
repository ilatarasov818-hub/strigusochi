import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import { Spinner } from './Loading'

type Variant = 'primary' | 'gold' | 'outline' | 'outline-dark' | 'link' | 'secondary' | 'ghost' | 'danger'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-spruce text-fg ring-1 ring-gold/40 hover:bg-spruce-2 hover:ring-gold/70',
  gold: 'bg-gold text-ink hover:bg-gold-soft',
  outline: 'text-fg ring-1 ring-gold/60 hover:bg-gold/10 hover:ring-gold',
  'outline-dark': 'text-on-cream ring-1 ring-gold-deep/60 hover:bg-gold-deep/10 hover:ring-gold-deep',
  link: 'text-gold hover:text-gold-soft',
  secondary: 'bg-ink-3 text-fg ring-1 ring-gold/25 hover:ring-gold/50',
  ghost: 'text-gold hover:bg-gold/10',
  danger: 'text-danger hover:bg-danger/10',
}

const SIZES = {
  md: 'h-10 px-5 text-body gap-2',
  lg: 'h-13 px-7 text-body gap-2.5',
}

export function buttonClass(variant: Variant = 'primary', size: keyof typeof SIZES = 'md', block = false): string {
  return `inline-flex items-center justify-center rounded-control font-semibold tracking-wide transition duration-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-40 ${VARIANTS[variant]} ${variant === 'link' ? 'gap-2 text-body' : SIZES[size]} ${block ? 'w-full' : ''}`
}

/** A link styled as a button. External links open in a new tab. */
export function LinkButton({
  href,
  children,
  variant = 'primary',
  size = 'md',
  icon,
  block = false,
  external = true,
  label,
}: {
  href: string
  children: ReactNode
  variant?: Variant
  size?: keyof typeof SIZES
  icon?: IconName
  block?: boolean
  external?: boolean
  label?: string
}) {
  return (
    <a
      href={href}
      aria-label={label}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={buttonClass(variant, size, block)}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
    </a>
  )
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  icon,
  block = false,
  loading = false,
  disabled = false,
  type = 'button',
  label,
}: {
  children?: ReactNode
  onClick?: () => void
  variant?: Variant
  size?: keyof typeof SIZES
  icon?: IconName
  block?: boolean
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit'
  label?: string
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-label={label}
      aria-busy={loading || undefined}
      className={buttonClass(variant, size, block)}
    >
      {loading ? <Spinner /> : icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  )
}

export function IconButton({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex size-10 items-center justify-center rounded-full text-fg-2 transition hover:bg-gold/10 hover:text-gold active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-gold"
    >
      <Icon name={icon} size={22} />
    </button>
  )
}
