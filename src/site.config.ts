/**
 * ВСЕ данные сайта в одном файле. Поменяйте значения — сайт обновится.
 * Пустое поле (например телефон '') = строка на сайте скрыта.
 * Фото: положите файл в public/photos/ и впишите путь, например 'photos/shop-01.webp'.
 */

export type Service = {
  id: string
  name: string
  description: string
  /** Minutes; the booking schedule uses it. */
  duration: number
  price: number
}
export type Photo = { title: string; photo: string }
/** Одна пара «до / после»: кадры одного клиента из начала и конца ролика. */
export type BeforeAfter = { title: string; before: string; after: string }

export type SiteConfig = {
  /** Личный бренд (как ник в TikTok): логотип в шапке и подвале. */
  brand: string
  /** Рейтинг и число отзывов считаются из опубликованных отзывов (кабинет мастера → «Отзывы»). */
  barber: { name: string; /** «Записаться к …» */ nameDative: string; role: string }
  /** `note` и `photos` — раздел о барбершопе (пустой список фото = раздел скрыт). */
  shop: { name: string; city: string; address: string; mapLink: string; mapEmbed: string; hoursText: string[]; note: string; photos: Photo[] }
  /** Пустая строка = строка/кнопка скрыта. */
  contacts: { phone: string; whatsapp: string; instagram: string; tiktok: string }
  /** Куда ведут все кнопки «Записаться»: '/book' = своя онлайн-запись сайта. Можно вписать внешнюю ссылку (https://…). */
  bookingHref: string
  /** Фон первого экрана; пустое поле = фон без фото. */
  hero: { eyebrow: string; title: string; titleAccent: string; subtitle: string; photo: string; photoMobile: string }
  /** `photo` — фото мастера; пустое поле = без фото. */
  about: { title: string; lead: string; paragraphs: string[]; points: string[]; photo: string }
  /** Пары «до / после» из роликов мастера. Пока список пуст — раздел «До и после» скрыт. */
  works: BeforeAfter[]
  currency: string
  services: Service[]
  /**
   * Общее расписание с барбершопом в YCLIENTS: свободное время на странице записи берётся оттуда,
   * а запись с сайта создаётся там же. Работает, когда на GitHub задан секрет YCLIENTS_PARTNER_TOKEN.
   * `services`: id услуги сайта → id той же услуги в YCLIENTS. Услуги без пары онлайн не записываются (только по телефону).
   */
  yclients: { companyId: number; staffId: number; services: Record<string, number> }
}

const brand = 'стригувсочи'
const address = 'Сочи, ул. Гагарина, 49'

