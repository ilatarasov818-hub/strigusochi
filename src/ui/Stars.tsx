import { Icon } from './Icon'

export function Stars({ value }: { value: number }) {
  return (
    <span className="flex gap-0.5 text-accent-soft" aria-label={`Оценка ${value} из 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Icon key={i} name="star" size={16} className={i < value ? 'fill-current' : 'opacity-30'} />
      ))}
    </span>
  )
}
