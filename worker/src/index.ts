import { createApp } from './app'
import { defaultBusiness } from './business'
import { createNotifier } from './notifier'
import type { D1Like } from './store'

type Env = {
  DB: D1Database
  ADMIN_PASSWORD?: string
  TELEGRAM_BOT_TOKEN?: string
  TELEGRAM_CHAT_ID?: string
}

export default {
  fetch(request, env, ctx) {
    const app = createApp({
      db: env.DB as unknown as D1Like,
      business: defaultBusiness,
      notifier: createNotifier(env.TELEGRAM_BOT_TOKEN || undefined),
      adminPassword: env.ADMIN_PASSWORD ?? '',
      fixedChatId: env.TELEGRAM_CHAT_ID || undefined,
    })
    return app.fetch(request, env, ctx)
  },
} satisfies ExportedHandler<Env>
