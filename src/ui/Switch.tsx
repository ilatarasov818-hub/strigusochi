export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${checked ? 'bg-spruce-2 ring-1 ring-gold/60' : 'bg-ink-3 ring-1 ring-gold/20'}`}
    >
      <span className={`absolute top-0.5 left-0.5 size-6 rounded-full shadow-sm transition-transform ${checked ? 'translate-x-5 bg-gold-soft' : 'bg-fg-3'}`} />
    </button>
  )
}
