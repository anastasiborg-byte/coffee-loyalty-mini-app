import { NextRequest, NextResponse } from 'next/server'

type OpenWeatherResponse = {
  weather?: {
    main?: string
    description?: string
  }[]
  main?: {
    temp?: number
    feels_like?: number
  }
  wind?: {
    speed?: number
  }
}

type WeatherCondition = {
  label: string
  icon: string
  main: string
  description: string
}

type Recommendation = {
  drink: string
  reason: string
  message: string
  productId?: string
}

type OwnerWeatherInsight = {
  title: string
  summary: string
  demandFocus: string[]
  action: string
  badge: string
}

const normalizeWeather = (weatherMain: string, weatherDescription: string, windSpeed: number): WeatherCondition => {
  const main = weatherMain.toLowerCase()
  const description = weatherDescription.toLowerCase()

  if (windSpeed >= 7 && (main.includes('squall') || !main.includes('rain') && !main.includes('snow'))) {
    return { label: 'Ветрено', icon: '💨', main: weatherMain, description: weatherDescription }
  }
  if (main.includes('clear')) {
    return { label: 'Солнечно', icon: '☀️', main: weatherMain, description: weatherDescription }
  }
  if (main.includes('cloud')) {
    return { label: 'Облачно', icon: '☁️', main: weatherMain, description: weatherDescription }
  }
  if (main.includes('rain') || main.includes('drizzle')) {
    return { label: 'Дождь', icon: '🌧️', main: weatherMain, description: weatherDescription }
  }
  if (main.includes('thunderstorm')) {
    return { label: 'Гроза', icon: '⛈️', main: weatherMain, description: weatherDescription }
  }
  if (main.includes('snow')) {
    return { label: 'Снег', icon: '❄️', main: weatherMain, description: weatherDescription }
  }
  if (main.includes('mist') || main.includes('fog') || main.includes('haze') || main.includes('dust')) {
    return { label: 'Туман', icon: '🌫️', main: weatherMain, description: weatherDescription }
  }
  if (description.includes('град')) {
    return { label: 'Град', icon: '🌨️', main: weatherMain, description: weatherDescription }
  }

  return { label: weatherDescription || 'Погода недоступна', icon: '☕', main: weatherMain, description: weatherDescription }
}

const getRecommendation = (temp: number, condition: WeatherCondition, windSpeed: number): Recommendation => {
  const main = condition.main.toLowerCase()
  const isClear = main.includes('clear')
  const isCloudy = main.includes('cloud')
  const isRain = main.includes('rain') || main.includes('drizzle')
  const isSnow = main.includes('snow')

  if (temp >= 24 && isClear) {
    return {
      drink: 'Айс-латте',
      reason: 'Тепло и солнечно',
      message: 'Сегодня тепло и солнечно — айс-латте идеально освежит день.',
      productId: 'ice-latte',
    }
  }

  if (temp >= 24 && !isRain) {
    return {
      drink: 'Лимонад цитрус-мята',
      reason: 'Жарко',
      message: 'На улице жарко — лимонад цитрус-мята поможет освежиться.',
      productId: 'citrus-mint-lemonade',
    }
  }

  if (isRain) {
    return {
      drink: 'Какао с маршмеллоу',
      reason: 'Дождливо',
      message: 'Сегодня дождливо — какао с маршмеллоу поможет согреться.',
      productId: 'marshmallow-cocoa',
    }
  }

  if (isSnow) {
    return {
      drink: 'Капучино',
      reason: 'Снег',
      message: 'Сегодня снег — горячий капучино будет уютным выбором.',
      productId: 'cappuccino',
    }
  }

  if (temp <= 10) {
    return {
      drink: 'Раф с лавандой',
      reason: 'Прохладно',
      message: 'На улице прохладно — раф с лавандой будет мягким и согревающим вариантом.',
      productId: 'lavender-raf',
    }
  }

  if (windSpeed >= 7) {
    return {
      drink: 'Капучино',
      reason: 'Ветрено',
      message: 'Сегодня ветрено — горячий капучино поможет согреться.',
      productId: 'cappuccino',
    }
  }

  if (isCloudy && temp >= 12 && temp <= 23) {
    return {
      drink: 'Матча Латте',
      reason: 'Облачно',
      message: 'Сегодня спокойно и облачно — матча латте подойдет для мягкого кофейного перерыва.',
      productId: 'matcha-latte',
    }
  }

  return {
    drink: 'Капучино',
    reason: 'Универсальная рекомендация',
    message: 'AI Barista рекомендует капучино — классика, которая подходит к любому дню.',
    productId: 'cappuccino',
  }
}

