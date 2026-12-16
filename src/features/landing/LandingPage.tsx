import { About } from './About'
import { Atmosphere } from './Atmosphere'
import { BookLink } from './BookLink'
import { Contacts } from './Contacts'
import { Footer } from './Footer'
import { Hero } from './Hero'
import { NavBar } from './NavBar'
import { Reviews } from './Reviews'
import { Services } from './Services'
import { Works } from './Works'

export function LandingPage() {
  return (
    <>
      <NavBar />
      <main>
        <Hero />
        <About />
        <Services />
        <Works />
        <Reviews />
        <Atmosphere />
        <Contacts />
      </main>
      <Footer />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/20 bg-ink/85 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
        <BookLink size="lg" block>
          Записаться онлайн
        </BookLink>
      </div>
    </>
  )
}
