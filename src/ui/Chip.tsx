import type { ReactNode } from 'react'

export function Chip({
  children,
  selected,
  disabled = false,
  onClick,
  label,
}: {
  children: ReactNode
  selected: boolean
  disabled?: boolean
  onClick: () => void
  label?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={label}
      className={`flex w-full flex-col items-center justify-center rounded-control font-medium tabular-nums transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${selected ? 'bg-gold text-ink' : 'bg-ink-2 text-fg ring-1 ring-gold/15 hover:bg-ink-3 hover:ring-gold/40'}`}
    >
      {children}
    </button>
  )
}
