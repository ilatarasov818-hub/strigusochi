import type { ReactNode } from 'react'
import { site } from '../../site.config'
import { LinkButton } from '../../ui/Button'
import { Icon, type IconName } from '../../ui/Icon'
import { Band, Heading } from '../../ui/Section'
import { BookLink } from './BookLink'

function Row({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4 border-b border-gold-deep/20 py-4">
      <Icon name={icon} className="mt-0.5 text-gold-deep" />
      <div>
        <p className="text-caption font-semibold tracking-[0.14em] text-gold-deep uppercase">{label}</p>
        <div className="pt-1 text-lead">{children}</div>
      </div>
    </div>
  )
}

export function Contacts() {
  const { shop, contacts } = site
  const messengers = [
    { href: contacts.telegram, label: 'Написать в Telegram', icon: 'send' as const },
    { href: contacts.whatsapp, label: 'WhatsApp', icon: 'message' as const },
    { href: contacts.instagram, label: 'Instagram', icon: 'camera' as const },
    { href: contacts.tiktok, label: 'TikTok', icon: 'link' as const },
  ].filter((m) => m.href)
  return (
    <Band tone="light" id="contacts">
      <Heading tone="light" eyebrow="Контакты" title="Как добраться" />
      <div className="grid gap-10 pt-12 md:grid-cols-[5fr_6fr] md:gap-14 md:pt-16">
        <div className="flex flex-col">
          <Row icon="pin" label="Адрес">
            <p>{shop.name}</p>
            <p className="text-on-cream-2">{shop.address}</p>
          </Row>
          <Row icon="clock" label="Время работы">
            {shop.hoursText.map((h) => (
              <p key={h}>{h}</p>
            ))}
          </Row>
          {contacts.phone && (
            <Row icon="phone" label="Телефон">
              <a href={`tel:+${contacts.phone.replace(/\D/g, '')}`} className="hover:text-gold-deep">
                {contacts.phone}
              </a>
            </Row>
          )}
          {messengers.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-6">
              {messengers.map((m) => (
                <LinkButton key={m.label} href={m.href} variant="outline-dark" icon={m.icon}>
                  {m.label}
                </LinkButton>
              ))}
            </div>
          )}
          <div className="flex flex-col gap-3 pt-8 sm:flex-row">
            <BookLink size="lg">Записаться онлайн</BookLink>
            <LinkButton href={shop.mapLink} variant="outline-dark" size="lg" icon="pin">
              Яндекс Карты
            </LinkButton>
          </div>
        </div>
        <div className="flex min-h-80 overflow-hidden rounded-card ring-1 ring-gold-deep/30">
          <iframe title={`Карта: ${shop.address}`} src={shop.mapEmbed} loading="lazy" className="min-h-80 w-full flex-1 border-0 sepia-[0.25]" />
        </div>
      </div>
    </Band>
  )
}
