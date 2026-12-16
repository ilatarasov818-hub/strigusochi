/** iOS-style segmented control for switching tabs. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
}) {
  return (
    <div role="tablist" className="grid auto-cols-fr grid-flow-col gap-1 rounded-control bg-ink-2 p-1 ring-1 ring-gold/15">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={value === o.id}
          onClick={() => onChange(o.id)}
          className={`h-9 rounded-[0.25rem] text-caption font-semibold transition focus-visible:outline-2 focus-visible:outline-gold ${value === o.id ? 'bg-ink-3 text-gold ring-1 ring-gold/40' : 'text-fg-2 hover:text-fg'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
