import { navigate } from '../../platform/web/history'
import { site } from '../../site.config'
import { Wordmark } from './Wordmark'

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 pt-10 pb-28 md:flex-row md:items-end md:justify-between md:px-8 md:pb-10">
        <div className="flex flex-col gap-2">
          <Wordmark size="lg" />
          <p className="text-caption text-fg-2">
            {site.barber.name} · {site.barber.role} · {site.shop.name} · {site.shop.address}
          </p>
        </div>
        <div className="flex flex-col gap-1 text-caption text-fg-3 md:items-end">
          <button type="button" onClick={() => navigate('/admin')} className="text-left hover:text-fg-2 md:text-right">
            Кабинет мастера
          </button>
          <p>© {new Date().getFullYear()} · Демо-версия сайта, данные условные</p>
        </div>
      </div>
    </footer>
  )
}
