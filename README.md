# Coffee Loyalty Telegram Mini App

Telegram Mini App с системой лояльности для кофейни на Next.js 14 (App Router).

## 🚀 Технологии

- **Next.js 14** (App Router)
- **TypeScript**
- **TailwindCSS**
- **Telegram WebApp SDK**
- **node-telegram-bot-api**
- **QR Code Generator**

## ✨ Функционал Mini App

- 👤 Приветствие пользователя с именем из Telegram
- 💰 Бонусная система (начальный баланс 1250 бонусов)
- 🎴 Карта лояльности с отображением баланса
- 🛒 Кнопка "Я сделал заказ" → показывает QR-код для баристы
- 🎰 Бонус-рулетка (геймификация): +10-50 бонусов с анимацией
- 🤖 ИИ-Бариста: совет в зависимости от времени суток (утро/день/вечер)

## 📱 Функционал Telegram Бота

- Команда `/start` с приветствием
- Кнопка "Открыть карту лояльности" (web_app)
- Настроенная кнопка меню бота (Menu Button)

## 📁 Структура проекта

```
├── app/
│   ├── api/
│   │   └── webhook/
│   │       └── route.ts          # Webhook обработчик
│   ├── app/
│   │   └── page.tsx              # Главная страница Mini App
│   ├── layout.tsx                # Layout с Telegram SDK
│   └── globals.css               # Глобальные стили
├── telegram.d.ts                 # Типы для Telegram
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
└── postcss.config.js
```

## 🛠️ Установка и настройка

### 1. Создание Telegram бота через BotFather

