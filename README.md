# Сайт барбера — демо

Демо-сайт мастера-барбера с онлайн-записью: главная страница (о мастере, услуги и цены, работы, отзывы, контакты) и запись в 3 шага (услуга → дата и время → имя и телефон), «Мои записи» с переносом и отменой, кабинет мастера `/admin` (пароль `demo`).

Живая версия: https://ilatarasov818-hub.github.io/barber-demo/

> Это демо: записи хранятся в браузере посетителя (localStorage), сервера нет. Для настоящего сайта запись подключается к серверу из проекта booking-app.

## Запуск на своём компьютере (Windows)

Нужен Node.js 22+ (https://nodejs.org). В PowerShell:

```powershell
git clone https://github.com/ilatarasov818-hub/barber-demo.git
cd barber-demo
npm install
npm run dev
```

Откройте http://localhost:5173

Дальше, после обновлений: `git pull`, `npm install`, `npm run dev`.

## Как поменять данные

Все данные — в одном файле: **`src/site.config.ts`**.

- Имя мастера, барбершоп, адрес, телефон, ссылки на Telegram/WhatsApp, часы работы.
- Тексты: первый экран, «О мастере», отзывы, подписи работ.
- Услуги, цены, длительность, рабочие часы для записи — блок `business`.
- Пароль кабинета — `adminPassword`.
- Фото: положите файлы в `public/photos/` и впишите путь в поле `photo` (например `photo: 'photos/work-1.webp'`) у `hero`, `barber` или нужной работы в `works`. Пока поле пустое, показывается зелёно-чёрная заглушка.
- Карта: `shop.mapEmbed` — ссылка виджета Яндекс Карт с координатами (`ll` и `pt` — долгота, широта).

## Команды

- `npm run dev` — разработка.
- `npm run check` — линтер + тесты + сборка.
- Публикация: каждый push в `main` собирает сайт и выкладывает его на GitHub Pages (`.github/workflows/pages.yml`).

## Устройство

React + TypeScript + Vite + Tailwind v4. Слои `src/lib` (чистая логика слотов и проверок, общая с booking-app) / `data` (API на localStorage) / `ui` / `platform/web` / `features` (landing, booking, admin) / `app`.
