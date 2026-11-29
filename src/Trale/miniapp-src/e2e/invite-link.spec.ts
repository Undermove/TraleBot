import { test, expect } from '@playwright/test'
import { openProfileApp, referralOffer } from './profile.setup'

// Ссылка поддержки https://t.me/trale_bot/app?startapp=invite (и ?screen=invite у кнопки бота) открывает профиль,
// прокрученный к «Позови друга», с раскрытой карточкой. Экран низкий, чтобы без прокрутки карточку не было видно.

test.use({ viewport: { width: 375, height: 420 } })

const card = (page: import('@playwright/test').Page) => page.getByTestId('referral-card')

test('startapp=invite: профиль, карточка приглашения в кадре и раскрыта', async ({ page }) => {
  await openProfileApp(page, { startParam: 'invite', stayOnEntry: true })
  await expect(card(page)).toBeVisible()
  await expect(page.getByTestId('referral-toggle')).toHaveAttribute('aria-expanded', 'true')
  await expect(card(page).getByRole('button', { name: /Позвать/ })).toBeInViewport()
  // Экран прокручен к карточке, а не просто открыт сверху.
  await expect.poll(() => page.evaluate(() => window.scrollY || document.documentElement.scrollTop || document.body.scrollTop)).toBeGreaterThan(0)
  await expect(card(page)).toHaveAttribute('data-focus', 'true')
  // Подсветка короткая и гаснет сама.
  await expect(card(page)).toHaveAttribute('data-focus', 'false', { timeout: 4000 })
})

test('?screen=invite открывает то же место', async ({ page }) => {
  await openProfileApp(page, { query: '&screen=invite', stayOnEntry: true })
  await expect(page.getByTestId('referral-toggle')).toHaveAttribute('aria-expanded', 'true')
  await expect(card(page).getByRole('button', { name: /Позвать/ })).toBeInViewport()
  // Параметр съеден: обновление страницы не тащит в профиль снова.
  expect(new URL(page.url()).searchParams.get('screen')).toBeNull()
})

test('без ссылки карточка в профиле свёрнута, как раньше', async ({ page }) => {
  await openProfileApp(page)
  await expect(card(page)).toBeVisible()
  await expect(page.getByTestId('referral-toggle')).toHaveAttribute('aria-expanded', 'false')
  await expect(card(page)).toHaveAttribute('data-focus', 'false')
})

test('карточки нет (лимит друзей исчерпан) — ссылка всё равно открывает профиль', async ({ page }) => {
  await openProfileApp(page, { startParam: 'invite_support', stayOnEntry: true, offer: { ...referralOffer('trial'), capReached: true } })
  await expect(page.getByText('активность · 35 дней')).toBeVisible()
  await expect(card(page)).toHaveCount(0)
})
