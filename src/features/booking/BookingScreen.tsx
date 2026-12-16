import { api } from '../../data/api'
import type { Business } from '../../lib/types'
import { goBack } from '../../platform/web/history'
import { BookingShell } from './BookingShell'
import { BusinessHeader, StepBar } from './BusinessHeader'
import { ContactStep } from './ContactStep'
import { DoneStep } from './DoneStep'
import { MyBookings } from './MyBookings'
import { ServiceStep } from './ServiceStep'
import { TimeStep } from './TimeStep'
import { useBooking } from './useBooking'

const STEP_TITLES = { time: 'Дата и время', contact: 'Ваши контакты' }

export function BookingScreen({ business, today, initialServiceId }: { business: Business; today: string; initialServiceId?: string }) {
  const b = useBooking(business.services, initialServiceId)
  const { step, service } = b

  return (
    <BookingShell>
      {(step.name === 'time' || step.name === 'contact') && (
        <StepBar
          step={`Шаг ${step.name === 'time' ? 2 : 3} из 3 · ${STEP_TITLES[step.name]}`}
          title={service?.name ?? ''}
          onBack={step.name === 'time' && b.startedOnTime ? b.restart : goBack}
        />
      )}
      {step.name === 'service' && (
        <>
          <BusinessHeader business={business} />
          <MyBookings />
          <ServiceStep business={business} onChoose={b.chooseService} />
        </>
      )}
      {step.name === 'time' && service && (
        <TimeStep
          availKey={`avail:${service.id}`}
          loadDays={() => api.availability(service.id)}
          today={today}
          date={step.date}
          notice={b.notice}
          onDate={b.chooseDate}
          onTime={b.chooseTime}
        />
      )}
      {step.name === 'contact' && service && (
        <ContactStep
          business={business}
          service={service}
          date={step.date}
          start={step.start}
          submitting={b.submitting}
          submitError={b.submitError}
          serverErrors={b.fieldErrors}
          onSubmit={b.submit}
        />
      )}
      {step.name === 'done' && <DoneStep business={business} booking={step.booking} onAgain={b.restart} />}
    </BookingShell>
  )
}
