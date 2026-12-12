import { test, expect, type Page, type Route } from '@playwright/test'

// tralebot.com/pay — paying by a Russian (rubles, СБП) or a Georgian (lari, IBAN) card on the plain web (screens/PayScreen.tsx, backend PayController).
// The /api/pay/* surface is mocked; the Telegram Login Widget script is blocked (it only works on tralebot.com).

const plans = [
  { plan: 'Month', title: '1 месяц', currency: 'RUB', price: 199, regularPrice: 299 },
  { plan: 'Quarter', title: '3 месяца', currency: 'RUB', price: 449, regularPrice: 649 },
  { plan: 'HalfYear', title: '6 месяцев', currency: 'RUB', price: 799, regularPrice: 1190 },
  { plan: 'Year', title: '1 год', currency: 'RUB', price: 1490, regularPrice: 2190 },
]

const gelPlans = [
  { plan: 'Month', title: '1 месяц', currency: 'GEL', price: 7, regularPrice: 10 },
  { plan: 'Quarter', title: '3 месяца', currency: 'GEL', price: 15, regularPrice: 22 },
  { plan: 'HalfYear', title: '6 месяцев', currency: 'GEL', price: 27, regularPrice: 40 },
  { plan: 'Year', title: '1 год', currency: 'GEL', price: 50, regularPrice: 75 },
]

const base = {
  available: true,
  botUsername: 'trale_bot',
  currencies: ['RUB'],
  plans,
  oldPrices: true,
  session: null,
  knownUser: false,
  request: null,
  transfer: null,
  transferGel: null,
  proUntilUtc: null,
  isLifetime: false,
}

const loggedIn = { ...base, session: { name: 'Анна', username: 'anna' }, knownUser: true }
const transfer = { phone: '+7 900 000-00-00', bank: 'Т-Банк', recipient: 'Дмитрий А.' }
const pending = {
  ...loggedIn,
  transfer,
  request: { id: 'r1', plan: 'Year', planTitle: '1 год', currency: 'RUB', amount: '1490,37', status: 'pending', receiptSent: false },
}

const transferGel = { iban: 'GE29TB0000000000000001', bank: 'TBC Bank', recipient: 'Dmitrii A.' }
const both = { ...loggedIn, currencies: ['RUB', 'GEL'], plans: [...plans, ...gelPlans] }
const pendingGel = {
  ...both,
  transfer,
  transferGel,
  request: { id: 'r2', plan: 'Year', planTitle: '1 год', currency: 'GEL', amount: '50,37', status: 'pending', receiptSent: false },
}

const shots = process.env.PAY_SHOTS_DIR

async function shot(page: Page, name: string) {
  if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true })
}

async function mock(page: Page, initial: object, handlers: Record<string, (route: Route) => object | Promise<object>> = {}) {
  await page.route('https://telegram.org/**', (r) => r.abort())
  await page.route('**/api/miniapp/**', (r) => r.fulfill({ status: 401, json: {} }))
  await page.route('**/api/pay/**', async (route) => {
    const path = new URL(route.request().url()).pathname
    const handler = handlers[path]
    if (handler) return route.fulfill({ json: await handler(route) })
    return route.fulfill({ json: initial })
  })
}

test('switched off — the page says paying by card is unavailable', async ({ page }) => {
  await mock(page, { ...base, available: false, plans: [] })
  await page.goto('/pay')
  await expect(page.getByText('Оплата картой временно недоступна')).toBeVisible()
  await shot(page, '0-unavailable')
})

test('not logged in — «Войти через Telegram»', async ({ page }) => {
  await mock(page, base)
  await page.goto('/pay')
  await expect(page.getByRole('heading', { name: 'Войти через Telegram' })).toBeVisible()
  await shot(page, '1-login')
})

