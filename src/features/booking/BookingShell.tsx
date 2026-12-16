import type { ReactNode } from 'react'
import { hrefFor, navigate } from '../../platform/web/history'
import { Wordmark } from '../landing/Wordmark'

/** Link to the landing page that stays inside the app (no reload). */
export function HomeLink({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <a
      href={hrefFor('/')}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        navigate('/')
      }}
      className={className}
    >
      {children}
    </a>
  )
}

/** Booking, client and cabinet pages: slim brand bar on the salon's charcoal background. */
export function BookingShell({ wide = false, children }: { wide?: boolean; children: ReactNode }) {
  const width = wide ? 'max-w-2xl' : 'max-w-md'
  return (
    <div className="relative isolate min-h-svh bg-ink">
      <div
        aria-hidden
        className="fixed inset-0 -z-10 bg-[radial-gradient(50rem_26rem_at_85%_0%,rgb(201_164_92/0.10),transparent_70%),radial-gradient(36rem_26rem_at_0%_100%,rgb(31_74_53/0.30),transparent_70%)]"
      />
      <div aria-hidden className="fixed inset-0 -z-10 bg-(image:--grain)" />
      <header className="sticky top-0 z-20 border-b border-gold/15 bg-ink/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className={`mx-auto flex h-14 w-full items-center px-4 ${width}`}>
          <HomeLink className="rounded-control transition hover:text-gold-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
            <Wordmark />
          </HomeLink>
        </div>
      </header>
      <div className={`mx-auto flex w-full flex-col gap-5 px-4 pt-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] ${width}`}>
        {children}
      </div>
    </div>
  )
}