export const site: SiteConfig = {
  brand,
  barber: { name: 'Алексей', nameDative: 'Лёве', role: 'Барбер' },
  shop: {
    name: 'Барбершоп «Куба»',
    city: 'Сочи',
    address,
    mapLink: 'https://yandex.ru/maps/?text=' + encodeURIComponent(address),
    mapEmbed: 'https://yandex.ru/map-widget/v1/?ll=39.725714%2C43.606401&z=16&pt=39.725714%2C43.606401%2Cpm2gnm',
    hoursText: ['По записи, 10:00–21:00'],
    note: 'Здесь я принимаю: кубинские мотивы на стенах, красные кресла и спокойная атмосфера. Заходите, буду рад',
    photos: [
      { title: 'Зал барбершопа: рабочее место и вывеска', photo: 'photos/shop-01.webp' },
      { title: 'Зона ожидания с большим граффити', photo: 'photos/shop-02.webp' },
      { title: 'Рабочее место барбера', photo: 'photos/shop-03.webp' },
      { title: 'Гитара в кубинском стиле', photo: 'photos/shop-04.webp' },
    ],
  },
  contacts: {
    phone: '+7 967 645-45-30',
    whatsapp: '',
    instagram: 'https://instagram.com/lyova_haircut',
    tiktok: 'https://www.tiktok.com/@barberlyova',
  },
  bookingHref: '/book',
  hero: {
    eyebrow: 'Барбер · Сочи',
    title: 'Лёва',
    titleAccent: 'барбер в Сочи',
    subtitle: 'Стрижки любой сложности: короткие, длинные, кудрявые. Каждому клиенту показываю, как уложить волосы дома',
    photo: 'photos/hero.webp',
    photoMobile: 'photos/hero-mobile.webp',
  },
  about: {
    title: 'О мастере',
    lead: 'Стрижка под ваш характер',
    paragraphs: [
      'Меня зовут Алексей, в Сочи меня знают как барбера Лёву. Стригу мужчин, подростков и детей',
      'Каждому клиенту рассказываю и показываю, как уложить стрижку, чтобы дома она выглядела так же, как в кресле',
      'Регулярно езжу на обучение и осваиваю новые техники. Всё новое сразу пробую в работе',
    ],
    points: ['Короткие стрижки и фейды', 'Длинные и кудрявые волосы', 'Биозавивка: объём на 3–6 месяцев', 'Борода и королевское бритьё'],
    photo: 'photos/master.webp',
  },
  works: Array.from({ length: 4 }, (_, i) => {
    const n = String(i + 1).padStart(2, '0')
    return { title: `Клиент ${i + 1}`, before: `photos/ba-${n}-before.webp`, after: `photos/ba-${n}-after.webp` }
  }),
  currency: '₽',
  services: [
    { id: 'haircut', name: 'Мужская стрижка', description: 'Мытьё головы до и после, сушка феном, укладка стайлингом', duration: 60, price: 1500 },
    { id: 'long', name: 'Стрижка на длинные волосы', description: 'Мытьё головы, стрижка, сушка феном, укладка', duration: 60, price: 2500 },
    { id: 'combo', name: 'Стрижка + борода', description: 'Стрижка и моделирование бороды за один визит', duration: 90, price: 2500 },
    { id: 'father-son', name: 'Стрижка отец и сын', description: 'Две стрижки за один визит', duration: 90, price: 2800 },
    { id: 'face', name: 'Стрижка + уход для лица', description: 'Стрижка и уход: очищение, эксфолиация, распаривание (Nishman)', duration: 90, price: 2800 },
    { id: 'beard', name: 'Моделирование бороды', description: 'Мытьё, оформление бороды, уход за кожей после бритья, укладка', duration: 40, price: 1200 },
    { id: 'shave', name: 'Королевское бритьё', description: 'Распаривание, бритьё безопасным лезвием, уход после бритья', duration: 40, price: 1500 },
    { id: 'head-shave', name: 'Бритьё головы', description: 'Гладкое бритьё головы с уходом', duration: 45, price: 1500 },
    { id: 'perm', name: 'Биозавивка', description: 'Естественные локоны, объём и текстура без ежедневной укладки. Эффект в среднем 3–6 месяцев', duration: 120, price: 6000 },
    { id: 'women-short', name: 'Женская короткая стрижка', description: 'Короткая стрижка, сушка феном, укладка', duration: 60, price: 1500 },
    { id: 'grey', name: 'Камуфляж седины', description: 'Окрашивание седины, сушка феном, укладка (1 зона)', duration: 30, price: 1500 },
    { id: 'face-care', name: 'Уход для лица', description: 'Очищение, эксфолиация, распаривание', duration: 30, price: 1500 },
    { id: 'scalp-care', name: 'Уход для головы', description: 'Уход за кожей головы и волосами', duration: 30, price: 1500 },
    { id: 'wax', name: 'Горячий воск', description: 'Уши, нос, брови', duration: 15, price: 500 },
  ],
  yclients: {
    companyId: 1199988,
    staffId: 6023823,
    services: {
      haircut: 18481041, // Мужская стрижка
      combo: 26630886, // Стрижка + Борода
      'father-son': 19396784, // Стрижка отец и сын
      face: 19480729, // Стрижка + уход для лица
      beard: 18544131, // Моделирование бороды
      shave: 18544574, // Королевское бритье
      'head-shave': 19699265, // Бритье головы
      perm: 30578403, // Биозавивка волос
      grey: 18544618, // Камуфляж седины (1 зона)
      'face-care': 19480691, // Уход для лица (косметика Nishman)
      wax: 18544607, // Горячий воск
      // Нет пары в YCLIENTS: long, women-short, scalp-care.
    },
  },
}
