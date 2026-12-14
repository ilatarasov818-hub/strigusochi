import type { ReactNode } from 'react'

export function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto w-full max-w-6xl scroll-mt-16 px-5 py-16 md:px-8 md:py-24">
      <p className="text-caption font-semibold tracking-[0.2em] text-accent-soft uppercase">{eyebrow}</p>
      <h2 className="pt-3 font-display text-headline font-bold tracking-tight md:text-hero">{title}</h2>
      <div className="pt-8 md:pt-12">{children}</div>
    </section>
  )
}
