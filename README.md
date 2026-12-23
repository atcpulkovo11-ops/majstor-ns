# FixNS — сайт-визитка с формой заявки в Telegram и ИИ-помощником

Статический одностраничный сайт для GitHub Pages (`https://github.com/atcpulkovo11-ops/majstor-ns`) + бэкенд на Cloudflare Worker (отправка заявок с фото в Telegram-бот и ИИ-помощник описания задачи).

## Структура проекта

- `index.html` — основная страница (SR по умолчанию / RU / EN, без номеров телефонов и кнопок звонка)
- `styles.css` — тёмно-синий (`#0b192c`) + жёлтый (`#facc15`) mobile-first дизайн
- `config.js` — единый файл настроек (бренд, `workerUrl`, `contactEmail`, список услуг, галерея)
- `i18n.js` — словарь текстов на SR (латиница), RU и EN
- `app.js` — переключатель языков, форма, клиентское сжатие фото (до 5 шт., только изображения), ИИ-помощник
- `assets/gallery/` — папка для ваших реальных фото работ и инструмента
- `worker/` — Cloudflare Worker (`src/index.js`, `wrangler.toml`)

---

## 1. Настройка сайта (`config.js`)

Откройте `config.js` и заполните два поля, когда они будут готовы:

1. `workerUrl` — адрес вашего Cloudflare Worker (например, `"https://fixns-api.your-name.workers.dev"`). Пока поле пустое, форма и ИИ-помощник работают в локальном демо-режиме.
2. `contactEmail` — отдельная рабочая почта для подвала (например, `"info@fixns.rs"`).

---

## 2. Публикация на GitHub Pages

Загрузите в корень репозитория `atcpulkovo11-ops/majstor-ns` файлы:
`index.html`, `styles.css`, `config.js`, `i18n.js`, `app.js`, `.nojekyll` (и папку `assets/gallery/`, когда добавите фото).

Папку `worker/` можно хранить в том же репозитории (GitHub Pages её не ломает) или деплоить отдельно.

---

## 3. Деплой Cloudflare Worker (без утечки токенов)

### Вариант А — через браузер (Cloudflare Dashboard, без CLI)

1. Зайдите на [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Create Worker** (имя, например, `fixns-api`).
2. Откройте **Edit code** и вставьте содержимое файла `worker/src/index.js`, нажмите **Deploy**.
3. Откройте **Settings → Variables and Secrets** и добавьте секреты (тип **Secret**):
   - `TELEGRAM_BOT_TOKEN` — токен от `@BotFather`
   - `TELEGRAM_CHAT_ID` — ваш числовой chat ID (можно узнать через `@userinfobot` или после `/start` боту)
   - `GEMINI_API_KEY` *(опционально)* — бесплатный ключ из [aistudio.google.com](https://aistudio.google.com) для модели `gemini-2.5-flash` (отлично понимает сербский, русский и английский).
4. Если не хотите заводить `GEMINI_API_KEY`, подключите бесплатный **Workers AI**: в **Settings → Bindings → Add → Workers AI** создайте биндинг с именем `AI`. Воркер подхватит его автоматически.
5. *(Опционально)* В **Variables** добавьте переменную `ALLOWED_ORIGINS` со значением `https://atcpulkovo11-ops.github.io` (и вашим кастомным доменом через запятую, если подключите его позже).
6. Проверьте работу, открыв в браузере `https://<ваш-воркер>.workers.dev/api/health` — должно вернуть `{"ok":true,...}`.
7. Скопируйте URL воркера в `workerUrl` в файле `config.js`.

### Вариант Б — через Wrangler CLI

```bash
cd worker
npm install
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
# Опционально (иначе используется бесплатный Workers AI из wrangler.toml):
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

---

## 4. Как добавлять фото в галерею и новые услуги

### Фото работ
1. Положите сжатые фото (JPG/WEBP) в `assets/gallery/`, например `assets/gallery/tv-mount.jpg`.
2. В `config.js` замените `src: null` на `src: "assets/gallery/tv-mount.jpg"`.

### Новые категории услуг / партнёры
1. Добавьте новый объект `{ id: "painting", icon: "tools" }` в массив `services` в `config.js`.
2. Добавьте переводы `services.painting: { title, desc }` в `i18n.js` для `sr`, `ru` и `en`.
   Карточка на странице и пункт в выпадающем списке формы появятся автоматически.
