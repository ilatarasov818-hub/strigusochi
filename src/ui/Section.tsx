import type { ReactNode } from 'react'

type Tone = 'dark' | 'light' | 'green'

const TONES: Record<Tone, string> = {
  dark: 'bg-ink text-fg',
  light: 'bg-cream text-on-cream',
  green: 'bg-spruce-deep text-fg',
}

/** Page band with a texture layer: dark (charcoal), light (ivory) or green (spruce). */
export function Band({ tone = 'dark', id, className = '', children }: { tone?: Tone; id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`relative isolate scroll-mt-16 overflow-hidden ${TONES[tone]} ${className}`}>
      {tone === 'dark' && (
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_85%_0%,rgb(201_164_92/0.10),transparent_70%),radial-gradient(40rem_30rem_at_0%_100%,rgb(165_97_46/0.08),transparent_70%)]" />
      )}
      {tone === 'green' && (
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50rem_30rem_at_50%_0%,rgb(201_164_92/0.14),transparent_70%),radial-gradient(ellipse_at_center,transparent_50%,rgb(0_0_0/0.35))]" />
      )}
      <div aria-hidden className={`absolute inset-0 -z-10 ${tone === 'light' ? 'bg-(image:--grain-dark)' : 'bg-(image:--grain)'}`} />
      <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">{children}</div>
    </section>
  )
}

/** Small-caps label + serif heading with a thin gold rule. */
export function Heading({ eyebrow, title, tone = 'dark', center = false }: { eyebrow: string; title: string; tone?: Tone; center?: boolean }) {
  const light = tone === 'light'
  return (
    <header className={`flex flex-col gap-4 ${center ? 'items-center text-center' : ''}`}>
      <p className={`flex items-center gap-3 text-caption font-semibold tracking-[0.18em] uppercase ${light ? 'text-gold-deep' : 'text-gold'}`}>
        <span className={`h-px w-8 ${light ? 'bg-gold-deep/60' : 'bg-gold/60'}`} />
        {eyebrow}
        {center && <span className={`h-px w-8 ${light ? 'bg-gold-deep/60' : 'bg-gold/60'}`} />}
      </p>
      <h2 className="max-w-3xl font-serif text-headline font-medium text-balance md:text-hero">{title}</h2>
    </header>
  )
}

/** Thin gold divider with a small diamond in the middle. */
export function Ornament({ tone = 'dark', className = '' }: { tone?: Tone; className?: string }) {
  const c = tone === 'light' ? 'bg-gold-deep/50' : 'bg-gold/50'
  return (
    <div aria-hidden className={`flex items-center gap-3 ${className}`}>
      <span className={`h-px flex-1 ${c}`} />
      <span className={`size-1.5 rotate-45 ${tone === 'light' ? 'bg-gold-deep' : 'bg-gold'}`} />
      <span className={`h-px flex-1 ${c}`} />
    </div>
  )
}
