import { useState } from 'react'
import { api, errorText, type NotifyStatus } from '../../data/api'
import type { Resource } from '../../data/hooks'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Icon } from '../../ui/Icon'

function statusText({ configured, linked, fixed }: NotifyStatus): string {
  if (fixed) return 'Включены: новые записи, отмены и отзывы приходят в Telegram-чат, который указал владелец сайта.'
  if (linked) return 'Включены: новые записи, отмены и отзывы приходят вам в Telegram.'
  if (configured) return 'Напишите боту уведомлений /start в Telegram, затем нажмите «Подключить».'
  return 'Пока выключены: бот для уведомлений ещё не подключён. Попросите того, кто настраивал сайт, подключить его.'
}

export function NotifyCard({ password, status }: { password: string; status: Resource<NotifyStatus> }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  if (!status.data) return null
  const { configured, linked, fixed } = status.data

  const run = async (action: () => Promise<string>) => {
    setBusy(true)
    setMessage(null)
    try {
      setMessage(await action())
      status.refresh()
    } catch (err) {
      setMessage(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const link = () => run(async () => (await api.notifyLink(password), 'Готово! Проверьте сообщение от бота.'))
  const test = () =>
    run(async () => ((await api.notifyTest(password)).ok ? 'Отправили проверочное сообщение.' : 'Не удалось отправить.'))

  return (
    <Card>
      <div className="flex items-start gap-3">
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-full ring-1 ${linked ? 'bg-success/10 text-success ring-success/30' : 'bg-ink-3 text-fg-2 ring-gold/20'}`}
        >
          <Icon name="send" size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-title font-medium">Уведомления в Telegram</p>
          <p className="pt-0.5 text-caption text-fg-2">{statusText(status.data)}</p>
          {message && <p className="pt-1.5 text-caption text-fg">{message}</p>}
        </div>
      </div>
      {configured && (
        <div className="flex flex-wrap justify-end gap-2 pt-3">
          {linked && (
            <Button variant="secondary" onClick={test} disabled={busy}>
              Проверить
            </Button>
          )}
          {!fixed && (
            <Button variant={linked ? 'ghost' : 'primary'} onClick={link} loading={busy}>
              {linked ? 'Переподключить' : 'Подключить'}
            </Button>
          )}
        </div>
      )}
    </Card>
  )
}
