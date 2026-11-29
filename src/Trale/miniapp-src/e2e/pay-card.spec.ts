import { test, expect, type Page, type Route } from '@playwright/test'

// tralebot.com/pay — paying by a Russian card on the plain web (screens/PayScreen.tsx, backend PayController).
// The /api/pay/* surface is mocked; the Telegram Login Widget script is blocked (it only works on tralebot.com).

const plans = [
  { plan: 'Month', title: '1 месяц', priceRub: 199, regularPriceRub: 299 },
  { plan: 'Quarter', title: '3 месяца', priceRub: 449, regularPriceRub: 649 },
  { plan: 'HalfYear', title: '6 месяцев', priceRub: 799, regularPriceRub: 1190 },
  { plan: 'Year', title: '1 год', priceRub: 1490, regularPriceRub: 2190 },
]

const base = {
  available: true,
  botUsername: 'trale_bot',
  plans,
  oldPrices: true,
  session: null,
  knownUser: false,
  request: null,
  transfer: null,
  proUntilUtc: null,
  isLifetime: false,
}

const loggedIn = { ...base, session: { name: 'Анна', username: 'anna' }, knownUser: true }
const transfer = { phone: '+7 900 000-00-00', bank: 'Т-Банк', recipient: 'Дмитрий А.' }
const pending = {
  ...loggedIn,
  transfer,
  request: { id: 'r1', plan: 'Year', planTitle: '1 год', amount: '1490,37', status: 'pending', receiptSent: false },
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
  expect(requested).toEqual({ plan: 'Year' })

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
  await expect(page.getByText('Оплата российской картой')).toHaveCount(0)
  expect(payCalled).toBe(false)
})
