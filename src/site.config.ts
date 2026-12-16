/**
 * ВСЕ данные сайта в одном файле. Поменяйте значения — сайт обновится.
 * Пустое поле (например телефон '') = строка на сайте скрыта.
 * Фото: положите файл в public/photos/ и впишите путь, например 'photos/work-1.webp'.
 */

export type Service = {
  id: string
  name: string
  description: string
  /** Minutes. */
  duration: number
  price: number
  /** Service id in yclients: the button opens booking with this service chosen. Empty = just the master. */
  yclientsId?: number
}
export type Photo = { title: string; photo: string }

export type SiteConfig = {
  /** Личный бренд (как ник в TikTok): логотип в шапке и подвале. */
  brand: string
  barber: { name: string; /** «Записаться к …» */ nameDative: string; role: string; rating: string; reviewsCount: number }
  shop: { name: string; city: string; address: string; mapLink: string; mapEmbed: string; hoursText: string[] }
  /** Пустая строка = строка скрыта. */
  contacts: { phone: string; telegram: string; whatsapp: string; instagram: string }
  /** Онлайн-запись через yclients барбершопа (там же расписание мастера и отзывы). */
  booking: { url: string; serviceUrl: string; reviewsUrl: string }
  /** Фон первого экрана; пустое поле = фон без фото. */
  hero: { eyebrow: string; title: string; titleAccent: string; subtitle: string; photo: string; photoMobile: string }
  about: { title: string; lead: string; paragraphs: string[]; points: string[] }
  /** Настоящие фото работ мастера. Пока список пуст — раздел «Работы» скрыт. */
  works: Photo[]
  /** Иллюстрации настроения (не работы мастера и не фото барбершопа). */
  atmosphere: Photo[]
  currency: string
  services: Service[]
}

const brand = 'стригувсочи'
const address = 'Сочи, ул. Гагарина, 49'

export const site: SiteConfig = {
  brand,
  barber: { name: 'Алексей', nameDative: 'Алексею', role: 'Барбер', rating: '5.0', reviewsCount: 12 },
  shop: {
    name: 'Барбершоп «Куба»',
    city: 'Сочи',
    address,
    mapLink: 'https://yandex.ru/maps/?text=' + encodeURIComponent(address),
    mapEmbed: 'https://yandex.ru/map-widget/v1/?ll=39.725714%2C43.606401&z=16&pt=39.725714%2C43.606401%2Cpm2gnm',
    hoursText: ['Ежедневно, по записи'],
  },
  contacts: { phone: '', telegram: '', whatsapp: '', instagram: '' },
  booking: {
    url: 'https://n1317639.yclients.com/company/1199988/personal/menu?o=m6023823',
    serviceUrl: 'https://n1317639.yclients.com/company/1199988/personal/menu?o=m6023823s{id}',
    reviewsUrl: 'https://n1317639.yclients.com/company/1199988/personal/select-master/master-info/1199988/6023823?o=m6023823',
  },
  hero: {
    eyebrow: 'Барбершоп «Куба» · Сочи',
    title: 'Алексей',
    titleAccent: 'барбер в Сочи',
    subtitle: 'Мужские стрижки, борода и королевское бритьё. Спокойно, без спешки и с вниманием к деталям.',
    photo: '',
    photoMobile: '',
  },
  about: {
    title: 'О мастере',
    lead: 'Стрижка, которая подходит именно вам',
    paragraphs: [
      'Меня зовут Алексей, я барбер в Сочи. Принимаю в барбершопе «Куба» на улице Гагарина, 49.',
      'Перед стрижкой спрашиваю, как вы укладываетесь и сколько времени готовы на это тратить. Подбираю форму под тип волос и черты лица — чтобы стрижка выглядела хорошо не только в день визита, но и через три недели.',
    ],
    points: ['Фейды и текстурные стрижки', 'Классические мужские стрижки', 'Борода: форма, контур, уход', 'Королевское бритьё'],
  },
  works: [],
  atmosphere: [],
  currency: '₽',
  services: [
    { id: 'haircut', name: 'Мужская стрижка', description: 'Мытьё головы до и после, сушка феном, укладка стайлингом', duration: 60, price: 1500, yclientsId: 18481041 },
    { id: 'scissors', name: 'Мужская стрижка ножницами', description: 'Мытьё головы, стрижка ножницами, сушка феном, укладка', duration: 60, price: 2500, yclientsId: 18544057 },
    { id: 'combo', name: 'Стрижка + борода', description: 'Стрижка и моделирование бороды за один визит', duration: 90, price: 2500, yclientsId: 26630886 },
    { id: 'beard', name: 'Моделирование бороды', description: 'Мытьё, оформление бороды, уход за кожей после бритья, укладка', duration: 40, price: 1200, yclientsId: 18544131 },
    { id: 'shave', name: 'Королевское бритьё', description: 'Распаривание, бритьё безопасным лезвием, уход после бритья', duration: 40, price: 1500, yclientsId: 18544574 },
    { id: 'head-shave', name: 'Бритьё головы', description: 'Гладкое бритьё головы с уходом', duration: 45, price: 1500, yclientsId: 19699265 },
    { id: 'grey', name: 'Камуфляж седины', description: 'Окрашивание седины, сушка феном, укладка (1 зона)', duration: 30, price: 1500, yclientsId: 18544618 },
    { id: 'father-son', name: 'Стрижка отец и сын', description: 'Две стрижки за один визит', duration: 90, price: 2800, yclientsId: 19396784 },
    { id: 'face', name: 'Стрижка + уход для лица', description: 'Стрижка и уход: очищение, эксфолиация, распаривание (Nishman)', duration: 90, price: 2800, yclientsId: 19480729 },
    { id: 'wax', name: 'Горячий воск', description: 'Уши, нос, брови', duration: 15, price: 500, yclientsId: 18544607 },
  ],
}
