# стригувсочи — сайт барбера Лёвы (Алексея)

Сайт барбера Лёвы (Алексей, Сочи, ул. Гагарина, 49): о мастере, услуги и цены, работы, рейтинг, контакты.
Все кнопки «Записаться» ведут на одну ссылку `bookingHref`; кнопка «Написать в Telegram» — в личку мастеру.

Живая версия: https://ilatarasov818-hub.github.io/strigusochi/

## Запуск на своём компьютере (Windows)

Нужен Node.js 22+ (https://nodejs.org). В PowerShell:

```powershell
git clone https://github.com/ilatarasov818-hub/strigusochi.git
cd strigusochi
npm install
npm run dev
```

Откройте http://localhost:5173

Дальше, после обновлений: `git pull`, `npm install`, `npm run dev`.

## Как поменять данные

Все данные — в одном файле: **`src/site.config.ts`**.

- Имя мастера, барбершоп, адрес, время работы, тексты блоков.
- Контакты: `contacts` (телефон, Telegram, WhatsApp, Instagram, TikTok). Пустое поле — строка/кнопка скрыта.
- Запись: `bookingHref` — куда ведут все кнопки «Записаться».
- Услуги и цены: `services` (`duration` можно не указывать — тогда время не показывается).
- Фото работ: файлы в `public/photos/`, список в `works` (сетка 4:5, лучше кратно 4 штукам). Пустой список — раздел «Работы» скрыт.
- `hero.photo` (ПК, широкое) / `hero.photoMobile` (телефон, вертикальное) — фон первого экрана; `about.photo` — фото мастера.
- Карта: `shop.mapEmbed` — ссылка виджета Яндекс Карт (`ll` и `pt` — долгота, широта).

## Команды

- `npm run dev` — разработка.
- `npm run check` — линтер + тесты + сборка.
- Публикация: каждый push в `main` собирает сайт и выкладывает его на GitHub Pages (`.github/workflows/pages.yml`).

## Устройство

React + TypeScript + Vite + Tailwind v4 (цвета и шрифты — токены в `src/index.css`). Слои `src/lib` (форматирование) / `ui` / `platform/web` / `features/landing` / `app`.
