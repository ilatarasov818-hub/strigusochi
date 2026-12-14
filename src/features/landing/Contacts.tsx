import { site } from '../../site.config'
import { LinkButton } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { Section } from '../../ui/Section'

export function Contacts() {
  const { shop, contacts } = site
  const tel = `tel:+${contacts.phone.replace(/\D/g, '')}`
  return (
    <Section id="contacts" eyebrow="Контакты" title="Как добраться">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-5 rounded-card bg-surface p-6 ring-1 ring-line">
          <div>
            <p className="text-caption text-fg-2">Барбершоп</p>
            <p className="pt-1 text-title font-semibold">«{shop.name}»</p>
          </div>
          <p className="flex gap-3 text-body">
            <Icon name="pin" className="text-accent-soft" />
            {shop.address}
          </p>
          <div className="flex gap-3 text-body">
            <Icon name="clock" className="text-accent-soft" />
            <div>
              {shop.hoursText.map((h) => (
                <p key={h}>{h}</p>
              ))}
            </div>
          </div>
          <a href={tel} className="flex gap-3 text-body font-semibold hover:text-accent-soft">
            <Icon name="phone" className="text-accent-soft" />
            {contacts.phone}
          </a>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <LinkButton href={contacts.telegram} variant="secondary" icon="send">
              Telegram
            </LinkButton>
            <LinkButton href={contacts.whatsapp} variant="secondary" icon="message">
              WhatsApp
            </LinkButton>
          </div>
          <LinkButton href={shop.mapLink} variant="ghost" icon="pin">
            Открыть в Яндекс Картах
          </LinkButton>
        </div>
        <div className="min-h-72 overflow-hidden rounded-card ring-1 ring-line">
          <iframe title={`Карта: ${shop.address}`} src={shop.mapEmbed} loading="lazy" className="size-full min-h-72 border-0 grayscale invert-[0.9] hue-rotate-180" />
        </div>
      </div>
    </Section>
  )
}