test('a stranger is sent to the bot first', async ({ page }) => {
  await mock(page, { ...base, session: { name: 'Аноним', username: null }, knownUser: false })
  await page.goto('/pay')
  await expect(page.getByRole('heading', { name: 'Сначала откройте @trale_bot' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Открыть @trale_bot' })).toHaveAttribute('href', 'https://t.me/trale_bot?start=pay')
})

test('pick a plan, transfer the exact sum, upload the receipt', async ({ page }) => {
  let requested: unknown = null
  let uploaded = false
  await mock(page, loggedIn, {
    '/api/pay/request': (route) => { requested = route.request().postDataJSON(); return pending },
    '/api/pay/receipt': () => { uploaded = true; return { ...pending, request: { ...pending.request, receiptSent: true } } },
  })
  await page.goto('/pay')

  await expect(page.getByRole('heading', { name: 'Выберите тариф' })).toBeVisible()
  // Old prices for this person: the raised one is crossed out.
  await expect(page.getByRole('radio', { name: /1 год/ })).toContainText('2 190 ₽')
  await expect(page.getByRole('radio', { name: /1 год/ })).toContainText('1 490 ₽')
  await shot(page, '2-plans')

  await page.getByRole('radio', { name: /1 год/ }).click()
  await page.getByRole('button', { name: 'Дальше' }).click()
  expect(requested).toEqual({ plan: 'Year', currency: 'RUB' })

  await expect(page.getByText('Переведите 1490,37 ₽ по СБП на номер +7 900 000-00-00 (банк Т-Банк, получатель Дмитрий А.)')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Скопировать' })).toHaveCount(2)
  await shot(page, '3-transfer')

  await page.getByTestId('receipt-input').setInputFiles({ name: 'receipt.png', mimeType: 'image/png', buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]) })
  await expect(page.getByRole('heading', { name: 'Чек получен' })).toBeVisible()
  await expect(page.getByText('Включим доступ в течение нескольких часов — сообщение придёт в бот.')).toBeVisible()
  expect(uploaded).toBe(true)
  await shot(page, '4-receipt-sent')
})

test('a PDF over 1 MB is refused before upload, with a hint to send a screenshot', async ({ page }) => {
  let uploaded = false
  await mock(page, pending, { '/api/pay/receipt': () => { uploaded = true; return pending } })
  await page.goto('/pay')
  await page.getByTestId('receipt-input').setInputFiles({ name: 'big.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(1024 * 1024) })
  await expect(page.getByRole('alert')).toContainText('скриншот')
  expect(uploaded).toBe(false)
})

test('a big screenshot is shrunk below 1 MB before upload', async ({ page }) => {
  await mock(page, pending, { '/api/pay/receipt': () => pending })
  let sentBytes = -1
  await page.route('**/api/pay/receipt', async (route) => {
    sentBytes = route.request().postDataBuffer()?.length ?? -1
    await route.fulfill({ json: pending })
  })
  await page.goto('/pay')
  // A noisy 2400×4000 PNG — several MB, like a phone screenshot of a long receipt.
  await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 2400; c.height = 4000
    const ctx = c.getContext('2d')!
    const img = ctx.createImageData(c.width, c.height)
    for (let i = 0; i < img.data.length; i++) img.data[i] = (i % 4 === 3) ? 255 : (Math.random() * 255) | 0
    ctx.putImageData(img, 0, 0)
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/png'))
    const input = document.querySelector('[data-testid="receipt-input"]') as HTMLInputElement
    const dt = new DataTransfer(); dt.items.add(new File([blob], 'shot.png', { type: 'image/png' }))
    input.files = dt.files
    input.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await expect.poll(() => sentBytes, { timeout: 15000 }).toBeGreaterThan(0)
  expect(sentBytes).toBeLessThan(1024 * 1024)
})

test('inside Telegram /pay is the app, not the card page', async ({ page }) => {
  await page.addInitScript(() => {
    ;(window as any).Telegram = { WebApp: { initData: 'user=%7B%22id%22%3A1%7D' } }
  })
  let payCalled = false
  // The real script would replace the stub above (it reads initData from the address Telegram opens).
  await page.route('https://telegram.org/**', (r) => r.abort())
  await page.route('**/api/**', (r) => r.fulfill({ status: 500, json: {} }))
  await page.route('**/api/pay/**', (r) => { payCalled = true; return r.fulfill({ json: base }) })
  await page.goto('/pay')
  await page.waitForTimeout(500)
  await expect(page.getByText('Оплата картой')).toHaveCount(0)
  expect(payCalled).toBe(false)
})

test('only rubles on — no choice of card, plans in rubles', async ({ page }) => {
  await mock(page, loggedIn)
  await page.goto('/pay')
  await expect(page.getByRole('heading', { name: 'Выберите тариф' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Какой картой платите' })).toHaveCount(0)
  await expect(page.getByRole('radio', { name: /1 год/ })).toContainText('1 490 ₽')
})

test('a Georgian card: pick lari, transfer by IBAN, upload the receipt', async ({ page }) => {
  let requested: unknown = null
  await mock(page, both, {
    '/api/pay/request': (route) => { requested = route.request().postDataJSON(); return pendingGel },
    '/api/pay/receipt': () => ({ ...pendingGel, request: { ...pendingGel.request, receiptSent: true } }),
  })
  await page.goto('/pay')

  await expect(page.getByRole('heading', { name: 'Какой картой платите' })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Российская карта (СБП)' })).toHaveAttribute('aria-checked', 'true')
  await page.getByRole('radio', { name: 'Грузинская карта (₾)' }).click()
  await expect(page.getByRole('radio', { name: /1 год/ })).toContainText('75 ₾')
  await expect(page.getByRole('radio', { name: /1 год/ })).toContainText('50 ₾')
  await shot(page, '5-gel-plans')

  await page.getByRole('radio', { name: /1 год/ }).click()
  await page.getByRole('button', { name: 'Дальше' }).click()
  expect(requested).toEqual({ plan: 'Year', currency: 'GEL' })

  await expect(page.getByText('Переведите 50,37 ₾ на счёт GE29TB0000000000000001 (банк TBC Bank, получатель Dmitrii A.)')).toBeVisible()
  await expect(page.getByText(/Сумма с тетри/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Скопировать' })).toHaveCount(3)
  await expect(page.getByRole('button', { name: 'Сменить тариф или карту' })).toBeVisible()
  await shot(page, '6-gel-transfer')

  await page.getByTestId('receipt-input').setInputFiles({ name: 'receipt.png', mimeType: 'image/png', buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]) })
  await expect(page.getByRole('heading', { name: 'Чек получен' })).toBeVisible()
  await expect(page.getByText('1 год · 50,37 ₾')).toBeVisible()
})

test('?card=ge opens on the Georgian card', async ({ page }) => {
  await mock(page, both)
  await page.goto('/pay?card=ge')
  await expect(page.getByRole('radio', { name: 'Грузинская карта (₾)' })).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByRole('radio', { name: /1 месяц/ })).toContainText('7 ₾')
})

test('during «Подари грузинский» Pro can be paid as a gift; once approved the page shows the link', async ({ page }) => {
  const giftState = {
    ...loggedIn,
    giftPlans: [
      { plan: 'HalfYear', title: '6 месяцев', currency: 'RUB', price: 990 },
      { plan: 'Year', title: '1 год', currency: 'RUB', price: 1790 },
    ],
    giftPromo: { endsAtUtc: '2027-01-07T20:00:00Z', newYearUtc: '2026-12-31T20:00:00Z', canOpenAtNewYear: true },
  }
  let requested: unknown = null
  await mock(page, giftState, {
    '/api/pay/request': (route) => {
      requested = route.request().postDataJSON()
      return { ...giftState, transfer, request: { id: 'r3', plan: 'Year', planTitle: '1 год', currency: 'RUB', amount: '1790,37', status: 'pending', receiptSent: false, isGift: true } }
    },
  })
  await page.goto('/pay')

  await page.getByTestId('pay-for-gift').click()
  await expect(page.getByRole('radio', { name: /1 год/ })).toContainText('1 790 ₽')
  await expect(page.getByRole('radio', { name: /6 месяцев/ })).toContainText('990 ₽')
  await page.getByTestId('pay-gift-wish').fill('С Новым годом!')
  await page.getByTestId('pay-gift-newyear').check()
  await shot(page, '6-gift-plans')
  await page.getByRole('button', { name: 'Дальше' }).click()
  expect(requested).toEqual({ plan: 'Year', currency: 'RUB', gift: true, wish: 'С Новым годом!', openAtNewYear: true })
  await expect(page.getByText(/Переведите 1790,37 ₽/)).toBeVisible()

  await page.unrouteAll({ behavior: 'ignoreErrors' })
  await mock(page, { ...giftState, request: { id: 'r3', plan: 'Year', planTitle: '1 год', currency: 'RUB', amount: '1790,37', status: 'approved', receiptSent: true, isGift: true, giftLink: 'https://t.me/trale_bot?start=gift_AB3K9MZQ' } })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Подарок оплачен' })).toBeVisible()
  await expect(page.getByTestId('pay-gift-link')).toContainText('https://t.me/trale_bot?start=gift_AB3K9MZQ')
  await shot(page, '7-gift-approved')
})
