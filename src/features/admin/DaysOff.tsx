import { useState } from 'react'
import { formatDateLong } from '../../lib/format'
import { isDate } from '../../lib/time'
import { Button } from '../../ui/Button'
import { SectionTitle } from '../../ui/Card'
import { TextField } from '../../ui/TextField'

/** Single dates with no appointments (vacation, sick day). Kept sorted, so error keys `daysOff.N` match the list. */
export function DaysOff({
  days,
  today,
  errors,
  onChange,
}: {
  days: string[]
  today: string
  errors: Record<string, string>
  onChange: (days: string[]) => void
}) {
  const [date, setDate] = useState('')
  const [hint, setHint] = useState<string | null>(null)

  const add = () => {
    if (!isDate(date)) return setHint('Выберите дату')
    if (days.includes(date)) return setHint('Этот день уже выходной')
    onChange([...days, date].sort())
    setDate('')
    setHint(null)
  }

  return (
    <section>
      <SectionTitle>Выходные дни</SectionTitle>
      <div className="flex flex-col gap-3">
        <p className="px-1 text-caption text-fg-2">В эти дни запись закрыта: отпуск, больничный, личные дела.</p>
        {days.length > 0 && (
          <ul className="divide-y divide-gold/15 overflow-hidden rounded-card bg-ink-2 ring-1 ring-gold/15">
            {days.map((d, i) => (
              <li key={d} className="px-4 py-2">
                <div className="flex items-center gap-2">
                  <span className={`flex-1 text-body ${d < today ? 'text-fg-3' : 'text-fg'}`}>
                    {isDate(d) ? formatDateLong(d) : d}
                    {d < today && <span className="pl-2 text-caption">прошёл</span>}
                  </span>
                  <Button variant="danger" icon="trash" label={`Убрать выходной ${d}`} onClick={() => onChange(days.filter((x) => x !== d))} />
                </div>
                {errors[`daysOff.${i}`] && <p className="pt-1 text-right text-caption text-danger">{errors[`daysOff.${i}`]}</p>}
              </li>
            ))}
          </ul>
        )}
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <TextField
              label="Новый выходной"
              type="date"
              min={today}
              value={date}
              onChange={(v) => {
                setDate(v)
                setHint(null)
              }}
              error={hint ?? undefined}
            />
          </div>
          <div className={hint ? 'pb-7' : ''}>
            <Button variant="secondary" icon="plus" size="lg" onClick={add}>
              Добавить
            </Button>
          </div>
        </div>
        {errors.daysOff && <p className="px-1 text-caption text-danger">{errors.daysOff}</p>}
      </div>
    </section>
  )
}
