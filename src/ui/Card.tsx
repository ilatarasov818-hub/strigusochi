import type { ReactNode } from 'react'

const BASE = 'block w-full rounded-card bg-ink-2 text-left ring-1 ring-gold/15'

export function Card({ children, padded = true }: { children: ReactNode; padded?: boolean }) {
  return <div className={`${BASE} ${padded ? 'p-4' : ''}`}>{children}</div>
}

export function CardButton({
  children,
  onClick,
  selected = false,
}: {
  children: ReactNode
  onClick: () => void
  selected?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`${BASE} p-4 transition active:scale-[0.98] hover:bg-ink-3 hover:ring-gold/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${selected ? 'ring-2 ring-gold hover:ring-gold' : ''}`}
    >
      {children}
    </button>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="px-1 pb-3 text-caption font-semibold tracking-[0.18em] text-gold uppercase">{children}</h2>
}
