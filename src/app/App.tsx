import { useEffect, useState } from 'react'
import { api, errorText } from '../data/api'
import { useResource } from '../data/hooks'
import { currentPath, currentSearch, onPop } from '../platform/web/history'
import { setBrandColor, setTitle } from '../platform/web/document'
import { AdminScreen } from '../features/admin/AdminScreen'
import { BookingScreen } from '../features/booking/BookingScreen'
import { ManageScreen } from '../features/booking/ManageScreen'
import { LandingPage } from '../features/landing/LandingPage'
import { site } from '../site.config'
import { Loading } from '../ui/Loading'
import { ErrorText } from '../ui/States'
import { routeFromPath, type Route } from './routes'

const TITLES: Record<Route['name'], string> = {
  home: `${site.barber.name} — барбер в ${site.shop.city === 'Сочи' ? 'Сочи' : site.shop.city}`,
  book: `Онлайн-запись — ${site.barber.name}`,
  my: `Ваша запись — ${site.barber.name}`,
  admin: `Кабинет — ${site.barber.name}`,
}

export function App() {
  const [route, setRoute] = useState<Route>(() => routeFromPath(currentPath(), currentSearch()))
  const biz = useResource('business', api.business)

  useEffect(
    () =>
      onPop((path) => {
        const [p, q = ''] = path.split('?')
        setRoute(routeFromPath(p, q))
      }),
    [],
  )

  useEffect(() => {
    if (biz.data) setBrandColor(biz.data.business.accent)
  }, [biz.data])

  useEffect(() => setTitle(TITLES[route.name]), [route.name])

  return (
    <main className="min-h-svh">
      {biz.error != null && (
        <div className="mx-auto max-w-md p-4 pt-[20vh]">
          <ErrorText onRetry={biz.refresh}>{errorText(biz.error)}</ErrorText>
        </div>
      )}
      {!biz.data && !biz.error && <Loading />}
      {biz.data && route.name === 'home' && <LandingPage business={biz.data.business} />}
      {biz.data && route.name === 'book' && (
        <BookingScreen
          key={route.serviceId ?? 'all'}
          business={biz.data.business}
          today={biz.data.today}
          initialServiceId={route.serviceId}
        />
      )}
      {biz.data && route.name === 'my' && (
        <ManageScreen key={route.token} business={biz.data.business} today={biz.data.today} token={route.token} />
      )}
      {biz.data && route.name === 'admin' && <AdminScreen business={biz.data.business} onBusinessChange={biz.refresh} />}
    </main>
  )
}
