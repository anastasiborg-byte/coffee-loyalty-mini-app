import { NextRequest, NextResponse } from 'next/server'

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN
const APP_URL = process.env.NEXT_PUBLIC_APP_URL

interface TelegramUpdate {
  update_id: number
  message?: {
    message_id: number
    from: {
      id: number
      first_name: string
      last_name?: string
      username?: string
    }
    chat: {
      id: number
      type: string
    }
    text?: string
    web_app_data?: {
      data: string
    }
  }
}

interface InlineKeyboardButton {
  text: string
  web_app?: {
    url: string
  }
}

interface ReplyMarkup {
  inline_keyboard: InlineKeyboardButton[][]
}

async function sendMessage(
  chatId: number,
  text: string,
  replyMarkup?: ReplyMarkup
) {
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      reply_markup: replyMarkup,
      parse_mode: 'HTML',
    }),
  })

  return response.json()
}

async function setChatMenuButton() {
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setChatMenuButton`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      menu_button: {
        type: 'web_app',
        text: '🎁 Карта лояльности',
        web_app: {
          url: `${APP_URL}/app`,
        },
      },
    }),
  })

  return response.json()
}

export async function POST(request: NextRequest) {
  try {
    if (!TELEGRAM_BOT_TOKEN) {
      return NextResponse.json(
        { error: 'TELEGRAM_BOT_TOKEN not configured' },
        { status: 500 }
      )
    }

    if (!APP_URL) {
      return NextResponse.json(
        { error: 'NEXT_PUBLIC_APP_URL not configured' },
        { status: 500 }
      )
    }

    const body: TelegramUpdate = await request.json()

    if (body.message) {
      const { message } = body
      const chatId = message.chat.id
      const text = message.text

      if (text === '/start') {
        const welcomeMessage = `
<b>☕ Добро пожаловать в Coffee Loyalty!</b>

Привет, ${message.from.first_name}! 👋

Мы рады видеть вас в нашей программе лояльности!

🎁 <b>Ваши привилегии:</b>
• Начальный бонус: 1250 баллов
• Бонус-рулетка каждый день
• Персональные рекомендации от ИИ-бариста
• Простая система начисления бонусов

Нажмите кнопку ниже, чтобы открыть вашу карту лояльности и начать накапливать бонусы!
        `

        const replyMarkup: ReplyMarkup = {
          inline_keyboard: [
            [
              {
                text: '🎁 Открыть карту лояльности',
                web_app: {
                  url: `${APP_URL}/app`,
                },
              },
            ],
          ],
        }

        await sendMessage(chatId, welcomeMessage, replyMarkup)

        // Set menu button for the bot (global setting)
        await setChatMenuButton()
      }
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({ status: 'Webhook is running' })
}
