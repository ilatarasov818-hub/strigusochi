import { navigate, scrollToId } from '../../platform/web/history'
import { Button } from '../../ui/Button'
import { Wordmark } from './Wordmark'

const LINKS = [
  { id: 'about', label: 'О мастере' },
  { id: 'services', label: 'Услуги' },
  { id: 'works', label: 'Работы' },
  { id: 'reviews', label: 'Отзывы' },
  { id: 'contacts', label: 'Контакты' },
]

export function NavBar() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-line/60 bg-bg/70 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-5 md:h-16 md:px-8">
        <button type="button" onClick={() => scrollToId('top')} className="mr-auto" aria-label="Наверх">
          <Wordmark />
        </button>
        <nav className="hidden gap-6 md:flex">
          {LINKS.map((l) => (
            <button key={l.id} type="button" onClick={() => scrollToId(l.id)} className="text-body text-fg-2 transition hover:text-fg-1">
              {l.label}
            </button>
          ))}
        </nav>
        <Button size="md" onClick={() => navigate('/book')}>
          Записаться
        </Button>
      </div>
    </header>
  )
}
