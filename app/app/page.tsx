'use client'

import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'

type TelegramUser = {
  id: number
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
  photo_url?: string
}

type Screen = 'home' | 'menu' | 'cart' | 'profile' | 'barista' | 'owner' | 'roulette' | 'challenge' | 'ownerDashboard' | 'ownerSettings'
type UserRole = 'guest' | 'barista' | 'owner'
type ProfileView = 'main' | 'history' | 'favorites' | 'gifts'
type OwnerView = 'dashboard' | 'settings'
type OwnerSettingsView = 'main' | 'cafe' | 'staff' | 'promotions' | 'notifications' | 'other'
type BaristaView = 'active' | 'issued'

type MenuCategory = 'coffee' | 'desserts' | 'nonCoffee'

type MenuItem = {
  id: string
  category: MenuCategory
  name: string
  description: string
  price: number
  bonusPrice?: number
  image: string
}

type CartItem = MenuItem & {
  quantity: number
}

type OrderHistoryItem = {
  id: string
  items: string
  total: number
  bonuses: number
  createdAt: string
  status: string
}

type BaristaOrder = {
  id: string
  items: {
    id: string
    title: string
    quantity: number
    price: number
  }[]
  total: number
  status: 'active' | 'issued'
  createdAt: string
  issuedAt?: string
}

type WeatherAdvice = {
  temp: number | null
  feelsLike: number | null
  windSpeed: number | null
  condition: {
    label: string
    icon: string
    main: string
    description: string
  }
  recommendation: {
    drink: string
    reason: string
    message: string
    productId?: string
  }
  ownerInsight: {
    title: string
    summary: string
    demandFocus: string[]
    action: string
    badge: string
  }
}

type RoulettePrize = {
  id: string
  label: string
  type: 'bonus' | 'discount' | 'gift'
  value?: number
  color: string
}