1. Откройте Telegram и найдите [@BotFather](https://t.me/BotFather)
2. Отправьте команду `/newbot`
3. Следуйте инструкциям:
   - Введите имя бота (например: "Coffee Loyalty Bot")
   - Введите username бота (должен оканчиваться на `bot`, например: `coffee_loyalty_bot`)
4. Сохраните полученный **BOT TOKEN** (выглядит как `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`)
5. Сохраните username бота (например: `coffee_loyalty_bot`)

### 2. Локальная установка

```bash
# Установка зависимостей
npm install

# Создание файла .env на основе .env.example
cp .env.example .env
```

### 3. Настройка переменных окружения

Откройте файл `.env` и добавьте:

```env
TELEGRAM_BOT_TOKEN=ваш_бот_токен_от_BotFather
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Локальный запуск

```bash
npm run dev
```

Приложение будет доступно по адресу: http://localhost:3000

## 🚀 Деплой на Vercel

### 1. Подготовка к деплою

1. Создайте репозиторий на GitHub и загрузите код
2. Откройте [vercel.com](https://vercel.com) и войдите через GitHub
3. Нажмите "Add New Project" и выберите ваш репозиторий
4. Vercel автоматически определит Next.js проект

### 2. Настройка переменных окружения в Vercel

В настройках проекта Vercel (Settings → Environment Variables):

Добавьте следующие переменные:

- **TELEGRAM_BOT_TOKEN**: ваш токен от BotFather
- **NEXT_PUBLIC_APP_URL**: URL вашего приложения на Vercel (например: `https://coffee-loyalty.vercel.app`)

### 3. Деплой

Нажмите "Deploy" и дождитесь завершения. После деплоя Vercel предоставит URL вашего приложения.

## ⚙️ Настройка Webhook

После деплоя на Vercel необходимо настроить webhook для Telegram бота.

### Способ 1: Через API (рекомендуется)

Замените `YOUR_BOT_TOKEN` на ваш токен и `YOUR_VERCEL_URL` на URL вашего приложения:

```bash
curl -F "url=https://YOUR_VERCEL_URL/api/webhook" \
     https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook
```

Пример:
```bash
curl -F "url=https://coffee-loyalty.vercel.app/api/webhook" \
     https://api.telegram.org/bot123456789:ABCdefGHIjklMNOpqrsTUVwxyz/setWebhook
```

### Способ 2: Через браузер

Откройте в браузере:
```
https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook?url=https://YOUR_VERCEL_URL/api/webhook
```

### Проверка webhook

```
https://api.telegram.org/botYOUR_BOT_TOKEN/getWebhookInfo
```

## 🎨 Настройка Web App URL и Menu Button в BotFather

### 1. Настройка Web App URL

1. Откройте [@BotFather](https://t.me/BotFather)
2. Отправьте `/mybots`
3. Выберите вашего бота
4. Выберите "Bot Settings" → "Menu Button"
5. Выберите "Configure Menu Button"
6. Выберите тип "Web App"
7. Введите текст кнопки: `🎁 Карта лояльности`
8. Введите URL Web App: `https://YOUR_VERCEL_URL/app`
9. Подтвердите настройку

### 2. Альтернативный способ (через команды BotFather)

```
/mybots
→ выберите вашего бота
→ Bot Settings
→ Menu Button
→ Configure Menu Button
→ Web App
→ Текст: 🎁 Карта лояльности
→ URL: https://YOUR_VERCEL_URL/app
```

## 🧪 Тестирование

### Тестирование Mini App

1. Откройте вашего бота в Telegram
2. Нажмите кнопку меню (🎁 Карта лояльности)
3. Mini App откроется внутри Telegram
4. Проверьте все функции:
   - Отображение имени пользователя
   - Баланс бонусов (1250)
   - Кнопка "Я сделал заказ" и QR-код
   - Бонус-рулетка
   - ИИ-Бариста

### Тестирование бота

1. Отправьте боту команду `/start`
2. Проверьте приветственное сообщение
3. Проверьте кнопку "Открыть карту лояльности"
4. Проверьте кнопку меню

## 🔧 Дополнительные настройки

### Изменение начального баланса

В файле `app/app/page.tsx` измените:
```typescript
const [bonusBalance, setBonusBalance] = useState(1250) // Измените 1250 на нужное значение
```

### Изменение диапазона бонусов в рулетке

В файле `app/app/page.tsx` измените:
```typescript
const randomBonus = Math.floor(Math.random() * 41) + 10 // 10-50
// Например, для 20-100:
const randomBonus = Math.floor(Math.random() * 81) + 20 // 20-100
```

### Настройка советов ИИ-Бариста

В файле `app/app/page.tsx` в функции `getBaristaAdvice()` вы можете добавить или изменить напитки для разного времени суток.

## 📝 Структура кода

### `app/app/page.tsx`
Главная страница Mini App с:
- Получением данных пользователя из Telegram
- Отображением карты лояльности
- Генерацией QR-кода
- Бонус-рулеткой с анимацией
- ИИ-Баристой с рекомендациями

### `app/api/webhook/route.ts`
Webhook обработчик для Telegram бота:
- Обработка команды `/start`
- Отправка приветственного сообщения
- Настройка кнопки меню

### `app/layout.tsx`
Root layout с:
- Подключением Telegram WebApp SDK
- Глобальными стилями

## 🐛 Устранение проблем

### Webhook не работает

1. Проверьте, что webhook настроен правильно:
   ```
   https://api.telegram.org/botYOUR_BOT_TOKEN/getWebhookInfo
   ```
2. Убедитесь, что URL правильный и доступен
3. Проверьте логи в Vercel

### Mini App не открывается

1. Проверьте, что NEXT_PUBLIC_APP_URL указан правильно
2. Убедитесь, что страница `/app` существует
3. Проверьте консоль браузера на ошибки

### Стили не применяются

1. Убедитесь, что TailwindCSS настроен правильно
2. Проверьте, что `globals.css` подключен в layout.tsx
3. Проверьте конфигурацию `tailwind.config.ts`

## 📄 Лицензия

MIT

## 🤝 Поддержка

Если у вас возникли вопросы или проблемы, создайте issue в репозитории.
