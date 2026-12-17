import { Icon } from './Icon'

/** Read-only row of five stars, `value` of them filled (rounded). */
export function Stars({ value, size = 18, className = '' }: { value: number; size?: number; className?: string }) {
  const filled = Math.round(value)
  return (
    <span role="img" aria-label={`Оценка ${value} из 5`} className={`flex gap-1 text-gold ${className}`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Icon key={i} name="star" size={size} className={i < filled ? 'fill-current' : 'opacity-40'} />
      ))}
    </span>
  )
}

/** Star picker: five radio buttons. */
export function StarInput({ value, onChange, error }: { value: number; onChange: (value: number) => void; error?: string }) {
  return (
    <div>
      <p id="star-input-label" className="px-1 pb-1.5 text-caption font-medium text-fg-2">
        Ваша оценка
      </p>
      <div role="radiogroup" aria-labelledby="star-input-label" className="flex gap-1">
        {Array.from({ length: 5 }, (_, i) => {
          const n = i + 1
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={value === n}
              aria-label={`${n} из 5`}
              onClick={() => onChange(n)}
              className={`flex size-11 items-center justify-center rounded-control transition hover:bg-gold/10 active:scale-95 focus-visible:outline-2 focus-visible:outline-gold ${n <= value ? 'text-gold' : 'text-fg-3'}`}
            >
              <Icon name="star" size={28} className={n <= value ? 'fill-current' : ''} />
            </button>
          )
        })}
      </div>
      {error && <p className="px-1 pt-1.5 text-caption text-danger">{error}</p>}
    </div>
  )
}
