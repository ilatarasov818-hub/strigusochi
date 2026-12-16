import { useEffect, useState } from 'react'
import { api, errorText, isUnavailable } from '../data/api'
import { useResource } from '../data/hooks'
import { currentPath, currentSearch, onPop } from '../platform/web/history'
import { getTitle, setTitle } from '../platform/web/document'
import { AdminScreen } from '../features/admin/AdminScreen'
import { BookingScreen } from '../features/booking/BookingScreen'
import { BookingShell } from '../features/booking/BookingShell'
import { BookingUnavailable } from '../features/booking/BookingUnavailable'
import { ManageScreen } from '../features/booking/ManageScreen'
import { LandingPage } from '../features/landing/LandingPage'
import { site } from '../site.config'
import { Loading } from '../ui/Loading'
import { ErrorText } from '../ui/States'
import { routeFromPath, type Route } from './routes'

const TITLES: Record<Route['name'], string | null> = {
  // The landing page keeps the title from index.html.
  home: null,
  book: `Онлайн-запись — ${site.barber.name}, ${site.barber.role.toLowerCase()} в ${site.shop.city}`,
  my: `Ваша запись — ${site.barber.name}`,
  admin: `Кабинет мастера — ${site.brand}`,
}

export function App() {
  const [route, setRoute] = useState<Route>(() => routeFromPath(currentPath(), currentSearch()))
  const [homeTitle] = useState(getTitle)

  useEffect(
    () =>
      onPop((path) => {
        const [p, q = ''] = path.split('?')
        setRoute(routeFromPath(p, q ? `?${q}` : ''))
      }),
    [],
  )

  useEffect(() => setTitle(TITLES[route.name] ?? homeTitle), [route.name, homeTitle])

  if (route.name === 'home') return <LandingPage />
  return <BookingApp route={route} />
}

/** Everything that needs the booking service. The landing page never loads it. */
function BookingApp({ route }: { route: Exclude<Route, { name: 'home' }> }) {
  const biz = useResource('business', api.business)

  if (biz.error != null && isUnavailable(biz.error)) return <BookingUnavailable />
  if (!biz.data) {
    return (
      <BookingShell>
        {biz.error != null ? (
          <div className="pt-[15vh]">
            <ErrorText onRetry={biz.refresh}>{errorText(biz.error)}</ErrorText>
          </div>
        ) : (
          <Loading />
        )}
      </BookingShell>
    )
  }

  const { business, today } = biz.data
  if (route.name === 'book') {
    return <BookingScreen key={route.serviceId ?? 'all'} business={business} today={today} initialServiceId={route.serviceId} />
  }
  if (route.name === 'my') return <ManageScreen key={route.token} business={business} today={today} token={route.token} />
  return <AdminScreen business={business} today={today} onBusinessChange={biz.refresh} />
}
