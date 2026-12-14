/**
 * ВСЕ данные сайта в одном файле. Поменяйте значения — сайт обновится.
 * Фото: положите файл в папку public/photos/ и впишите имя в поле `photo` (например 'photos/work-1.webp').
 * Пока поле пустое — показывается аккуратная цветная заглушка.
 */
import type { Business } from './lib/types'

export type Review = { name: string; text: string; date: string; rating: number }
export type Work = { title: string; photo?: string }

export type SiteConfig = {
  /** Личный бренд (как ник в TikTok): логотип в шапке, подвале и в записи. */
  brand: string
  barber: { name: string; role: string; rating: string; reviewsCount: number }
  shop: { name: string; city: string; address: string; mapLink: string; mapEmbed: string; hoursText: string[] }
  contacts: { phone: string; telegram: string; whatsapp: string; instagram: string }
  hero: { eyebrow: string; title: string; titleAccent: string; subtitle: string; photo?: string }
  about: { title: string; paragraphs: string[]; points: string[] }
  works: Work[]
  reviews: Review[]
  /** Booking engine settings: services, prices, hours. */
  business: Business
  /** Password for the demo master cabinet (/admin). */
  adminPassword: string
}

/** Бренд — одно поле. Вариант на выбор клиента: 'барберлёва'. */
const brand = 'стригувсочи'
const address = 'Сочи, ул. Гагарина, 49'

export const site: SiteConfig = {
  brand,
  barber: {
    name: 'Алексей',
    role: 'Барбер',
    rating: '5.0',
    reviewsCount: 12,
  },
  shop: {
    name: 'Барбершоп «Куба»',
    city: 'Сочи',
    address,
    mapLink: 'https://yandex.ru/maps/?text=' + encodeURIComponent(address),
    mapEmbed: 'https://yandex.ru/map-widget/v1/?ll=39.725714%2C43.606401&z=16&pt=39.725714%2C43.606401%2Cpm2gnm',
    hoursText: ['Ежедневно: 10:00–21:00', 'Запись онлайн — круглосуточно'],
  },
  contacts: {
    phone: '+7 900 000-00-00',
    telegram: 'https://t.me/username',
    whatsapp: 'https://wa.me/79000000000',
    instagram: 'https://instagram.com/username',
  },
  hero: {
    eyebrow: 'Барбершоп «Куба» · Гагарина, 49',
    title: 'Алексей',
    titleAccent: 'барбер в Сочи',
    subtitle: 'Мужские стрижки и борода с вниманием к деталям. Работаю в барбершопе «Куба» — запись онлайн за минуту.',
  },
  about: {
    title: 'О мастере',
    paragraphs: [
      'Меня зовут Алексей, я барбер в Сочи. Принимаю в барбершопе «Куба» на улице Гагарина, 49.',
      'Перед стрижкой спрашиваю, как вы укладываетесь и сколько времени готовы на это тратить. Подбираю форму под тип волос и черты лица — чтобы стрижка выглядела хорошо не только в день визита, но и через три недели.',
    ],
    points: ['Фейды и текстурные стрижки', 'Классические мужские стрижки', 'Борода: форма, контур, уход', 'Стрижка машинкой и ножницами'],
  },
  works: [
    { title: 'Скин-фейд с текстурой', photo: 'photos/work-1.webp' },
    { title: 'Классический кроп', photo: 'photos/work-2.webp' },
    { title: 'Борода: форма и контур', photo: 'photos/work-3.webp' },
    { title: 'Помпадур', photo: 'photos/work-4.webp' },
    { title: 'Тейпер + борода', photo: 'photos/work-5.webp' },
    { title: 'Барбершоп «Куба»', photo: 'photos/work-8.webp' },
  ],
  reviews: [
    { name: 'Дмитрий', date: 'ноябрь 2026', rating: 5, text: 'Хожу к Алексею уже полгода. Ни разу не пришлось объяснять дважды — помнит, как я люблю. Фейд аккуратный, держится недели три.' },
    { name: 'Сергей К.', date: 'октябрь 2026', rating: 5, text: 'Пришёл с фото из интернета — Алексей честно сказал, что под мои волосы лучше чуть иначе, и оказался прав. Теперь только к нему.' },
    { name: 'Максим', date: 'октябрь 2026', rating: 5, text: 'Отрастил бороду, но не понимал, что с ней делать. Алексей придумал форму под лицо и объяснил, как ухаживать дома.' },
    { name: 'Игорь', date: 'сентябрь 2026', rating: 5, text: 'Удобно, что запись онлайн и без ожидания. Приятная атмосфера в «Кубе», Алексей работает спокойно и без спешки.' },
  ],
  business: {
    name: brand,
    master: 'Алексей, барбер · Барбершоп «Куба»',
    tagline: 'Мужские стрижки и борода в Сочи',
    address,
    phone: '+7 900 000-00-00',
    accent: '#1a7f56',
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
      sun: { start: '10:00', end: '21:00' },
    },
    breaks: [],
    services: [
      { id: 'haircut', name: 'Мужская стрижка', description: 'Мытьё головы до и после, сушка феном, укладка стайлингом', duration: 60, price: 1500 },
      { id: 'scissors', name: 'Мужская стрижка ножницами', description: 'Мытьё головы, стрижка ножницами, сушка феном, укладка', duration: 60, price: 2500 },
      { id: 'combo', name: 'Стрижка + борода', description: 'Стрижка и моделирование бороды за один визит', duration: 90, price: 2500 },
      { id: 'beard', name: 'Моделирование бороды', description: 'Мытьё, оформление бороды, уход за кожей после бритья, укладка', duration: 40, price: 1200 },
      { id: 'shave', name: 'Королевское бритьё', description: 'Распаривание, бритьё безопасным лезвием, уход после бритья', duration: 40, price: 1500 },
      { id: 'head-shave', name: 'Бритьё головы', description: 'Гладкое бритьё головы с уходом', duration: 45, price: 1500 },
      { id: 'grey', name: 'Камуфляж седины', description: 'Окрашивание седины, сушка феном, укладка (1 зона)', duration: 30, price: 1500 },
      { id: 'father-son', name: 'Стрижка отец и сын', description: 'Две стрижки за один визит', duration: 90, price: 2800 },
      { id: 'face', name: 'Стрижка + уход для лица', description: 'Стрижка и уход: очищение, эксфолиация, распаривание (Nishman)', duration: 90, price: 2800 },
      { id: 'wax', name: 'Горячий воск', description: 'Уши, нос, брови', duration: 15, price: 500 },
    ],
  },
  adminPassword: 'demo',
}