const getOwnerWeatherInsight = (temp: number, condition: WeatherCondition, windSpeed: number): OwnerWeatherInsight => {
  const main = condition.main.toLowerCase()

  if (temp >= 24 && main.includes('clear')) {
    return {
      title: 'Рост спроса на холодные напитки',
      summary: 'Сегодня тепло и солнечно, гости чаще выбирают освежающие напитки.',
      demandFocus: ['Айс-латте', 'Лимонад', 'Матча Латте'],
      action: 'Подготовьте больше льда и выведите холодные напитки в рекомендации.',
      badge: 'Холодные напитки',
    }
  }

  if (main.includes('rain') || main.includes('drizzle')) {
    return {
      title: 'Спрос на горячие напитки',
      summary: 'Дождливая погода повышает интерес к согревающим напиткам.',
      demandFocus: ['Какао', 'Капучино', 'Раф'],
      action: 'Запустите акцию на горячий напиток + десерт.',
      badge: 'Горячие напитки',
    }
  }

  if (main.includes('snow') || temp <= 10) {
    return {
      title: 'Согревающие комбо',
      summary: 'Сегодня холодно. Гости чаще выбирают согревающие напитки.',
      demandFocus: ['Капучино', 'Раф', 'Круассан'],
      action: 'Рекомендуем акцию на капучино + десерт.',
      badge: 'Комбо',
    }
  }

  if (windSpeed >= 7) {
    return {
      title: 'Акцент на заказы навынос',
      summary: 'Сегодня ветрено. Гости ценят быстрые горячие напитки с собой.',
      demandFocus: ['Капучино', 'Раф', 'Какао'],
      action: 'Сделайте акцент на горячих напитках и быстрых заказах навынос.',
      badge: 'Навынос',
    }
  }

  if (main.includes('cloud')) {
    return {
      title: 'Мягкие напитки и комбо',
      summary: 'Сегодня пасмурно. Подойдут спокойные напитки и десерты.',
      demandFocus: ['Матча Латте', 'Раф', 'Круассан'],
      action: 'Поднимите в меню матча латте, раф и круассаны.',
      badge: 'Мягкий спрос',
    }
  }

  return {
    title: 'Стабильный спрос',
    summary: 'Погода нейтральная, спрос распределится равномерно.',
    demandFocus: ['Капучино', 'Раф', 'Десерты'],
    action: 'Оставьте универсальные рекомендации и следите за пиковыми часами.',
    badge: 'Баланс',
  }
}

const fallbackPayload = {
  temp: null,
  feelsLike: null,
  windSpeed: null,
  condition: {
    label: 'Погода недоступна',
    icon: '☕',
    main: '',
    description: 'Погода недоступна',
  },
  recommendation: {
    drink: 'Капучино',
    reason: 'Fallback',
    message: 'AI Barista рекомендует капучино — классика, которая подходит к любому дню.',
    productId: 'cappuccino',
  },
  ownerInsight: {
    title: 'Погода временно недоступна',
    summary: 'Нет свежих погодных данных, используйте универсальные кофейные рекомендации.',
    demandFocus: ['Капучино', 'Раф', 'Десерты'],
    action: 'Продвигайте базовые позиции до восстановления погодных данных.',
    badge: 'Fallback',
  },
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.OPENWEATHER_API_KEY

  if (!apiKey) {
    return NextResponse.json(fallbackPayload)
  }

  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat')
  const lon = searchParams.get('lon')
  const hasCoordinates = lat && lon
  const weatherUrl = hasCoordinates
    ? `https://api.openweathermap.org/data/2.5/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&units=metric&lang=ru&appid=${apiKey}`
    : `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent('Москва')}&units=metric&lang=ru&appid=${apiKey}`

  try {
    const response = await fetch(weatherUrl, { next: { revalidate: 600 } })

    if (!response.ok) {
      return NextResponse.json(fallbackPayload)
    }

    const data = (await response.json()) as OpenWeatherResponse
    const temp = Math.round(data.main?.temp ?? 0)
    const feelsLike = Math.round(data.main?.feels_like ?? temp)
    const weatherMain = data.weather?.[0]?.main ?? ''
    const weatherDescription = data.weather?.[0]?.description ?? 'погода неизвестна'
    const windSpeed = Math.round(data.wind?.speed ?? 0)
    const condition = normalizeWeather(weatherMain, weatherDescription, windSpeed)

    return NextResponse.json({
      temp,
      feelsLike,
      windSpeed,
      condition,
      recommendation: getRecommendation(temp, condition, windSpeed),
      ownerInsight: getOwnerWeatherInsight(temp, condition, windSpeed),
    })
  } catch {
    return NextResponse.json(fallbackPayload)
  }
}
