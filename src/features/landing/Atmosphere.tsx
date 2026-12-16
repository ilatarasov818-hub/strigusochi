import { site } from '../../site.config'
import { Band, Heading } from '../../ui/Section'
import { Gallery } from './Gallery'

export function Atmosphere() {
  if (!site.atmosphere.length) return null
  return (
    <Band id="atmosphere">
      <div className="flex flex-col gap-6 pb-12 md:flex-row md:items-end md:justify-between md:pb-16">
        <Heading eyebrow="Атмосфера" title="Классика, тёплый свет и время для себя" />
        <p className="max-w-sm text-body text-fg-2">Горячее полотенце, острая бритва и спокойный разговор — визит, после которого хочется вернуться.</p>
      </div>
      <Gallery photos={site.atmosphere} />
      <p className="pt-8 text-caption text-fg-3">Иллюстрации передают настроение и не являются фотографиями барбершопа или работ мастера.</p>
    </Band>
  )
}
