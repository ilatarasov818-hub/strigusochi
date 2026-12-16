import { scrollToId } from '../../platform/web/dom'
import { site } from '../../site.config'
import { BookLink } from './BookLink'
import { Wordmark } from './Wordmark'

const LINKS = [
  { id: 'about', label: 'О мастере' },
  { id: 'services', label: 'Услуги' },
  ...(site.works.length ? [{ id: 'works', label: 'Работы' }] : []),
  { id: 'reviews', label: 'Отзывы' },
  ...(site.atmosphere.length ? [{ id: 'atmosphere', label: 'Атмосфера' }] : []),
  { id: 'contacts', label: 'Контакты' },
]

export function NavBar() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-gold/15 bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-5 md:px-8">
        <button type="button" onClick={() => scrollToId('top')} className="mr-auto" aria-label="Наверх">
          <Wordmark />
        </button>
        <nav className="hidden gap-7 lg:flex">
          {LINKS.map((l) => (
            <button key={l.id} type="button" onClick={() => scrollToId(l.id)} className="text-body text-fg-2 transition hover:text-gold">
              {l.label}
            </button>
          ))}
        </nav>
        <BookLink />
      </div>
    </header>
  )
}
