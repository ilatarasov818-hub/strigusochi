import { useState } from 'react'
import { errorText } from '../../data/api'
import { agenda, upcomingRevenue, type AgendaFilter } from '../../lib/agenda'
import { formatDateLong, formatPrice, relativeDay } from '../../lib/format'
import type { Business } from '../../lib/types'
import { IconButton } from '../../ui/Button'
import { SectionTitle } from '../../ui/Card'
import { Loading } from '../../ui/Loading'
import { Segmented } from '../../ui/Segmented'
import { EmptyState, ErrorText } from '../../ui/States'
import { BookingShell } from '../booking/BookingShell'
import { BookingRow } from './BookingRow'
import { LoginForm } from './LoginForm'
import { NotifyCard } from './NotifyCard'
import { ReviewsPanel } from './ReviewsPanel'
import { SettingsForm } from './SettingsForm'
import { useAdmin } from './useAdmin'

const TABS: { id: AgendaFilter; label: string }[] = [
  { id: 'upcoming', label: 'Предстоящие' },
  { id: 'past', label: 'Прошедшие' },
  { id: 'cancelled', label: 'Отменённые' },
]

const EMPTY = {
  upcoming: 'Новых записей пока нет',
  past: 'Здесь появятся прошедшие визиты',
  cancelled: 'Отменённых записей нет',
}

type View = 'bookings' | 'reviews' | 'settings'


export function AdminScreen({ business, today, onBusinessChange }: { business: Business; today: string; onBusinessChange: () => void }) {
  const a = useAdmin()
  const [view, setView] = useState<View>('bookings')
  const [tab, setTab] = useState<AgendaFilter>('upcoming')

  if (!a.password) {
    return (
      <BookingShell>
        <LoginForm onLogin={a.login} error={a.loginError} checking={a.checking} />
      </BookingShell>
    )
  }

  const pending = a.reviews.data?.reviews.filter((r) => r.status === 'pending').length ?? 0
  const views: { id: View; label: string }[] = [
    { id: 'bookings', label: 'Записи' },
    { id: 'reviews', label: pending ? `Отзывы · ${pending}` : 'Отзывы' },
    { id: 'settings', label: 'Настройки' },
  ]
  const data = a.bookings.data
  const days = data && view === 'bookings' ? agenda(data.bookings, data.now, tab) : []
  const stats = data ? upcomingRevenue(data.bookings, data.now) : null

  return (
    <BookingShell wide>
      <header className="flex items-center gap-2 pt-2">
        <div className="min-w-0 flex-1">
          <p className="text-caption font-semibold tracking-[0.18em] text-gold uppercase">Кабинет мастера</p>
          <h1 className="truncate font-serif text-headline font-medium">{business.name}</h1>
        </div>
        {view !== 'settings' && (
          <IconButton icon="refresh" label="Обновить" onClick={view === 'reviews' ? a.reviews.refresh : a.bookings.refresh} />
        )}
        <IconButton icon="logout" label="Выйти" onClick={a.logout} />
      </header>

      <Segmented options={views} value={view} onChange={setView} />

      {view === 'reviews' && <ReviewsPanel reviews={a.reviews} onAction={a.reviewAction} />}

      {view === 'settings' && <SettingsForm password={a.password} today={today} onSaved={onBusinessChange} />}

      {view === 'bookings' && stats && (
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-card bg-ink-2 p-4 ring-1 ring-gold/15">
            <p className="text-caption text-fg-2">Впереди записей</p>
            <p className="pt-1 font-serif text-display font-semibold text-gold lining-nums">{stats.count}</p>
          </div>
          <div className="rounded-card bg-ink-2 p-4 ring-1 ring-gold/15">
            <p className="text-caption text-fg-2">На сумму</p>
            <p className="pt-1 font-serif text-display font-semibold text-gold lining-nums">{formatPrice(stats.sum, business.currency)}</p>
          </div>
        </div>
      )}

      {view === 'bookings' && (
        <>
          <NotifyCard password={a.password} status={a.notify} />
          <Segmented options={TABS} value={tab} onChange={setTab} />
        </>
      )}

      {view === 'bookings' && !data && a.bookings.loading && <Loading />}
      {view === 'bookings' && a.bookings.error != null && <ErrorText onRetry={a.bookings.refresh}>{errorText(a.bookings.error)}</ErrorText>}
      {view === 'bookings' && data && days.length === 0 && <EmptyState icon="calendar" title={EMPTY[tab]} />}

      {days.map((d) => (
        <section key={d.date} className="animate-rise">
          <SectionTitle>
            {relativeDay(d.date, data!.now.date) ? `${relativeDay(d.date, data!.now.date)}, ` : ''}
            {formatDateLong(d.date)}
          </SectionTitle>
          <ul className="divide-y divide-gold/15 overflow-hidden rounded-card bg-ink-2 ring-1 ring-gold/15">
            {d.bookings.map((b) => (
              <BookingRow key={b.id} booking={b} currency={business.currency} onCancel={tab === 'upcoming' ? a.cancel : undefined} />
            ))}
          </ul>
        </section>
      ))}
    </BookingShell>
  )
}
