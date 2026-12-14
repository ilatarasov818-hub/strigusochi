import type { Business } from '../../lib/types'
import { navigate } from '../../platform/web/history'
import { Button } from '../../ui/Button'
import { About } from './About'
import { Contacts } from './Contacts'
import { Footer } from './Footer'
import { Hero } from './Hero'
import { NavBar } from './NavBar'
import { Reviews } from './Reviews'
import { Services } from './Services'
import { Works } from './Works'

export function LandingPage({ business }: { business: Business }) {
  return (
    <>
      <NavBar />
      <Hero />
      <About />
      <Services business={business} />
      <Works />
      <Reviews />
      <Contacts />
      <Footer />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line/60 bg-bg/80 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden">
        <Button size="lg" block icon="calendar" onClick={() => navigate('/book')}>
          Записаться онлайн
        </Button>
      </div>
    </>
  )
}