const menuItems: MenuItem[] = [
  { id: 'lavender-raf', category: 'coffee', name: 'Раф с лавандой', description: 'Авторский сладкий кофе с нежной пенкой и лавандой', price: 350, bonusPrice: 300, image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=320&q=80' },
  { id: 'cappuccino', category: 'coffee', name: 'Капучино', description: 'Классика на основе эспрессо и взбитого молока', price: 250, bonusPrice: 200, image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=320&q=80' },
  { id: 'ice-latte', category: 'coffee', name: 'Айс-латте', description: 'Освежающий латте со льдом и мягким молочным вкусом', price: 300, bonusPrice: 250, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=320&q=80' },
  { id: 'cheese-dessert', category: 'desserts', name: 'Сырный десерт', description: 'Нежный сливочный десерт к кофе', price: 180, bonusPrice: 150, image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=320&q=80' },
  { id: 'almond-croissant', category: 'desserts', name: 'Круассан миндальный', description: 'Хрустящий круассан с миндальной начинкой', price: 220, bonusPrice: 180, image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=320&q=80' },
  { id: 'chocolate-brownie', category: 'desserts', name: 'Брауни шоколадный', description: 'Плотный шоколадный брауни с насыщенным вкусом', price: 200, bonusPrice: 170, image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=320&q=80' },
  { id: 'matcha-latte', category: 'nonCoffee', name: 'Матча Латте', description: 'Японская матча с молоком и мягкой пенкой', price: 300, bonusPrice: 250, image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=320&q=80' },
  { id: 'citrus-mint-lemonade', category: 'nonCoffee', name: 'Лимонад цитрус-мята', description: 'Освежающий лимонад с цитрусом и мятой', price: 230, bonusPrice: 190, image: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=320&q=80' },
  { id: 'marshmallow-cocoa', category: 'nonCoffee', name: 'Какао с маршмеллоу', description: 'Горячий какао с воздушным маршмеллоу', price: 260, bonusPrice: 220, image: 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=320&q=80' },
]

const menuCategories: { id: MenuCategory; label: string; icon: string }[] = [
  { id: 'coffee', label: 'Кофе', icon: '☕' },
  { id: 'desserts', label: 'Десерты', icon: '🧁' },
  { id: 'nonCoffee', label: 'Не кофе', icon: '🥤' },
]

const roulettePrizes: RoulettePrize[] = [
  { id: 'bonus-10', label: '+10 Б', type: 'bonus', value: 10, color: '#69C778' },
  { id: 'bonus-20', label: '+20 Б', type: 'bonus', value: 20, color: '#4285F4' },
  { id: 'bonus-30', label: '+30 Б', type: 'bonus', value: 30, color: '#EA4335' },
  { id: 'bonus-50', label: '+50 Б', type: 'bonus', value: 50, color: '#FBBC04' },
  { id: 'free-syrup', label: 'Сироп', type: 'gift', color: '#42A5F5' },
  { id: 'discount-10', label: 'Скидка 10%', type: 'discount', color: '#9C27B0' },
  { id: 'double-bonuses', label: '2x бонусы', type: 'gift', color: '#FF7043' },
  { id: 'dessert-15', label: 'Десерт -15%', type: 'discount', color: '#EC407A' },
]

const getTodayDateKey = () => {
  const now = new Date()
  const month = `${now.getMonth() + 1}`.padStart(2, '0')
  const day = `${now.getDate()}`.padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

const getRouletteSectorPath = (index: number) => {
  const center = 150
  const radius = 145
  const sectorAngle = 45
  const startAngle = index * sectorAngle - 90
  const endAngle = startAngle + sectorAngle
  const startRadians = (startAngle * Math.PI) / 180
  const endRadians = (endAngle * Math.PI) / 180
  const startX = center + radius * Math.cos(startRadians)
  const startY = center + radius * Math.sin(startRadians)
  const endX = center + radius * Math.cos(endRadians)
  const endY = center + radius * Math.sin(endRadians)

  return `M ${center} ${center} L ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY} Z`
}

const getRouletteLabelLines = (label: string) => {
  if (label === 'Скидка 10%') {
    return ['Скидка', '10%']
  }
  if (label === '2x бонусы') {
    return ['2x', 'бонусы']
  }
  if (label === 'Десерт -15%') {
    return ['Десерт', '-15%']
  }
  return [label]
}

function Header({
  role,
  onRoleChange,
}: {
  role: UserRole
  onRoleChange: (role: UserRole) => void
}) {
  return (
    <header className="flex h-16 items-center justify-between bg-white px-5">
      <div className="flex items-center gap-1 text-[22px] font-black leading-none text-black">
        <span className="text-[20px]">🧋</span>
        <span>AI Barista</span>
      </div>
      <select
        value={role}
        onChange={(event) => onRoleChange(event.target.value as UserRole)}
        className="rounded border border-black bg-white px-3 py-1 text-[17px] leading-none text-black"
      >
        <option value="guest">Гость</option>
        <option value="barista">Бариста</option>
        <option value="owner">Владелец</option>
      </select>
    </header>
  )
}

function NavIcon({ id }: { id: Extract<Screen, 'home' | 'menu' | 'cart' | 'profile'> }) {
  const commonProps = {
    width: 28,
    height: 28,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }

  if (id === 'home') {
    return (
      <svg {...commonProps}>
        <path d="M3 11.5 12 4l9 7.5" />
        <path d="M5 10.5V20h14v-9.5" />
        <path d="M9 20v-6h6v6" />
      </svg>
    )
  }

  if (id === 'menu') {
    return (
      <svg {...commonProps}>
        <path d="M5 8h10v6a5 5 0 0 1-10 0V8Z" />
        <path d="M15 10h2a3 3 0 0 1 0 6h-2" />
        <path d="M4 20h14" />
        <path d="M8 4v1" />
        <path d="M12 4v1" />
      </svg>
    )
  }

  if (id === 'cart') {
    return (
      <svg {...commonProps}>
        <path d="M6 9h12l-1 11H7L6 9Z" />
        <path d="M9 9a3 3 0 0 1 6 0" />
        <path d="M8 13h8" />
      </svg>
    )
  }

  return (
    <svg {...commonProps}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  )
}

function BottomNavigation({
  active,
  onNavigate,
}: {
  active: Screen
  onNavigate: (screen: Extract<Screen, 'home' | 'menu' | 'cart' | 'profile'>) => void
}) {
  const items: { id: Extract<Screen, 'home' | 'menu' | 'cart' | 'profile'>; label: string }[] = [
    { id: 'home', label: 'Главная' },
    { id: 'menu', label: 'Меню' },
    { id: 'cart', label: 'Корзина' },
    { id: 'profile', label: 'Профиль' },
  ]

  return (
    <nav className="fixed bottom-0 left-1/2 z-30 grid h-[74px] w-full max-w-[444px] -translate-x-1/2 grid-cols-4 border-t border-[#eeeeee] bg-white px-4 pt-2">
      {items.map((item) => {
        const isActive = active === item.id
        return (
          <button
            type="button"
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center gap-1 text-[14px] font-bold transition active:scale-95 ${isActive ? 'text-[#ffa800]' : 'text-[#777777]'
              }`}
          >
            <NavIcon id={item.id} />
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

function BonusCard({ balance }: { balance: number }) {
  return (
    <section className="mx-10 mt-8 flex items-center justify-between rounded-[18px] bg-[#f8f3ee] px-4 py-5 shadow-[0_5px_4px_rgba(0,0,0,0.28)]">
      <div className="flex items-center gap-4">
        <span className="text-[58px] leading-none text-[#ffb000]">☆</span>
        <div>
          <p className="text-[28px] font-normal leading-7 text-[#555555]">Ваши бонусы</p>
          <p className="text-[30px] font-normal leading-8 text-[#555555]">{balance} ₽</p>
        </div>
      </div>
      <div className="text-right">
        <p className="mb-2 text-[19px] text-[#444444]">Уровень</p>
        <span className="bg-[#fff0de] px-2 py-1 text-[18px] font-bold text-[#ff8a42]">Любитель</span>
      </div>
    </section>
  )
}

function BaristaAdvice({
  advice,
  isLoading,
  onAddToCart,
}: {
  advice: WeatherAdvice | null
  isLoading: boolean
  onAddToCart: () => void
}) {
  const fallbackMessage = 'AI Barista рекомендует капучино — универсальный выбор на сегодня.'
  const temperature = advice?.temp !== null && advice?.temp !== undefined ? `${advice.temp > 0 ? '+' : ''}${advice.temp}°` : '—'
  const feelsLike = advice?.feelsLike !== null && advice?.feelsLike !== undefined ? `${advice.feelsLike > 0 ? '+' : ''}${advice.feelsLike}°` : '—'

  return (
    <section className="mx-9 mt-7 overflow-hidden rounded-[22px] bg-[#9f704b] p-5 text-white shadow-[0_5px_4px_rgba(0,0,0,0.28)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[18px] font-black uppercase text-white/75">Погода сейчас</p>
          <div className="mt-2 flex items-end gap-3">
            <span className="text-[56px] font-black leading-none">{isLoading ? '...' : temperature}</span>
            <span className="pb-1 text-[42px] leading-none">{advice?.condition.icon || '☕'}</span>
          </div>
          <p className="mt-2 text-[22px] font-black">{isLoading ? 'Определяем погоду...' : advice?.condition.label || 'Погода временно недоступна'}</p>
        </div>
        <div className="rounded-[16px] bg-white/20 px-3 py-2 text-right text-[14px] font-bold leading-5">
          <p>Ветер: {advice?.windSpeed !== null && advice?.windSpeed !== undefined ? `${advice.windSpeed} м/с` : '—'}</p>
          <p>Ощущается: {feelsLike}</p>
        </div>
      </div>

      <div className="mt-5 rounded-[18px] bg-white/18 p-4">
        <span className="inline-flex rounded-full bg-white/35 px-3 py-1 text-[14px] font-black">☆ AI Barista рекомендует</span>
        <h2 className="mt-3 text-[25px] font-black leading-[1.15]">
          {isLoading ? 'Подбираем напиток' : advice ? advice.recommendation.drink : 'Капучино'}
        </h2>
        <p className="mt-2 text-[18px] font-bold leading-6">
          {isLoading ? 'Смотрим температуру, ветер и осадки рядом с вами...' : advice?.recommendation.message || fallbackMessage}
        </p>
      </div>
      <button
        type="button"
        onClick={onAddToCart}
        disabled={isLoading}
        className="mt-4 w-full rounded-[14px] bg-[#ff914d] px-3 py-3 text-[23px] font-bold text-white shadow-sm transition active:scale-95 disabled:opacity-60"
      >
        Добавить в корзину
      </button>
    </section>
  )
}

function OwnerWeatherInsightCard({ advice, isLoading }: { advice: WeatherAdvice | null; isLoading: boolean }) {
  const temp = advice?.temp !== null && advice?.temp !== undefined ? `${advice.temp > 0 ? '+' : ''}${advice.temp}°` : '—'

  return (
    <div className="mt-5 overflow-hidden rounded-[18px] bg-gradient-to-br from-[#536dff] to-[#8d57ff] p-5 text-white shadow-[0_6px_8px_rgba(0,0,0,0.22)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <span className="inline-flex rounded-full bg-white/30 px-3 py-1 text-[14px] font-black">AI-погода для продаж</span>
          <div className="mt-5 flex items-center gap-3">
            <span className="text-[48px] leading-none">{advice?.condition.icon || '☕'}</span>
            <div>
              <p className="text-[30px] font-black leading-none">{isLoading ? '...' : temp}</p>
              <p className="mt-1 text-[16px] font-black text-white/75">{isLoading ? 'Определяем погоду' : advice?.condition.label || 'Погода недоступна'}</p>
            </div>
          </div>
          <h3 className="mt-5 text-[24px] font-black leading-6">{advice?.ownerInsight.title || 'Погода временно недоступна'}</h3>
          <p className="mt-3 text-[16px] font-bold leading-5 text-white/90">{advice?.ownerInsight.summary || 'Нет свежих погодных данных, используйте универсальные рекомендации.'}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(advice?.ownerInsight.demandFocus || ['Капучино', 'Раф', 'Десерты']).map((item) => (
              <span key={item} className="rounded-full bg-white/25 px-3 py-1 text-[13px] font-black">{item}</span>
            ))}
          </div>
          <p className="mt-4 rounded-[14px] bg-white/18 p-3 text-[15px] font-black leading-5">
            {advice?.ownerInsight.action || 'Продвигайте базовые позиции до восстановления погодных данных.'}
          </p>
        </div>
        <span className="shrink-0 rounded-[12px] bg-white/25 px-3 py-2 text-[13px] font-black">
          {advice?.ownerInsight.badge || 'Fallback'}
        </span>
      </div>
    </div>
  )
}
function Roulette({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="min-h-[116px] rounded-[17px] bg-[#ff8844] p-3 text-left text-white shadow-[0_5px_4px_rgba(0,0,0,0.26)] transition active:scale-95"
    >
      <div className="text-[36px] leading-8">🎁</div>
      <p className="mt-3 text-[21px] font-black leading-6">Бонус-рулетка</p>
      <p className="text-[16px] font-bold leading-5">Крути и выигрывай!</p>
    </button>
  )
}

function MenuCard({
  item,
  onAdd,
  isFavorite,
  onToggleFavorite,
}: {
  item: MenuItem
  onAdd: (item: MenuItem) => void
  isFavorite: boolean
  onToggleFavorite: (item: MenuItem) => void
}) {
  return (
    <article className="relative flex min-h-[140px] items-center rounded-lg border border-[#d7d7d7] bg-white p-2 shadow-[0_3px_4px_rgba(0,0,0,0.22)]">
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onToggleFavorite(item)
        }}
        className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[26px] shadow-[0_2px_4px_rgba(0,0,0,0.18)] transition active:scale-90 ${isFavorite ? 'text-[#ffa800]' : 'text-[#b8b8b8]'}`}
        aria-label={isFavorite ? `Удалить ${item.name} из избранного` : `Добавить ${item.name} в избранное`}
      >
        {isFavorite ? '♥' : '♡'}
      </button>
      <img src={item.image} alt={item.name} className="h-[112px] w-[102px] rounded-lg object-cover" />
      <div className="min-w-0 flex-1 px-3">
        <h3 className="text-[25px] font-black leading-7 text-black">{item.name}</h3>
        <p className="mt-1 text-[16px] leading-[18px] text-[#8a8a8a]">{item.description}</p>
        <p className="mt-6 text-[17px] font-black leading-4 text-black">{item.price} ₽</p>
        <p className="text-[12px] font-bold leading-4 text-[#ffa800]">или {item.bonusPrice} Б</p>
      </div>
      <button
        type="button"
        onClick={() => onAdd(item)}
        className="mr-1 mt-auto flex h-9 w-9 items-center justify-center rounded-md bg-[#684244] text-[34px] leading-none text-white transition active:scale-90"
      >
        +
      </button>
    </article>
  )
}

function QRModal({ qrImage, qrCode, onClose }: { qrImage: string; qrCode: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-7">
      <div className="relative w-full max-w-[390px] rounded-[28px] bg-white px-4 pb-8 pt-14 text-center shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center text-[38px] font-normal leading-none text-black transition active:scale-95"
          aria-label="Закрыть QR-код"
        >
          ←
        </button>
        {qrImage ? (
          <img src={qrImage} alt="QR code" className="mx-auto h-[280px] w-[280px] rounded-xl object-contain" />
        ) : (
          <div className="mx-auto flex h-[280px] w-[280px] items-center justify-center rounded-xl bg-[#f2f2f2] text-[18px] font-bold text-[#777777]">
            QR загружается...
          </div>
        )}
        <h2 className="mt-4 text-[25px] font-black leading-none text-black">Ваш QR код</h2>
        <p className="mx-auto mt-2 max-w-[280px] text-[16px] font-bold leading-5 text-black">Воспользуйтесь им для оплаты бонусами!</p>
      </div>
    </div>
  )
}

export default function MiniAppPage() {
  const [user, setUser] = useState<TelegramUser | null>(null)
  const [activeScreen, setActiveScreen] = useState<Screen>('home')
  const [userRole, setUserRole] = useState<UserRole>('guest')
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('coffee')
  const [orderSent, setOrderSent] = useState(false)
  const [bonusBalance, setBonusBalance] = useState(0)
  const [weatherAdvice, setWeatherAdvice] = useState<WeatherAdvice | null>(null)
  const [weatherAdviceLoading, setWeatherAdviceLoading] = useState(true)
  const [qrCode, setQrCode] = useState('')
  const [qrImage, setQrImage] = useState('')
  const [showQR, setShowQR] = useState(false)
  const [isSpinning, setIsSpinning] = useState(false)
  const [selectedPrize, setSelectedPrize] = useState<RoulettePrize | null>(null)
  const [wheelRotation, setWheelRotation] = useState(0)
  const [lastRouletteSpinDate, setLastRouletteSpinDate] = useState('')
  const [showConfetti, setShowConfetti] = useState(false)
  const [dailyChallengeCompletedDate, setDailyChallengeCompletedDate] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  const [profileView, setProfileView] = useState<ProfileView>('main')
  const [orderHistory, setOrderHistory] = useState<OrderHistoryItem[]>([])
  const [favorites, setFavorites] = useState<MenuItem[]>([])
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false)
  const [showOwnerPasswordModal, setShowOwnerPasswordModal] = useState(false)
  const [ownerPassword, setOwnerPassword] = useState('')
  const [ownerAuthError, setOwnerAuthError] = useState('')
  const [ownerView, setOwnerView] = useState<OwnerView>('dashboard')
  const [ownerSettingsView, setOwnerSettingsView] = useState<OwnerSettingsView>('main')
  const [showBaristaPasswordModal, setShowBaristaPasswordModal] = useState(false)
  const [baristaPassword, setBaristaPassword] = useState('')
  const [baristaAuthError, setBaristaAuthError] = useState('')
  const [baristaView, setBaristaView] = useState<BaristaView>('active')
  const [baristaOrders, setBaristaOrders] = useState<BaristaOrder[]>([])

  const displayName = useMemo(() => user?.first_name || 'Гость', [user])
  const avatarLetter = useMemo(() => displayName.charAt(0).toUpperCase(), [displayName])
  const filteredMenuItems = useMemo(() => menuItems.filter((item) => item.category === activeCategory), [activeCategory])
  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart])
  const todayDateKey = getTodayDateKey()
  const rouletteAlreadySpunToday = lastRouletteSpinDate === todayDateKey
  const challengeHour = new Date().getHours()
  const dailyChallengeStatus = dailyChallengeCompletedDate === todayDateKey ? 'Выполнено сегодня' : challengeHour >= 11 ? 'Сегодня время вышло' : 'Доступно сегодня'
  const bonusLevel = useMemo(() => {
    if (bonusBalance >= 2000) {
      return { name: 'Легенда', min: 2000, next: null, progress: 100, hint: 'Максимальный уровень открыт' }
    }
    if (bonusBalance >= 1000) {
      return { name: 'Эксперт', min: 1000, next: 2000, progress: ((bonusBalance - 1000) / 1000) * 100, hint: 'Копите бонусы, чтобы открыть уровень “Легенда”' }
    }
    if (bonusBalance >= 500) {
      return { name: 'Кофеман', min: 500, next: 1000, progress: ((bonusBalance - 500) / 500) * 100, hint: 'Копите бонусы, чтобы открыть уровень “Эксперт”' }
    }
    if (bonusBalance >= 120) {
      return { name: 'Любитель', min: 120, next: 500, progress: ((bonusBalance - 120) / 380) * 100, hint: 'Копите бонусы, чтобы открыть уровень “Кофеман”' }
    }
    return { name: 'Новичок', min: 0, next: 120, progress: (bonusBalance / 120) * 100, hint: 'Копите бонусы, чтобы открыть уровень “Любитель”' }
  }, [bonusBalance])

  useEffect(() => {
    if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp
      tg.ready()
      tg.expand()

      const userData = tg.initDataUnsafe.user
      if (userData) {
        setUser(userData)
      }

      if (tg.themeParams.bg_color) {
        document.body.style.backgroundColor = '#fff6e4'
      }
    }

    const code = Math.random().toString(36).substring(2, 8).toUpperCase()
    setQrCode(code)

    const savedBonusBalance = window.localStorage.getItem('aiBaristaBonusBalance')
    if (savedBonusBalance) {
      const parsedBalance = Number(savedBonusBalance)
      if (!Number.isNaN(parsedBalance)) {
        setBonusBalance(parsedBalance)
      }
    }

    const savedFavorites = window.localStorage.getItem('aiBaristaFavorites')
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites) as MenuItem[])
      } catch {
        setFavorites([])
      }
    }

    const savedOrderHistory = window.localStorage.getItem('aiBaristaOrderHistory')
    if (savedOrderHistory) {
      try {
        const parsedHistory = JSON.parse(savedOrderHistory) as OrderHistoryItem[]
        setOrderHistory(parsedHistory)
      } catch {
        setOrderHistory([])
      }
    }

    const savedRouletteDate = window.localStorage.getItem('aiBaristaLastRouletteSpinDate')
    if (savedRouletteDate) {
      setLastRouletteSpinDate(savedRouletteDate)
    }

    const savedChallengeDate = window.localStorage.getItem('aiBaristaDailyChallengeCompletedDate')
    if (savedChallengeDate) {
      setDailyChallengeCompletedDate(savedChallengeDate)
    }

    const savedBaristaOrders = window.localStorage.getItem('aiBaristaOrders')
    if (savedBaristaOrders) {
      try {
        setBaristaOrders(JSON.parse(savedBaristaOrders) as BaristaOrder[])
      } catch {
        setBaristaOrders([])
      }
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    const loadWeatherAdvice = async (coords?: { latitude: number; longitude: number }) => {
      try {
        setWeatherAdviceLoading(true)
        const query = coords ? `?lat=${coords.latitude}&lon=${coords.longitude}` : ''
        const response = await fetch(`/api/weather-recommendation${query}`)

        if (!response.ok) {
          throw new Error('Weather recommendation request failed')
        }

        const data = (await response.json()) as WeatherAdvice
        if (isMounted) {
          setWeatherAdvice(data)
        }
      } catch {
        if (isMounted) {
          setWeatherAdvice(null)
        }
      } finally {
        if (isMounted) {
          setWeatherAdviceLoading(false)
        }
      }
    }

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          loadWeatherAdvice({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          })
        },
        () => loadWeatherAdvice(),
        { timeout: 4000, maximumAge: 600000 }
      )
    } else {
      loadWeatherAdvice()
    }

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!showQR || !qrCode) {
      return
    }

    QRCode.toDataURL(`COFFEE-ORDER-${qrCode}`, {
      width: 220,
      margin: 2,
      color: {
        dark: '#684244',
        light: '#ffffff',
      },
    }).then(setQrImage)
  }, [showQR, qrCode])

  const handleOrderMade = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase()
    setQrCode(code)
    setShowQR(true)

    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred('success')
    }
  }

  const handleSpinRoulette = () => {
    if (isSpinning || rouletteAlreadySpunToday) {
      return
    }

    const prizeIndex = Math.floor(Math.random() * roulettePrizes.length)
    const prize = roulettePrizes[prizeIndex]
    const sectorAngle = 360 / roulettePrizes.length
    const targetRotation = 360 * 5 + (360 - prizeIndex * sectorAngle - sectorAngle / 2)

    setIsSpinning(true)
    setSelectedPrize(null)
    setShowConfetti(false)
    setWheelRotation((current) => current + targetRotation)

    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('medium')
    }

    window.setTimeout(() => {
      if (prize.type === 'bonus' && prize.value) {
        const bonusPrizeValue = prize.value
        setBonusBalance((current) => {
          const nextBalance = current + bonusPrizeValue
          window.localStorage.setItem('aiBaristaBonusBalance', String(nextBalance))
          return nextBalance
        })
      }
      if (prize.type !== 'bonus') {
        window.localStorage.setItem('aiBaristaLastRoulettePrize', JSON.stringify(prize))
      }
      window.localStorage.setItem('aiBaristaLastRouletteSpinDate', todayDateKey)
      setLastRouletteSpinDate(todayDateKey)
      setSelectedPrize(prize)
      setIsSpinning(false)
      setShowConfetti(true)
      window.setTimeout(() => setShowConfetti(false), 2600)

      if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.notificationOccurred('success')
      }
    }, 2600)
  }

  const handleRoleChange = (role: UserRole) => {
    if (role === 'owner') {
      setShowOwnerPasswordModal(true)
      setOwnerPassword('')
      setOwnerAuthError('')
    } else if (role === 'barista') {
      setShowBaristaPasswordModal(true)
      setBaristaPassword('')
      setBaristaAuthError('')
    } else {
      setUserRole(role)
      setActiveScreen(role === 'guest' ? 'home' : role)
    }
  }

  const handleOwnerPasswordSubmit = () => {
    if (ownerPassword === '0000') {
      setShowOwnerPasswordModal(false)
      setUserRole('owner')
      setOwnerView('dashboard')
      setOwnerSettingsView('main')
      setActiveScreen('ownerDashboard')
      setOwnerPassword('')
      setOwnerAuthError('')
    } else {
      setOwnerAuthError('Неверный пароль')
    }
  }

  const handleOwnerPasswordCancel = () => {
    setShowOwnerPasswordModal(false)
    setOwnerPassword('')
    setOwnerAuthError('')
  }

  const handleBaristaPasswordSubmit = () => {
    if (baristaPassword === '1111') {
      setShowBaristaPasswordModal(false)
      setUserRole('barista')
      setBaristaView('active')
      setActiveScreen('barista')
      setBaristaPassword('')
      setBaristaAuthError('')
    } else {
      setBaristaAuthError('Неверный пароль')
    }
  }

  const handleBaristaPasswordCancel = () => {
    setShowBaristaPasswordModal(false)
    setBaristaPassword('')
    setBaristaAuthError('')
  }

  const handleAddToCart = (item: MenuItem) => {
    setOrderSent(false)
    setCart((current) => {
      const existingItem = current.find((cartItem) => cartItem.id === item.id)
      if (existingItem) {
        return current.map((cartItem) =>
          cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
        )
      }
      return [...current, { ...item, quantity: 1 }]
    })
    setActiveScreen('cart')
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.selectionChanged()
    }
  }

  const handleRemoveFromCart = (itemId: string) => {
    setCart((current) => current.filter((item) => item.id !== itemId))
  }

  const handleToggleFavorite = (item: MenuItem) => {
    setFavorites((current) => {
      const isFavorite = current.some((favorite) => favorite.id === item.id)
      const nextFavorites = isFavorite
        ? current.filter((favorite) => favorite.id !== item.id)
        : [...current, item]
      window.localStorage.setItem('aiBaristaFavorites', JSON.stringify(nextFavorites))
      return nextFavorites
    })
  }

  const handleAddWeatherRecommendationToCart = () => {
    const productId = weatherAdvice?.recommendation.productId || 'cappuccino'
    const recommendedItem = menuItems.find((item) => item.id === productId) || menuItems.find((item) => item.id === 'cappuccino')

    if (recommendedItem) {
      handleAddToCart(recommendedItem)
    } else {
      setActiveScreen('menu')
    }
  }

  const handleSendOrderToBarista = () => {
    if (cart.length === 0) {
      return
    }
    const earnedBonuses = Math.floor(cartTotal * 0.1)
    const now = new Date()
    const hasCappuccino = cart.some((item) => item.name.toLowerCase().includes('капучино'))
    const shouldCompleteChallenge = hasCappuccino && now.getHours() < 11 && dailyChallengeCompletedDate !== todayDateKey
    const dailyChallengeBonus = shouldCompleteChallenge ? 30 : 0
    const orderRecord: OrderHistoryItem = {
      id: `${Date.now()}`,
      items: cart.map((item) => `${item.name} × ${item.quantity}`).join(', '),
      total: cartTotal,
      bonuses: earnedBonuses + dailyChallengeBonus,
      createdAt: new Date().toLocaleString('ru-RU'),
      status: 'Получен бариста',
    }
    const baristaOrder: BaristaOrder = {
      id: `ORD-${String(Date.now()).slice(-4)}`,
      items: cart.map((item) => ({
        id: item.id,
        title: item.name,
        quantity: item.quantity,
        price: item.price,
      })),
      total: cartTotal,
      status: 'active',
      createdAt: new Date().toLocaleString('ru-RU'),
    }
    setOrderHistory((current) => {
      const nextHistory = [orderRecord, ...current]
      window.localStorage.setItem('aiBaristaOrderHistory', JSON.stringify(nextHistory))
      return nextHistory
    })
    setBaristaOrders((current) => {
      const nextOrders = [baristaOrder, ...current]
      window.localStorage.setItem('aiBaristaOrders', JSON.stringify(nextOrders))
      return nextOrders
    })
    setBonusBalance((current) => {
      const nextBalance = current + earnedBonuses + dailyChallengeBonus
      window.localStorage.setItem('aiBaristaBonusBalance', String(nextBalance))
      return nextBalance
    })
    if (shouldCompleteChallenge) {
      window.localStorage.setItem('aiBaristaDailyChallengeCompletedDate', todayDateKey)
      setDailyChallengeCompletedDate(todayDateKey)
    }
    setOrderSent(true)
    setCart([])
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred('success')
    }
  }

  const handleIssueBaristaOrder = (orderId: string) => {
    setBaristaOrders((current) => {
      const nextOrders = current.map((order) =>
        order.id === orderId
          ? { ...order, status: 'issued' as const, issuedAt: new Date().toLocaleString('ru-RU') }
          : order
      )
      window.localStorage.setItem('aiBaristaOrders', JSON.stringify(nextOrders))
      return nextOrders
    })
    setBaristaView('issued')
  }

  return (
    <main className="mx-auto min-h-screen max-w-[444px] overflow-hidden bg-[#fff6e4] pb-[92px]">
      <Header role={userRole} onRoleChange={handleRoleChange} />

      {activeScreen === 'home' && (
        <section className="pt-10">
          <div className="mx-9 flex items-center gap-5 rounded-[18px] bg-white px-6 py-5 shadow-[0_5px_4px_rgba(0,0,0,0.25)]">
            <div className="flex h-[82px] w-[82px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#ffead0] text-[36px] font-black text-[#684244]">
              {user?.photo_url && !avatarLoadFailed ? (
                <img
                  src={user.photo_url}
                  alt={`Аватар ${displayName}`}
                  className="h-full w-full object-cover"
                  onError={() => setAvatarLoadFailed(true)}
                />
              ) : (
                <span>{avatarLetter || 'Г'}</span>
              )}
            </div>
            <div>
              <h1 className="text-[24px] font-black leading-7 text-black">Привет, {displayName}!</h1>
              <p className="mt-2 text-[16px] leading-5 text-[#666666]">Ваш любимый бариста на связи. Нужна подзарядка?</p>
            </div>
          </div>

          <BaristaAdvice
            advice={weatherAdvice}
            isLoading={weatherAdviceLoading}
            onAddToCart={handleAddWeatherRecommendationToCart}
          />

          <div className="mx-9 mt-7 grid grid-cols-2 gap-4">
            <Roulette
              onOpen={() => setActiveScreen('roulette')}
            />
            <button
              type="button"
              onClick={() => setActiveScreen('challenge')}
              className="min-h-[116px] rounded-[17px] bg-[#f8f3ee] p-4 text-left shadow-[0_5px_4px_rgba(0,0,0,0.24)] transition active:scale-95"
            >
              <div className="text-[42px] leading-9">◎</div>
              <p className="mt-4 text-[20px] font-black leading-6 text-black">Вызов дня</p>
              <p className="text-[16px] font-bold leading-5 text-black">+30 бонусов за капучино</p>
            </button>
          </div>

          <BonusCard balance={bonusBalance} />
        </section>
      )}

      {activeScreen === 'menu' && (
        <section className="px-7 pt-3">
          <h1 className="text-[34px] font-black text-black">Меню</h1>
          <div className="mt-3 flex justify-center gap-3">
            {menuCategories.map((category) => {
              const isActive = activeCategory === category.id
              return (
                <button
                  type="button"
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`rounded-full px-3 py-1 text-[16px] font-bold transition active:scale-95 ${isActive
                    ? 'bg-[#684244] text-white'
                    : 'border border-[#d7d7d7] bg-white/70 text-[#888888]'
                    }`}
                >
                  {category.icon} {category.label}
                </button>
              )
            })}
          </div>
          <div className="mt-9 space-y-8">
            {filteredMenuItems.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                onAdd={handleAddToCart}
                isFavorite={favorites.some((favorite) => favorite.id === item.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </section>
      )}

      {activeScreen === 'cart' && (
        <section className="px-7 pt-2">
          <div className="flex h-[50px] items-center gap-3 rounded-[19px] bg-white px-3 shadow-[0_5px_4px_rgba(0,0,0,0.24)]">
            <h1 className="text-[34px] font-normal leading-none text-black">Корзина</h1>
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              className="text-[#684244]"
              aria-hidden="true"
            >
              <path d="M6 8h12l-1 12H7L6 8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9 8a3 3 0 0 1 6 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {orderSent && cart.length === 0 && (
            <div className="mt-6 rounded-[18px] bg-white p-5 text-center shadow-[0_5px_4px_rgba(0,0,0,0.2)]">
              <p className="text-[24px] font-black text-[#684244]">Заказ отправлен</p>
              <p className="mt-2 text-[17px] text-[#777777]">Бариста уже получил ваш заказ.</p>
            </div>
          )}

          {cart.length === 0 ? (
            <div className="flex min-h-[520px] flex-col items-center justify-center text-center">
              <svg
                width="104"
                height="104"
                viewBox="0 0 24 24"
                fill="none"
                className="text-[#8d8a80]"
                aria-hidden="true"
              >
                <path d="M6 8h12l-1 12H7L6 8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 8a3 3 0 0 1 6 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 12h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <p className="mt-4 text-[34px] text-[#9d9d9d]">Ваша корзина пуста</p>
              <button
                type="button"
                onClick={() => setActiveScreen('menu')}
                className="mt-10 rounded-[18px] border border-[#684244] bg-white px-7 py-3 text-[32px] text-[#684244] shadow-[0_5px_4px_rgba(0,0,0,0.25)] transition active:scale-95"
              >
                Перейти в меню
              </button>
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-[0_4px_4px_rgba(0,0,0,0.2)]">
                  <img src={item.image} alt={item.name} className="h-20 w-20 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[21px] font-black leading-6 text-black">{item.name}</p>
                    <p className="mt-1 text-[16px] text-[#777777]">{item.quantity} шт</p>
                    <p className="mt-1 text-[17px] font-black text-black">{item.price * item.quantity} ₽</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveFromCart(item.id)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0de] text-[24px] font-black text-[#684244] transition active:scale-90"
                    aria-label={`Удалить ${item.name}`}
                  >
                    ×
                  </button>
                </div>
              ))}

              <div className="rounded-[18px] bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.2)]">
                <div className="flex items-center justify-between text-[22px] font-black text-black">
                  <span>Итого</span>
                  <span>{cartTotal} ₽</span>
                </div>
                <button
                  type="button"
                  onClick={handleSendOrderToBarista}
                  className="mt-4 w-full rounded-[18px] bg-[#ff8844] py-4 text-[24px] font-bold text-white shadow-[0_5px_4px_rgba(0,0,0,0.24)] transition active:scale-95"
                >
                  Отправить бариста
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {activeScreen === 'roulette' && (
        <section className="relative px-5 pt-8">
          <button
            type="button"
            onClick={() => setActiveScreen('home')}
            className="text-[42px] leading-none text-black transition active:scale-95"
            aria-label="Назад на главную"
          >
            ←
          </button>

          <div className="mx-5 mt-8 rounded-[20px] bg-white px-5 py-5 text-center shadow-[0_5px_4px_rgba(0,0,0,0.25)]">
            <svg width="50" height="50" viewBox="0 0 24 24" fill="none" className="mx-auto text-[#ffa800]" aria-hidden="true">
              <path d="M4 10h16v10H4V10Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M3 7h18v3H3V7Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M12 7v13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M12 7c-2.8 0-4.5-1-4.5-2.2C7.5 3.8 8.3 3 9.3 3 10.8 3 12 5 12 7Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M12 7c2.8 0 4.5-1 4.5-2.2 0-1-.8-1.8-1.8-1.8C13.2 3 12 5 12 7Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
            <h1 className="mt-2 text-[31px] font-black leading-tight text-black">Колесо удачи</h1>
            <p className="mx-auto mt-3 max-w-[285px] text-[18px] font-bold leading-5 text-[#666666]">Крутите колесо и выигрывайте призы каждый день!</p>
          </div>

          <div className="relative mx-auto mt-12 h-[350px] w-[350px] max-w-full">
            <div className="absolute left-1/2 top-[-12px] z-10 h-0 w-0 -translate-x-1/2 border-x-[20px] border-t-[32px] border-x-transparent border-t-black" />
            <svg
              viewBox="0 0 300 300"
              className="relative h-full w-full overflow-hidden rounded-full shadow-[0_8px_18px_rgba(0,0,0,0.18)] transition-transform duration-[2600ms] ease-out"
              style={{ transform: `rotate(${wheelRotation}deg)` }}
              aria-label="Бонус-рулетка"
            >
              {roulettePrizes.map((prize, index) => (
                <path key={prize.id} d={getRouletteSectorPath(index)} fill={prize.color} />
              ))}
              {roulettePrizes.map((prize, index) => {
                const angle = index * 45 + 22.5
                const textAngle = angle > 90 && angle < 270 ? angle + 180 : angle
                const radians = ((angle - 90) * Math.PI) / 180
                const labelRadius = 100
                const x = 150 + labelRadius * Math.cos(radians)
                const y = 150 + labelRadius * Math.sin(radians)
                const lines = getRouletteLabelLines(prize.label)

                return (
                  <text
                    key={`${prize.id}-label`}
                    x={x}
                    y={y}
                    fill="white"
                    fontSize={lines.length > 1 ? 20 : 23}
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.45))' }}
                    transform={`rotate(${textAngle} ${x} ${y})`}
                  >
                    {lines.map((line, lineIndex) => (
                      <tspan
                        key={line}
                        x={x}
                        dy={lineIndex === 0 ? `${-(lines.length - 1) * 11}px` : '22px'}
                      >
                        {line}
                      </tspan>
                    ))}
                  </text>
                )
              })}
            </svg>

            {showConfetti && (
              <div className="pointer-events-none absolute inset-0 z-20">
                {Array.from({ length: 60 }).map((_, index) => {
                  const angle = (index / 60) * 360
                  const distance = 120 + Math.random() * 80
                  const size = 6 + Math.random() * 8
                  const color = roulettePrizes[index % roulettePrizes.length].color
                  const delay = Math.random() * 0.3

                  return (
                    <span
                      key={`burst-${index}`}
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-sm"
                      style={{
                        width: `${size}px`,
                        height: `${size * 0.6}px`,
                        backgroundColor: color,
                        '--angle': `${angle}deg`,
                        '--distance': `${distance}px`,
                        animation: `confetti-burst 2.5s ease-out forwards`,
                        animationDelay: `${delay}s`,
                      } as React.CSSProperties}
                    />
                  )
                })}
                {Array.from({ length: 40 }).map((_, index) => {
                  const left = 10 + Math.random() * 80
                  const delay = 0.2 + Math.random() * 0.5
                  const size = 5 + Math.random() * 6
                  const color = roulettePrizes[index % roulettePrizes.length].color
                  const rotation = Math.random() * 360

                  return (
                    <span
                      key={`fall-${index}`}
                      className="absolute rounded-sm"
                      style={{
                        left: `${left}%`,
                        top: '-20px',
                        width: `${size}px`,
                        height: `${size * 0.6}px`,
                        backgroundColor: color,
                        '--rotation': `${rotation}deg`,
                        animation: `confetti-fall 2.5s ease-in-out forwards`,
                        animationDelay: `${delay}s`,
                      } as React.CSSProperties}
                    />
                  )
                })}
              </div>
            )}
          </div>

          {selectedPrize && (
            <div className="mx-7 mt-5 rounded-[18px] bg-white px-4 py-4 text-center shadow-[0_4px_4px_rgba(0,0,0,0.18)]">
              <p className="text-[24px] font-black text-black">Поздравляем!</p>
              <p className="mt-1 text-[20px] font-bold text-[#684244]">{selectedPrize.label}</p>
            </div>
          )}

          <button
            type="button"
            onClick={handleSpinRoulette}
            disabled={isSpinning || rouletteAlreadySpunToday}
            className="mx-auto mt-8 block w-[344px] max-w-full rounded-[18px] bg-gradient-to-r from-[#ffa800] to-[#fff23f] py-5 text-center text-[29px] font-black text-white shadow-[0_5px_4px_rgba(0,0,0,0.28)] transition active:scale-95 disabled:bg-none disabled:bg-[#d7d7d7] disabled:text-white disabled:active:scale-100"
          >
            {isSpinning ? 'Крутим...' : rouletteAlreadySpunToday ? 'Сегодня уже крутили' : selectedPrize ? 'Возвращайтесь завтра' : 'Крутить (1 раз в день)'}
          </button>
        </section>
      )}

      {activeScreen === 'challenge' && (
        <section className="px-6 pt-8">
          <div className="grid grid-cols-[44px_1fr_44px] items-center">
            <button
              type="button"
              onClick={() => setActiveScreen('home')}
              className="text-[34px] leading-none text-black transition active:scale-95"
              aria-label="Назад на главную"
            >
              ←
            </button>
            <h1 className="text-center text-[27px] font-bold text-black">Вызов дня</h1>
            <span />
          </div>

          <div className="mx-5 mt-[168px] rounded-[20px] bg-white px-7 pb-6 pt-5 text-center shadow-[0_5px_4px_rgba(0,0,0,0.25)]">
            <div className="mx-auto flex h-[102px] w-[102px] items-center justify-center rounded-[18px] bg-[#f7efec] text-[64px] shadow-[0_4px_4px_rgba(0,0,0,0.18)]">☀️</div>
            <h2 className="mt-4 text-[25px] font-black text-black">Ранняя пташка</h2>
            <p className="mx-auto mt-5 max-w-[260px] text-[16px] font-black leading-5 text-[#888888]">Закажи любой капучино до 11:00 и получи бонус на счет</p>
            <div className="mt-9 rounded-[20px] bg-[#f7efec] px-5 py-4 text-left shadow-[0_5px_4px_rgba(0,0,0,0.2)]">
              <div className="flex items-center gap-4 text-[15px] font-black text-black">
                <span className="text-[30px] text-[#684244]">☕</span>
                <span>Капучино (любой объем)</span>
              </div>
              <div className="mt-4 flex items-center gap-4 text-[15px] font-black text-black">
                <span className="text-[30px] text-[#e21b1b]">◷</span>
                <span>До 11:00</span>
              </div>
              <div className="mt-4 flex items-center gap-4 text-[15px] font-black text-black">
                <span className="text-[30px] text-[#ffa800]">🪙</span>
                <span>Награда: 30 бонусов</span>
              </div>
            </div>
            <p className={`mx-auto mt-5 inline-flex rounded-full px-4 py-2 text-[15px] font-black ${dailyChallengeStatus === 'Выполнено сегодня' ? 'bg-[#e4f6dd] text-[#3a873a]' : dailyChallengeStatus === 'Сегодня время вышло' ? 'bg-[#ffe4dd] text-[#b64031]' : 'bg-[#fff0cf] text-[#b77600]'}`}>
              {dailyChallengeStatus}
            </p>
          </div>
        </section>
      )}

      {activeScreen === 'barista' && (
        <section className="px-7 pt-8">
          <div className="rounded-[22px] bg-white px-5 py-5 shadow-[0_5px_5px_rgba(0,0,0,0.24)]">
            <h1 className="text-[28px] font-black leading-tight text-black">Терминал бариста 🔥</h1>
            <div className="mt-8 grid grid-cols-2 rounded-[7px] bg-[#f4f4f4] p-1">
              {[
                { id: 'active' as const, label: `Активные (${baristaOrders.filter((order) => order.status === 'active').length})` },
                { id: 'issued' as const, label: 'Выданные' },
              ].map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setBaristaView(tab.id)}
                  className={`rounded-[5px] py-2 text-[21px] font-black transition active:scale-95 ${baristaView === tab.id ? 'bg-white text-black shadow-sm' : 'text-black'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 min-h-[594px] rounded-[20px] bg-[#f7f7f7] px-6 py-5 shadow-[0_5px_5px_rgba(0,0,0,0.24)]">
            {baristaOrders.filter((order) => order.status === baristaView).length === 0 ? (
              <div className="flex min-h-[520px] flex-col items-center justify-center text-center text-[#9d9d9d]">
                <div className="text-[76px] leading-none">☹</div>
                <p className="mt-7 text-[25px] font-medium">
                  {baristaView === 'active' ? 'Активных заказов нет' : 'Выданных заказов пока нет'}
                </p>
                {baristaView === 'active' && <p className="mt-2 text-[17px] font-bold">Новые заказы появятся здесь</p>}
              </div>
            ) : (
              <div className="space-y-4">
                {baristaOrders.filter((order) => order.status === baristaView).map((order) => (
                  <div key={order.id} className="rounded-[18px] bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[21px] font-black text-black">{order.id}</p>
                      <span className={`rounded-[6px] px-3 py-1 text-[14px] font-black ${order.status === 'active' ? 'bg-[#b9d7ff] text-[#114bdb]' : 'bg-[#dff3d9] text-[#3a873a]'}`}>
                        {order.status === 'active' ? 'Новый' : 'Выдан'}
                      </span>
                    </div>
                    <p className="mt-2 text-[14px] font-bold text-[#777777]">◷ {order.issuedAt || order.createdAt}</p>
                    <div className="mt-5 space-y-3 rounded-[16px] bg-[#f2f2f2] p-4">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-start gap-4">
                          <span className="rounded-[6px] bg-white px-2 py-1 text-[17px] font-black text-black">{item.quantity}x</span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[18px] font-black leading-5 text-black">{item.title}</p>
                            <p className="mt-1 text-[13px] font-bold text-[#777777]">{item.price} ₽ за шт.</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="rounded-[6px] bg-[#d9f5d4] px-3 py-1 text-[13px] font-bold text-[#38a538]">$ Оплачено {order.total}₽</span>
                      {order.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => handleIssueBaristaOrder(order.id)}
                          className="rounded-[10px] bg-[#69b7f5] px-4 py-2 text-[18px] font-black text-white transition active:scale-95"
                        >
                          Выдать заказ
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {(activeScreen === 'owner' || activeScreen === 'ownerDashboard' || activeScreen === 'ownerSettings') && (
        <section className="px-7 pt-6">
          {ownerView === 'dashboard' && (
            <>
              <div className="mb-8 flex items-center justify-between">
                <h1 className="text-[29px] font-black leading-tight text-black">Дашборд владельца</h1>
                <span className="rounded-[8px] bg-[#e7ecff] px-2 py-1 text-[14px] font-black text-[#1b45ff]">↗ PRO</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="min-h-[148px] rounded-[18px] bg-white p-4 shadow-[0_6px_8px_rgba(0,0,0,0.22)]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[15px] font-black uppercase leading-[18px] text-[#858585]">Выручка<br />сегодня</p>
                    <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#d8ffd8] text-[21px] font-black text-[#18aa20]">$</span>
                  </div>
                  <p className="mt-6 text-[30px] font-black leading-none text-black">24 250 ₽</p>
                  <p className="mt-4 text-[14px] font-black text-[#16a51f]">↗ + 12 % к вчера</p>
                </div>
                <div className="min-h-[148px] rounded-[18px] bg-white p-4 shadow-[0_6px_8px_rgba(0,0,0,0.22)]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[15px] font-black uppercase leading-[18px] text-[#858585]">Активные<br />гости</p>
                    <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#d8ecff] text-[20px] font-black text-[#3d9cff]">♙</span>
                  </div>
                  <p className="mt-6 text-[30px] font-black leading-none text-black">1420</p>
                  <p className="mt-4 text-[14px] font-black text-[#2f98ff]">↗ + 54 за неделю</p>
                </div>
              </div>

              <div className="mt-5 overflow-hidden rounded-[18px] bg-[#443ee5] p-5 text-white shadow-[0_6px_8px_rgba(0,0,0,0.22)]">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex rounded-full bg-white/35 px-3 py-1 text-[15px] font-black">☔ ИИ-ПРОГНОЗ НА ЗАВТРА</span>
                    <div className="mt-7 flex items-end gap-3">
                      <p className="text-[30px] font-black leading-none">35,000 ₽</p>
                      <p className="text-[15px] font-black text-white/55">+20%</p>
                    </div>
                    <p className="mt-4 text-[17px] font-black leading-[19px]">
                      Ожидается дождь. Спрос на капучино и горячие напитки вырастет на 30%. Рекомендуем запустить акцию "Согревающий бонус".
                    </p>
                  </div>
                  <span className="shrink-0 text-[76px] leading-none text-white/35">☔</span>
                </div>
              </div>

              <OwnerWeatherInsightCard advice={weatherAdvice} isLoading={weatherAdviceLoading} />

              <div className="mt-6 rounded-[18px] bg-white px-4 pb-5 pt-6 shadow-[0_6px_8px_rgba(0,0,0,0.22)]">
                <svg viewBox="0 0 360 230" className="h-[230px] w-full" aria-label="График выручки по дням недели">
                  {[35000, 30000, 25000, 20000, 15000, 10000].map((value, index) => (
                    <g key={value}>
                      <line x1="32" x2="342" y1={30 + index * 24} y2={30 + index * 24} stroke="#dddddd" strokeDasharray="5 5" />
                      <text x="0" y={35 + index * 24} fill="#777777" fontSize="10">{value}</text>
                    </g>
                  ))}
                  <polyline
                    points="32,198 84,174 136,174 188,150 240,102 292,30 342,30"
                    fill="none"
                    stroke="#d49a68"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {[
                    [32, 198],
                    [84, 174],
                    [136, 174],
                    [188, 150],
                    [240, 102],
                    [292, 30],
                    [342, 30],
                  ].map(([x, y]) => (
                    <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#cfcfcf" />
                  ))}
                  {['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'].map((day, index) => (
                    <text key={day} x={32 + index * 52} y="224" textAnchor="middle" fill="#858585" fontSize="14" fontWeight="800">{day}</text>
                  ))}
                </svg>
              </div>
            </>
          )}

          {ownerView === 'settings' && (
            <>
              <div className="mb-7 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (ownerSettingsView === 'main') {
                      setOwnerView('dashboard')
                    } else {
                      setOwnerSettingsView('main')
                    }
                  }}
                  className="text-[36px] leading-none text-black transition active:scale-95"
                  aria-label="Назад"
                >
                  ←
                </button>
                <h1 className="text-[29px] font-black leading-tight text-black">
                  {ownerSettingsView === 'main' && 'Настройки'}
                  {ownerSettingsView === 'cafe' && 'Информация о кафе'}
                  {ownerSettingsView === 'staff' && 'Сотрудники'}
                  {ownerSettingsView === 'promotions' && 'Акции и бонусы'}
                  {ownerSettingsView === 'notifications' && 'Уведомления'}
                  {ownerSettingsView === 'other' && 'Прочее'}
                </h1>
              </div>
              {ownerSettingsView === 'main' && (
                <div className="space-y-3">
                  {[
                    { view: 'cafe' as const, icon: '▦', title: 'Информация о кафе', subtitle: 'Название, адрес, контакты', color: 'bg-[#f0c7ff] text-[#d21cff]' },
                    { view: 'staff' as const, icon: '♙', title: 'Сотрудники', subtitle: 'Управление персоналом', color: 'bg-[#cffff0] text-[#13e528]' },
                    { view: 'promotions' as const, icon: '🎁', title: 'Акции и бонусы', subtitle: 'Настройки акций и бонусной программы', color: 'bg-[#dbe7ff] text-[#2367ff]' },
                    { view: 'notifications' as const, icon: '🔔', title: 'Уведомления', subtitle: 'Настройка оповещений', color: 'bg-[#ffd4a8] text-[#ff8a1b]' },
                    { view: 'other' as const, icon: '⚙', title: 'Прочее', subtitle: 'Язык, поддержка и выход', color: 'bg-[#dddddd] text-[#777777]' },
                  ].map((item) => (
                    <button
                      type="button"
                      key={item.title}
                      onClick={() => setOwnerSettingsView(item.view)}
                      className="flex w-full items-center gap-4 rounded-[16px] border border-[#d0d0d0] bg-white px-3 py-3 text-left shadow-[0_3px_4px_rgba(0,0,0,0.12)] transition active:scale-[0.99]"
                    >
                      <span className={`flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-[10px] text-[31px] ${item.color}`}>
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[17px] font-black leading-5 text-black">{item.title}</span>
                        <span className="mt-2 block text-[13px] font-medium leading-4 text-[#555555]">{item.subtitle}</span>
                      </span>
                      <span className="text-[24px] text-[#999999]">›</span>
                    </button>
                  ))}
                </div>
              )}

              {ownerSettingsView === 'cafe' && (
                <div className="space-y-3">
                  {[
                    ['Название кафе', 'AI Barista Coffee'],
                    ['Адрес', 'г. Москва, ул. Кофейная, 12'],
                    ['Телефон', '+7 (900) 000-00-00'],
                    ['Время работы', '08:00–22:00'],
                    ['Статус', 'Открыто'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-[16px] bg-white p-4 shadow-[0_3px_4px_rgba(0,0,0,0.14)]">
                      <p className="text-[13px] font-black uppercase text-[#8a8a8a]">{label}</p>
                      <p className="mt-2 text-[19px] font-black leading-6 text-black">{value}</p>
                    </div>
                  ))}
                  <button type="button" onClick={() => window.alert('Изменения сохранены')} className="mt-3 w-full rounded-[18px] bg-[#ff8844] py-4 text-[20px] font-black text-white shadow-[0_5px_4px_rgba(0,0,0,0.22)] transition active:scale-95">
                    Сохранить изменения
                  </button>
                </div>
              )}

              {ownerSettingsView === 'staff' && (
                <div className="space-y-3">
                  {[
                    ['Анна Смирнова', 'Бариста', 'На смене'],
                    ['Иван Петров', 'Старший бариста', 'Выходной'],
                    ['Мария Кузнецова', 'Администратор', 'На смене'],
                  ].map(([name, role, status]) => (
                    <div key={name} className="rounded-[16px] bg-white p-4 shadow-[0_3px_4px_rgba(0,0,0,0.14)]">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[20px] font-black leading-6 text-black">{name}</p>
                          <p className="mt-2 text-[15px] font-bold text-[#666666]">Роль: {role}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-[13px] font-black ${status === 'На смене' ? 'bg-[#e4f6dd] text-[#3a873a]' : 'bg-[#eeeeee] text-[#777777]'}`}>{status}</span>
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => window.alert('Функция добавления сотрудника будет доступна позже')} className="mt-3 w-full rounded-[18px] bg-[#ff8844] py-4 text-[20px] font-black text-white shadow-[0_5px_4px_rgba(0,0,0,0.22)] transition active:scale-95">
                    Добавить сотрудника
                  </button>
                </div>
              )}

              {ownerSettingsView === 'promotions' && (
                <div className="space-y-3">
                  {[
                    ['Бонусы за заказ', '10% от суммы заказа'],
                    ['Вызов дня', 'Условие: Капучино до 11:00', 'Награда: 30 бонусов'],
                    ['Рулетка', 'Доступность: 1 раз в день'],
                    ['Уровни гостей', 'Новичок, Любитель, Кофеман, Эксперт, Легенда'],
                  ].map(([title, line1, line2]) => (
                    <div key={title} className="rounded-[16px] bg-white p-4 shadow-[0_3px_4px_rgba(0,0,0,0.14)]">
                      <p className="text-[19px] font-black text-black">{title}</p>
                      <p className="mt-2 text-[15px] font-bold leading-5 text-[#666666]">{line1}</p>
                      {line2 && <p className="mt-1 text-[15px] font-bold leading-5 text-[#666666]">{line2}</p>}
                    </div>
                  ))}
                  <button type="button" onClick={() => window.alert('Редактирование бонусной программы будет доступно позже')} className="mt-3 w-full rounded-[18px] bg-[#ff8844] py-4 text-[20px] font-black text-white shadow-[0_5px_4px_rgba(0,0,0,0.22)] transition active:scale-95">
                    Изменить настройки
                  </button>
                </div>
              )}

              {ownerSettingsView === 'notifications' && (
                <div className="space-y-3">
                  {['Новые заказы', 'Низкий остаток товаров', 'Отчёт за день', 'Ошибки оплаты'].map((item) => (
                    <div key={item} className="flex items-center justify-between rounded-[16px] bg-white p-4 shadow-[0_3px_4px_rgba(0,0,0,0.14)]">
                      <p className="text-[18px] font-black text-black">{item}</p>
                      <span className="rounded-full bg-[#e4f6dd] px-3 py-1 text-[13px] font-black text-[#3a873a]">Включено</span>
                    </div>
                  ))}
                  <button type="button" onClick={() => window.alert('Настройки уведомлений сохранены')} className="mt-3 w-full rounded-[18px] bg-[#ff8844] py-4 text-[20px] font-black text-white shadow-[0_5px_4px_rgba(0,0,0,0.22)] transition active:scale-95">
                    Сохранить настройки
                  </button>
                </div>
              )}

              {ownerSettingsView === 'other' && (
                <div className="space-y-3">
                  {[
                    ['Язык приложения', 'Русский'],
                    ['Поддержка', 'support@aibarista.local'],
                    ['Версия приложения', '1.0.0'],
                  ].map(([title, value]) => (
                    <div key={title} className="rounded-[16px] bg-white p-4 shadow-[0_3px_4px_rgba(0,0,0,0.14)]">
                      <p className="text-[13px] font-black uppercase text-[#8a8a8a]">{title}</p>
                      <p className="mt-2 text-[19px] font-black leading-6 text-black">{value}</p>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setUserRole('guest')
                      setOwnerView('dashboard')
                      setOwnerSettingsView('main')
                      setActiveScreen('home')
                    }}
                    className="mt-3 w-full rounded-[18px] bg-[#684244] py-4 text-[20px] font-black text-white shadow-[0_5px_4px_rgba(0,0,0,0.22)] transition active:scale-95"
                  >
                    Вернуться в режим гостя
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {activeScreen === 'profile' && (
        <section className="px-5 pt-2">
          <h1 className="text-center text-[34px] font-black leading-tight text-black">Мой профиль</h1>

          {profileView !== 'main' && (
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setProfileView('main')}
                className="mb-5 flex items-center gap-2 text-[20px] font-bold text-[#684244] transition active:scale-95"
              >
                ← Назад
              </button>

              {profileView === 'history' && (
                <div className="rounded-[18px] bg-white p-4 shadow-[0_5px_4px_rgba(0,0,0,0.22)]">
                  <h2 className="text-[26px] font-black text-black">История заказов</h2>
                  {orderHistory.length === 0 ? (
                    <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
                      <div className="text-[52px] leading-none text-[#8d8a80]">↺</div>
                      <p className="mt-4 text-[24px] font-bold text-[#777777]">История заказов пока пуста</p>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileView('main')
                          setActiveScreen('menu')
                        }}
                        className="mt-8 rounded-[18px] border border-[#684244] bg-white px-6 py-3 text-[22px] font-bold text-[#684244] shadow-[0_4px_4px_rgba(0,0,0,0.2)] transition active:scale-95"
                      >
                        Перейти в меню
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-4">
                      {orderHistory.map((order) => (
                        <div key={order.id} className="rounded-[16px] bg-[#fff6e4] p-4 shadow-[0_3px_4px_rgba(0,0,0,0.16)]">
                          <p className="text-[18px] font-black text-black">{order.items}</p>
                          <p className="mt-2 text-[15px] text-[#777777]">{order.createdAt}</p>
                          <div className="mt-3 flex items-center justify-between text-[16px] font-bold text-[#684244]">
                            <span>{order.total} ₽</span>
                            <span>+{order.bonuses} Б</span>
                          </div>
                          <p className="mt-2 inline-flex rounded-full bg-[#ffead0] px-3 py-1 text-[14px] font-bold text-[#684244]">{order.status}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {profileView === 'favorites' && (
                <div className="rounded-[18px] bg-white p-4 shadow-[0_5px_4px_rgba(0,0,0,0.22)]">
                  <h2 className="text-[26px] font-black text-black">Избранное любимое</h2>
                  {favorites.length === 0 ? (
                    <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
                      <div className="text-[56px] leading-none text-[#8d8a80]">♡</div>
                      <p className="mt-4 text-[24px] font-bold text-[#777777]">У вас пока нет избранных позиций</p>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileView('main')
                          setActiveScreen('menu')
                        }}
                        className="mt-8 rounded-[18px] border border-[#684244] bg-white px-6 py-3 text-[22px] font-bold text-[#684244] shadow-[0_4px_4px_rgba(0,0,0,0.2)] transition active:scale-95"
                      >
                        Перейти в меню
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-4">
                      {favorites.map((item) => (
                        <div key={item.id} className="rounded-[16px] bg-[#fff6e4] p-4 shadow-[0_3px_4px_rgba(0,0,0,0.16)]">
                          <p className="text-[20px] font-black text-black">{item.name}</p>
                          <p className="mt-1 text-[15px] text-[#777777]">{item.description}</p>
                          <p className="mt-2 text-[17px] font-bold text-[#684244]">{item.price} ₽</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {profileView === 'gifts' && (
                <div className="rounded-[18px] bg-white p-4 shadow-[0_5px_4px_rgba(0,0,0,0.22)]">
                  <h2 className="text-[26px] font-black text-black">Подарки и сертификаты</h2>
                  <div className="mt-5 grid gap-4">
                    {['Подарочный сертификат 500 ₽', 'Подарочный сертификат 1000 ₽', 'Скидка 10% на следующий заказ', 'Бонусный подарок ко дню рождения'].map((gift) => (
                      <div key={gift} className="rounded-[16px] bg-[#fff6e4] p-4 shadow-[0_3px_4px_rgba(0,0,0,0.16)]">
                        <p className="text-[20px] font-black text-black">{gift}</p>
                        <span className="mt-3 inline-flex rounded-full bg-[#ffead0] px-3 py-1 text-[14px] font-bold text-[#684244]">Скоро доступно</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {profileView === 'main' && (
            <>
              <div className="mx-2 mt-8 rounded-[17px] bg-gradient-to-b from-[#6f452e] to-[#bd7b53] p-5 text-white shadow-[0_5px_4px_rgba(0,0,0,0.25)]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[16px] font-black uppercase tracking-wide text-white/75">Баланс бонусов</p>
                    <p className="mt-3 text-[42px] font-black leading-none">{bonusBalance} Б</p>
                  </div>
                  <div className="flex h-[54px] w-[54px] items-center justify-center rounded-[18px] bg-white/35 text-[#33251e]">
                    <svg width="31" height="31" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M16.8 3.8c3.5 3.5 3.2 9.6-.7 13.6-3.9 3.9-10.1 4.2-13.6.7-1-4.4.4-8.8 3.8-12.2 3.3-3.3 6.9-3.7 10.5-2.1Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M15.5 5.5c-.8 3-2.2 5.4-4.3 7.5-1.9 1.9-4 3.2-6.6 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between text-[14px] font-black">
                  <span>Уровень: <span className="text-[#ffb000]">{bonusLevel.name}</span></span>
                  <span className="text-white/80">{bonusLevel.next ? `${bonusLevel.next} Б` : 'MAX'}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/35">
                  <div className="h-full rounded-full bg-[#ffd23f]" style={{ width: `${Math.max(0, Math.min(bonusLevel.progress, 100))}%` }} />
                </div>
                <p className="mx-auto mt-8 max-w-[290px] text-center text-[15px] font-black leading-5 text-white/85">
                  {bonusLevel.hint}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-4 gap-3">
                <button type="button" onClick={() => setShowQR(true)} className="flex min-h-[88px] flex-col items-center justify-center rounded-[12px] bg-white px-1 text-center text-[13px] leading-4 text-black shadow-[0_4px_4px_rgba(0,0,0,0.25)] transition active:scale-95">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="mb-1 text-black" aria-hidden="true">
                    <path d="M4 4h6v6H4V4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                    <path d="M14 4h6v6h-6V4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                    <path d="M4 14h6v6H4v-6Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                    <path d="M14 14h2v2h-2v-2ZM18 14h2v2h-2v-2ZM14 18h2v2h-2v-2ZM18 18h2v2h-2v-2Z" fill="currentColor" />
                    <path d="M6.5 6.5h1v1h-1v-1ZM16.5 6.5h1v1h-1v-1ZM6.5 16.5h1v1h-1v-1Z" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                  <span>Мой QR<br />для оплаты</span>
                </button>
                <button type="button" onClick={() => setProfileView('history')} className="flex min-h-[88px] flex-col items-center justify-center rounded-[12px] bg-white px-1 text-center text-[13px] leading-4 text-black shadow-[0_4px_4px_rgba(0,0,0,0.25)] transition active:scale-95">
                  <span className="text-[32px] leading-8">↺</span>
                  <span>История<br />заказов</span>
                </button>
                <button type="button" onClick={() => setProfileView('favorites')} className="flex min-h-[88px] flex-col items-center justify-center rounded-[12px] bg-white px-1 text-center text-[13px] leading-4 text-black shadow-[0_4px_4px_rgba(0,0,0,0.25)] transition active:scale-95">
                  <span className="text-[32px] leading-8">♡</span>
                  <span>Избранное<br />любимое</span>
                </button>
                <button type="button" onClick={() => setProfileView('gifts')} className="flex min-h-[88px] flex-col items-center justify-center rounded-[12px] bg-white px-1 text-center text-[13px] leading-4 text-black shadow-[0_4px_4px_rgba(0,0,0,0.25)] transition active:scale-95">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="mb-1 text-black" aria-hidden="true">
                    <path d="M4 10h16v10H4V10Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                    <path d="M3 7h18v3H3V7Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                    <path d="M12 7v13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                    <path d="M12 7c-2.8 0-4.5-1-4.5-2.2C7.5 3.8 8.3 3 9.3 3 10.8 3 12 5 12 7Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                    <path d="M12 7c2.8 0 4.5-1 4.5-2.2 0-1-.8-1.8-1.8-1.8C13.2 3 12 5 12 7Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                  </svg>
                  <span>Подарки и<br />сертификаты</span>
                </button>
              </div>

              <div className="mt-16 rounded-[14px] border border-[#d6d6d6] bg-white px-2 py-3 shadow-[0_5px_4px_rgba(0,0,0,0.22)]">
                <h2 className="text-center text-[18px] font-black text-[#666666]">Ваши преимущества</h2>
                <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-6">
                  <div className="flex min-h-[94px] flex-col items-center justify-center rounded-[13px] bg-[#f3e3d2] px-3 text-center text-[16px] font-bold leading-5 text-[#64615d] shadow-[0_3px_4px_rgba(0,0,0,0.2)]">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" className="mb-2 text-[#69645f]" aria-hidden="true">
                      <path d="M7 9h8v5a4 4 0 0 1-4 4h0a4 4 0 0 1-4-4V9Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M15 10h1.5a2.5 2.5 0 0 1 0 5H15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      <path d="M6 20h11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      <path d="M9 4v2M12 4v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                    <span>День рождение - напиток в подарок</span>
                  </div>
                  <div className="flex min-h-[94px] flex-col items-center justify-center rounded-[13px] bg-[#f3e3d2] px-3 text-center text-[16px] font-bold leading-5 text-[#64615d] shadow-[0_3px_4px_rgba(0,0,0,0.2)]">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" className="mb-2 text-[#69645f]" aria-hidden="true">
                      <circle cx="8" cy="8" r="2.2" stroke="currentColor" strokeWidth="1.7" />
                      <circle cx="16" cy="16" r="2.2" stroke="currentColor" strokeWidth="1.7" />
                      <path d="M17 5 7 19" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                      <path d="M12 2.8 14.2 5l3.1-.2.7 3 2.5 1.8-1.3 2.8 1.3 2.8-2.5 1.8-.7 3-3.1-.2L12 21.2 9.8 19l-3.1.2-.7-3-2.5-1.8 1.3-2.8-1.3-2.8L6 7l.7-3 3.1.2L12 2.8Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                    </svg>
                    <span>Персональные скидки и предложения</span>
                  </div>
                  <div className="flex min-h-[94px] flex-col items-center justify-center rounded-[13px] bg-[#f3e3d2] px-3 text-center text-[16px] font-bold leading-5 text-[#64615d] shadow-[0_3px_4px_rgba(0,0,0,0.2)]">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" className="mb-2 text-[#69645f]" aria-hidden="true">
                      <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9L12 3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                    </svg>
                    <span>Бонусы за покупки и активности</span>
                  </div>
                  <div className="flex min-h-[94px] flex-col items-center justify-center rounded-[13px] bg-[#f3e3d2] px-3 text-center text-[16px] font-bold leading-5 text-[#64615d] shadow-[0_3px_4px_rgba(0,0,0,0.2)]">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" className="mb-2 text-[#69645f]" aria-hidden="true">
                      <path d="M12 2.8 14.2 5l3.1-.2.7 3 2.5 1.8-1.3 2.8 1.3 2.8-2.5 1.8-.7 3-3.1-.2L12 21.2 9.8 19l-3.1.2-.7-3-2.5-1.8 1.3-2.8-1.3-2.8L6 7l.7-3 3.1.2L12 2.8Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                      <path d="M8 12h8M8 12l2.5-2.5M8 12l2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>Ранний доступ к новинкам и акциям</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {userRole === 'owner' ? (
        <nav className="fixed bottom-0 left-1/2 z-30 grid h-[74px] w-full max-w-[444px] -translate-x-1/2 grid-cols-2 border-t border-[#eeeeee] bg-white px-16 pt-2">
          <button
            type="button"
            onClick={() => {
              setOwnerView('dashboard')
              setOwnerSettingsView('main')
              setActiveScreen('ownerDashboard')
            }}
            className={`flex flex-col items-center gap-1 text-[14px] font-bold transition active:scale-95 ${ownerView === 'dashboard' ? 'text-[#ffa800]' : 'text-[#777777]'}`}
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="4" y="4" width="7" height="7" rx="2" />
              <rect x="13" y="4" width="7" height="7" rx="2" transform="rotate(45 16.5 7.5)" />
              <rect x="4" y="13" width="7" height="7" rx="2" />
              <rect x="13" y="13" width="7" height="7" rx="2" />
            </svg>
            <span>Дашборд</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setOwnerView('settings')
              setOwnerSettingsView('main')
              setActiveScreen('ownerSettings')
            }}
            className={`flex flex-col items-center gap-1 text-[14px] font-bold transition active:scale-95 ${ownerView === 'settings' ? 'text-[#ffa800]' : 'text-[#777777]'}`}
          >
            <svg width="31" height="31" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 15.5A3.5 3.5 0 1 0 12 8a3.5 3.5 0 0 0 0 7.5Z" />
              <path d="M19.4 15a1.8 1.8 0 0 0 .36 1.98l.05.05a2.1 2.1 0 0 1-2.97 2.97l-.05-.05a1.8 1.8 0 0 0-1.98-.36 1.8 1.8 0 0 0-1.1 1.66V21a2.1 2.1 0 0 1-4.2 0v-.07a1.8 1.8 0 0 0-1.1-1.66 1.8 1.8 0 0 0-1.98.36l-.05.05a2.1 2.1 0 1 1-2.97-2.97l.05-.05A1.8 1.8 0 0 0 4.6 15a1.8 1.8 0 0 0-1.66-1.1H3a2.1 2.1 0 0 1 0-4.2h.07A1.8 1.8 0 0 0 4.73 8.6a1.8 1.8 0 0 0-.36-1.98l-.05-.05A2.1 2.1 0 1 1 7.29 3.6l.05.05a1.8 1.8 0 0 0 1.98.36A1.8 1.8 0 0 0 10.42 2.35V2.1a2.1 2.1 0 0 1 4.2 0v.07a1.8 1.8 0 0 0 1.1 1.66 1.8 1.8 0 0 0 1.98-.36l.05-.05a2.1 2.1 0 1 1 2.97 2.97l-.05.05a1.8 1.8 0 0 0-.36 1.98 1.8 1.8 0 0 0 1.66 1.1H22a2.1 2.1 0 0 1 0 4.2h-.07A1.8 1.8 0 0 0 19.4 15Z" />
            </svg>
            <span>Настройки</span>
          </button>
        </nav>
      ) : userRole === 'barista' ? (
        <nav className="fixed bottom-0 left-1/2 z-30 flex h-[74px] w-full max-w-[444px] -translate-x-1/2 items-center justify-center border-t border-[#eeeeee] bg-white pt-2">
          <button
            type="button"
            onClick={() => setActiveScreen('barista')}
            className="flex flex-col items-center gap-1 text-[14px] font-bold text-[#ffa800] transition active:scale-95"
          >
            <span className="text-[31px] leading-none">🧾</span>
            <span>Заказы</span>
          </button>
        </nav>
      ) : (
        <BottomNavigation active={activeScreen} onNavigate={(screen) => {
          setUserRole('guest')
          setProfileView('main')
          setActiveScreen(screen)
        }} />
      )}

      {showQR && <QRModal qrImage={qrImage} qrCode={qrCode} onClose={() => setShowQR(false)} />}

      {showOwnerPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-7">
          <div className="relative w-full max-w-[390px] rounded-[28px] bg-white px-6 pb-8 pt-8 text-center shadow-2xl">
            <h2 className="text-[26px] font-black leading-none text-black">Вход владельца</h2>
            <p className="mt-3 text-[16px] font-bold leading-5 text-[#666666]">Введите пароль для доступа</p>

            <input
              type="password"
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              placeholder="Пароль"
              className="mt-6 w-full rounded-[12px] border border-[#d7d7d7] bg-[#f8f8f8] px-4 py-3 text-[18px] text-black placeholder:text-[#999999] focus:outline-none focus:border-[#ffa800]"
              maxLength={4}
            />

            {ownerAuthError && (
              <p className="mt-3 text-[14px] font-bold text-[#ea4335]">{ownerAuthError}</p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleOwnerPasswordCancel}
                className="flex-1 rounded-[18px] border border-[#d7d7d7] bg-white py-3 text-[18px] font-bold text-[#666666] shadow-[0_3px_4px_rgba(0,0,0,0.15)] transition active:scale-95"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={handleOwnerPasswordSubmit}
                className="flex-1 rounded-[18px] bg-[#ffa800] py-3 text-[18px] font-bold text-white shadow-[0_3px_4px_rgba(0,0,0,0.25)] transition active:scale-95"
              >
                Войти
              </button>
            </div>
          </div>
        </div>
      )}
      {showBaristaPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-7">
          <div className="relative w-full max-w-[390px] rounded-[28px] bg-white px-6 pb-8 pt-8 text-center shadow-2xl">
            <h2 className="text-[26px] font-black leading-none text-black">Вход бариста</h2>
            <p className="mt-3 text-[16px] font-bold leading-5 text-[#666666]">Введите пароль для доступа</p>

            <input
              type="password"
              value={baristaPassword}
              onChange={(e) => setBaristaPassword(e.target.value)}
              placeholder="Пароль"
              className="mt-6 w-full rounded-[12px] border border-[#d7d7d7] bg-[#f8f8f8] px-4 py-3 text-[18px] text-black placeholder:text-[#999999] focus:outline-none focus:border-[#ffa800]"
              maxLength={4}
            />

            {baristaAuthError && (
              <p className="mt-3 text-[14px] font-bold text-[#ea4335]">{baristaAuthError}</p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleBaristaPasswordCancel}
                className="flex-1 rounded-[18px] border border-[#d7d7d7] bg-white py-3 text-[18px] font-bold text-[#666666] shadow-[0_3px_4px_rgba(0,0,0,0.15)] transition active:scale-95"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={handleBaristaPasswordSubmit}
                className="flex-1 rounded-[18px] bg-[#ffa800] py-3 text-[18px] font-bold text-white shadow-[0_3px_4px_rgba(0,0,0,0.25)] transition active:scale-95"
              >
                Войти
              </button>
            </div>
          </div>
        </div>
      )}
      <style jsx global>{`
        @keyframes confetti-burst {
          0% {
            opacity: 1;
            transform: rotate(var(--angle, 0deg)) translateX(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: rotate(var(--angle, 0deg)) translateX(var(--distance, 200px)) scale(0.3);
          }
        }
        @keyframes confetti-fall {
          0% {
            opacity: 1;
            transform: translateY(0) rotate(var(--rotation, 0deg));
          }
          100% {
            opacity: 0;
            transform: translateY(400px) rotate(var(--rotation, 0deg));
          }
        }
      `}</style>
    </main>
  )
}