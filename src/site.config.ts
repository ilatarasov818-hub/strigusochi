/**
 * ВСЕ данные сайта в одном файле. Поменяйте значения — сайт обновится.
 * Фото: положите файл в папку public/photos/ и впишите имя в поле `photo` (например 'photos/work-1.webp').
 * Пока поле пустое — показывается аккуратная цветная заглушка.
 */
import type { Business } from './lib/types'

export type Review = { name: string; text: string; date: string; rating: number }
export type Work = { title: string; photo?: string }

export type SiteConfig = {
  barber: { name: string; role: string; years: number; clients: string; photo?: string }
  shop: { name: string; city: string; address: string; mapLink: string; mapEmbed: string; hoursText: string[] }
  contacts: { phone: string; telegram: string; whatsapp: string; instagram: string }
  hero: { eyebrow: string; title: string; subtitle: string; photo?: string }
  about: { title: string; paragraphs: string[]; points: string[] }
  works: Work[]
  reviews: Review[]
  /** Booking engine settings: services, prices, hours. */
  business: Business
  /** Password for the demo master cabinet (/admin). */
  adminPassword: string
}

const address = 'Сочи, ул. Навагинская, 9'

export const site: SiteConfig = {
  barber: {
    name: 'Артём Волков',
    role: 'Барбер',
    years: 8,
    clients: '3 000+',
  },
  shop: {
    name: 'Чёрная бритва',
    city: 'Сочи',
    address,
    mapLink: 'https://yandex.ru/maps/?text=' + encodeURIComponent(address),
    mapEmbed: 'https://yandex.ru/map-widget/v1/?ll=39.7218%2C43.5856&z=16&pt=39.7218%2C43.5856%2Cpm2blm',
    hoursText: ['Пн–Сб: 10:00–21:00', 'Вс: 11:00–19:00'],
  },
  contacts: {
    phone: '+7 900 000-00-00',
    telegram: 'https://t.me/username',
    whatsapp: 'https://wa.me/79000000000',
    instagram: 'https://instagram.com/username',
  },
  hero: {
    eyebrow: 'Барбершоп «Чёрная бритва» · Сочи',
    title: 'Артём Волков',
    subtitle: 'Мужские стрижки и бороды, которые держат форму. Без спешки, с вниманием к деталям — запись онлайн за минуту.',
  },
  about: {
    title: 'О мастере',
    paragraphs: [
      'Стригу 8 лет: начинал в Краснодаре, последние пять лет работаю в Сочи. Учился у топовых барберов Москвы и регулярно прохожу курсы по новым техникам.',
      'Перед стрижкой всегда спрашиваю, как вы укладываетесь и сколько времени готовы на это тратить. Подбираю форму под тип волос и черты лица — чтобы стрижка выглядела хорошо не только в день визита, но и через три недели.',
    ],
    points: ['Фейды любой сложности', 'Классика и текстурные стрижки', 'Борода: форма, контур, уход', 'Опасная бритва и горячие полотенца'],
  },
  works: [
    { title: 'Скин-фейд с текстурой' },
    { title: 'Классический кроп' },
    { title: 'Борода: форма и контур' },
    { title: 'Помпадур' },
    { title: 'Тейпер + борода' },
    { title: 'Королевское бритьё' },
    { title: 'Детская стрижка' },
    { title: 'Камуфляж седины' },
  ],
  reviews: [
    { name: 'Дмитрий', date: 'ноябрь 2026', rating: 5, text: 'Хожу к Артёму уже год. Ни разу не пришлось объяснять дважды — помнит, как я люблю. Фейд идеальный, держится недели три.' },
    { name: 'Сергей К.', date: 'октябрь 2026', rating: 5, text: 'Первый раз сделал королевское бритьё — это отдельное удовольствие. Горячие полотенца, ни одного пореза. Теперь только сюда.' },
    { name: 'Алексей', date: 'октябрь 2026', rating: 5, text: 'Привёл сына, 7 лет. Артём нашёл подход за пару минут, сын сидел спокойно и вышел довольный. Записались снова.' },
    { name: 'Игорь', date: 'сентябрь 2026', rating: 5, text: 'Отрастил бороду, но не понимал, что с ней делать. Артём придумал форму под лицо и объяснил, как ухаживать дома. Жена в восторге.' },
  ],
  business: {
    name: 'Барбершоп «Чёрная бритва»',
    master: 'Артём Волков, барбер',
    tagline: 'Мужские стрижки и бороды в центре Сочи',
    address,
    phone: '+7 900 000-00-00',
    accent: '#2f6bff',
    timezone: 'Europe/Moscow',
    currency: '₽',
    slotStep: 30,
    horizonDays: 14,
    minLeadMinutes: 60,
    hours: {
      mon: { start: '10:00', end: '21:00' },
      tue: { start: '10:00', end: '21:00' },
      wed: { start: '10:00', end: '21:00' },
      thu: { start: '10:00', end: '21:00' },
      fri: { start: '10:00', end: '21:00' },
      sat: { start: '10:00', end: '21:00' },
      sun: { start: '11:00', end: '19:00' },
    },
    breaks: [],
    services: [
      { id: 'haircut', name: 'Мужская стрижка', description: 'Консультация, мытьё головы, стрижка и укладка', duration: 60, price: 2000 },
      { id: 'combo', name: 'Стрижка + борода', description: 'Стрижка и оформление бороды за один визит', duration: 90, price: 3200 },
      { id: 'beard', name: 'Оформление бороды', description: 'Форма, контур опасной бритвой, уход маслом', duration: 45, price: 1500 },
      { id: 'kids', name: 'Детская стрижка', description: 'Для мальчиков до 12 лет', duration: 45, price: 1500 },
      { id: 'shave', name: 'Королевское бритьё', description: 'Опасная бритва, горячие полотенца, уход после бритья', duration: 60, price: 2500 },
      { id: 'grey', name: 'Камуфляж седины', description: 'Мягкое тонирование, выглядит естественно', duration: 30, price: 1500 },
    ],
  },
  adminPassword: 'demo',
}
