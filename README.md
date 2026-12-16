# стригувсочи — сайт барбера Алексея

Сайт мастера-барбера Алексея (Барбершоп «Куба», Сочи, ул. Гагарина, 49): о мастере, услуги и цены, рейтинг, атмосфера, контакты.
Запись — через онлайн-журнал барбершопа в yclients: каждая кнопка «Записаться» открывает его страницу с уже выбранным Алексеем (у услуг — и с выбранной услугой), поэтому записи не пересекаются с его расписанием.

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
- Контакты: `contacts` (телефон, Telegram, WhatsApp, Instagram). Пустое поле — строка на сайте скрыта.
- Запись: `booking.url` (страница мастера в yclients), `booking.serviceUrl` (то же с услугой, `{id}` — номер услуги в yclients), `booking.reviewsUrl` (отзывы).
- Услуги и цены: `services`; поле `yclientsId` — номер услуги в yclients.
- Фото работ: положите файлы в `public/photos/` и перечислите в `works` — появится раздел «Работы». Пока список пуст, раздел скрыт.
- `atmosphere` — иллюстрации настроения (не работы мастера), `hero.photo` / `hero.photoMobile` — фон первого экрана.
- Карта: `shop.mapEmbed` — ссылка виджета Яндекс Карт (`ll` и `pt` — долгота, широта).

## Команды

- `npm run dev` — разработка.
- `npm run check` — линтер + тесты + сборка.
- Публикация: каждый push в `main` собирает сайт и выкладывает его на GitHub Pages (`.github/workflows/pages.yml`).

## Устройство

React + TypeScript + Vite + Tailwind v4 (цвета и шрифты — токены в `src/index.css`). Слои `src/lib` (форматирование, ссылки на запись) / `ui` / `platform/web` / `features/landing` / `app`.
