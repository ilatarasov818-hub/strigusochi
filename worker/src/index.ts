import { site } from '../../src/site.config'
import { createApp } from './app'
import { defaultBusiness } from './business'
import { createNotifier } from './notifier'
import type { D1Like } from './store'
import { createYclients, type Yclients } from './yclients'

type Env = {
  DB: D1Database
  ADMIN_PASSWORD?: string
  TELEGRAM_BOT_TOKEN?: string
  TELEGRAM_CHAT_ID?: string
  /** Set = free times and bookings go through the barbershop's YCLIENTS (see site.config `yclients`). */
  YCLIENTS_PARTNER_TOKEN?: string
}

// One client per isolate, so its short cache of free times is shared between requests.
let yclients: { token: string; client: Yclients } | undefined

function yclientsFor(token: string | undefined): Yclients | undefined {
  const clean = token?.trim()
  if (!clean || !site.yclients.companyId || !site.yclients.staffId) return undefined
  if (yclients?.token !== clean) yclients = { token: clean, client: createYclients({ token: clean, config: site.yclients }) }
  return yclients.client
}

export default {
  fetch(request, env, ctx) {
    const app = createApp({
      db: env.DB as unknown as D1Like,
      business: defaultBusiness,
      notifier: createNotifier(env.TELEGRAM_BOT_TOKEN || undefined),
      adminPassword: env.ADMIN_PASSWORD ?? '',
      fixedChatId: env.TELEGRAM_CHAT_ID || undefined,
      yclients: yclientsFor(env.YCLIENTS_PARTNER_TOKEN),
    })
    return app.fetch(request, env, ctx)
  },
} satisfies ExportedHandler<Env>
