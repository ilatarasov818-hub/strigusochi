import { api, errorText } from '../../data/api'
import { formatDateLong, formatDuration, formatRange } from '../../lib/format'
import type { ClientState } from '../../lib/manage'
import type { Booking, Business } from '../../lib/types'
import { goBack, navigate } from '../../platform/web/history'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Dialog } from '../../ui/Dialog'
import { Icon } from '../../ui/Icon'
import { Loading } from '../../ui/Loading'
import { EmptyState, ErrorText } from '../../ui/States'
import { BookingShell } from './BookingShell'
import { StepBar } from './BusinessHeader'
import { BookingSummary } from './ContactStep'
import { TimeStep } from './TimeStep'
import { TELEGRAM, TELEGRAM_URL } from './contact'
import { useManage } from './useManage'

function StatusNote({ state, booking, business }: { state: ClientState; booking: Booking; business: Business }) {
  const phone = business.phone ? (
    <a href={`tel:${business.phone}`} className="inline-flex items-center gap-1 whitespace-nowrap text-gold">
      <Icon name="phone" size={14} />
      {business.phone}
    </a>
  ) : (
    <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 whitespace-nowrap text-gold">
      <Icon name="send" size={14} />@{TELEGRAM}
    </a>
  )
  if (state === 'active') return null
  const text = {
    locked: <>До визита меньше {formatDuration(business.minLeadMinutes)}, поэтому изменить запись можно только напрямую у мастера: {phone}</>,
    past: <>Эта запись уже прошла. Будем рады видеть вас снова!</>,
    cancelled:
      booking.cancelledBy === 'master' ? (
        <>Мастер отменил эту запись. Свяжитесь с ним, чтобы подобрать другое время: {phone}</>
      ) : (
        <>Запись отменена. Время освободилось для других клиентов.</>
      ),
  }[state]
  return (
    <Card>
      <p className="text-body text-fg-2">{text}</p>
    </Card>
  )
}

export function ManageScreen({ business, today, token }: { business: Business; today: string; token: string }) {
  const m = useManage(token)
  const v = m.view
  const rescheduling = m.mode === 'reschedule' && v?.state === 'active'

  return (
    <BookingShell>
      {rescheduling ? (
        <StepBar step="Перенос записи" title={v.booking.serviceName} onBack={goBack} />
      ) : (
        <header className="flex flex-col gap-1 pt-2">
          <p className="text-caption font-semibold tracking-[0.18em] text-gold uppercase">Ваша запись</p>
          <h1 className="font-serif text-display font-medium">{business.master || business.name}</h1>
        </header>
      )}

      {!v && m.loaded.loading && <Loading />}
      {!v && m.loaded.error != null && (
        <EmptyState icon="calendar" title="Запись не найдена">
          {errorText(m.loaded.error)}
        </EmptyState>
      )}

      {v && !rescheduling && (
        <section className="flex animate-rise flex-col gap-4">
          {m.notice && (
            <p role="status" className="flex items-center justify-center gap-2 rounded-card bg-success/10 p-4 text-body text-success">
              <Icon name="check" size={18} />
              {m.notice}
            </p>
          )}
          <StatusNote state={v.state} booking={v.booking} business={business} />
          <BookingSummary
            business={business}
            serviceName={v.booking.serviceName}
            price={v.booking.price}
            date={v.booking.date}
            start={v.booking.start}
            duration={v.booking.duration}
          />
          {v.state === 'active' && (
            <div className="flex flex-col gap-2">
              <Button size="lg" block icon="calendar" onClick={m.startReschedule}>
                Перенести
              </Button>
              <Button size="lg" block variant="danger" onClick={m.askCancel}>
                Отменить запись
              </Button>
            </div>
          )}
          {(v.state === 'past' || v.state === 'cancelled') && (
            <Button size="lg" block onClick={() => navigate('/book')}>
              Записаться снова
            </Button>
          )}
        </section>
      )}

      {v && rescheduling && (
        <>
          <p className="px-1 text-caption text-fg-2">
            Сейчас: {formatDateLong(v.booking.date)}, {formatRange(v.booking.start, v.booking.duration)}. Выберите
            новое время.
          </p>
          <TimeStep
            availKey={m.availKey}
            loadDays={() => api.myAvailability(token)}
            today={today}
            date={m.date}
            notice={m.slotNotice}
            onDate={m.setDate}
            onTime={m.pickTime}
          />
        </>
      )}

      <Dialog open={m.pending !== null} onClose={m.closePending} title="Перенести запись?">
        {m.pending && v && (
          <p className="text-body text-fg-2">
            {v.booking.serviceName}: {formatDateLong(m.pending.date)}, {formatRange(m.pending.start, v.booking.duration)}.
            Мастер получит уведомление.
          </p>
        )}
        {m.error && <ErrorText>{m.error}</ErrorText>}
        <div className="flex flex-col gap-2">
          <Button size="lg" block loading={m.busy} onClick={m.confirmReschedule}>
            Перенести
          </Button>
          <Button variant="secondary" size="lg" block onClick={m.closePending}>
            Выбрать другое время
          </Button>
        </div>
      </Dialog>

      <Dialog open={m.cancelling} onClose={m.closeCancel} title="Отменить запись?">
        <p className="text-body text-fg-2">Время освободится для других клиентов. Мастер получит уведомление.</p>
        {m.error && <ErrorText>{m.error}</ErrorText>}
        <div className="flex flex-col gap-2">
          <Button variant="danger" size="lg" block loading={m.busy} onClick={m.confirmCancel}>
            Отменить запись
          </Button>
          <Button variant="secondary" size="lg" block onClick={m.closeCancel}>
            Оставить
          </Button>
        </div>
      </Dialog>
    </BookingShell>
  )
}
