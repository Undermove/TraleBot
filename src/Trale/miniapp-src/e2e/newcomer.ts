import { expect, type Page } from '@playwright/test'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { ALPHABET_LESSONS, lessonInfo } from '../src/alphabet/lessons'
import { lessonLetters } from '../src/alphabet/games/logic'

// Путь новичка от первого открытия: сервер-заглушка помнит пройденные уроки (как настоящий), вопросы уроков —
// настоящие. Общие шаги для newcomer-path.spec.ts.

const lessonFile = (n: number) => JSON.parse(readFileSync(resolve(process.cwd(), `../Lessons/GeorgianAlphabetProgressive/questions${n === 1 ? '' : n}.json`), 'utf8'))
export const questions = (n: number) => lessonFile(n).questions.map((q: any) => ({
  id: q.id, lemma: q.lemma, question: q.question, options: q.options, answerIndex: q.answer_index, explanation: q.explanation
}))

export const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [
    {
      id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: '33 буквы',
      lessons: ALPHABET_LESSONS.map(l => ({ id: l.id, title: `Урок ${l.id}`, short: `L${l.id}`, theory: { title: `Урок ${l.id}`, goal: 'g', blocks: [] } }))
    },
    {
      id: 'intro', title: 'Знакомство', emoji: '', description: 'Первые фразы',
      lessons: [{ id: 1, title: 'Привет', short: 'I1', theory: { title: 'Привет', goal: 'g', blocks: [] } }]
    }
  ]
}

const GIFT = {
  day: '2026-11-20', streak: 0, odds: [0.565, 0.292, 0.115, 0.028], guaranteedIn: 7, freezes: 0, boostToday: false,
  burnsAtUtc: null, invite: { link: 'https://t.me/TraleBot?start=ref_123456', friendDays: 60, myDays: 7 },
  canGetDays: true, firstGiftDays: 3,
  boxes: [
    { box: 0, ready: false, opened: false, rarity: null, prize: null, days: null },
    { box: 1, ready: false, opened: false, rarity: null, prize: null, days: null }
  ]
}

export interface Server {
  /** Пройденные уроки по модулям — как их помнит сервер. */
  done: Record<string, number[]>
  lessonEvents: any[]
  appEvents: any[]
  requests: string[]
}

/** Заглушка сервера: новичок (уровня нет) или тот, у кого уже пройдены уроки `done`. */
export async function setupServer(page: Page, { done = {} as Record<string, number[]>, level = null as string | null, startParam = '' } = {}): Promise<Server> {
  const server: Server = { done: JSON.parse(JSON.stringify(done)), lessonEvents: [], appEvents: [], requests: [] }
  let userLevel = level
  await page.addInitScript((startParam) => {
    ;(window as any).Telegram = { WebApp: {
      initData: 'user=%7B%22id%22%3A123456%7D',
      initDataUnsafe: startParam ? { start_param: startParam } : {},
      BackButton: { show: () => {}, hide: () => {}, onClick: () => {}, offClick: () => {} },
      MainButton: { show: () => {}, hide: () => {} },
      HapticFeedback: { impactOccurred: () => {}, notificationOccurred: () => {}, selectionChanged: () => {} },
      openTelegramLink: () => {}
    } }
    ;(window as any).__lessonEventsOn = true
    ;(window as any).__appEventsOn = true
    try { localStorage.setItem('bombora_kani_reveal_shown', '1') } catch {}
  }, startParam)
  const progress = () => {
    const lessons = Object.values(server.done).reduce((n, l) => n + l.length, 0)
    return { xp: lessons * 15, streak: lessons ? 1 : 0, lastPlayedAtUtc: null, completedLessons: server.done, xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null }
  }
  await page.route('https://telegram.org/**', r => r.fulfill({ body: '', contentType: 'text/javascript' }))
  await page.route('**/api/miniapp/**', (route: any) => {
    const req = route.request()
    const path = decodeURIComponent(new URL(req.url()).pathname).replace('/api/miniapp/', '')
    server.requests.push(`${req.method()} ${path}`)
    if (path === 'content') return route.fulfill({ json: catalog })
    if (path === 'me') return route.fulfill({ json: { authenticated: true, isPro: false, isTrialActive: true, trialDaysLeft: 7, level: userLevel, vocabularyCount: 0, uiHintsSeen: [], progress: progress() } })
    if (path === 'level') { userLevel = req.postDataJSON()?.level ?? 'beginner'; return route.fulfill({ json: {} }) }
    if (path === 'events') { server.lessonEvents.push(...req.postDataJSON().events); return route.fulfill({ status: 204 }) }
    if (path === 'app-events') { server.appEvents.push(...req.postDataJSON().events); return route.fulfill({ status: 204 }) }
    const q = path.match(/^modules\/alphabet-progressive\/lessons\/(\d+)\/questions$/)
    if (q) return route.fulfill({ json: questions(Number(q[1])) })
    if (path === 'progress/answer') return route.fulfill({ json: { xpEarned: 1, progress: progress() } })
    if (path === 'progress/lesson-complete') {
      const { moduleId, lessonId } = req.postDataJSON()
      server.done[moduleId] = [...new Set([...(server.done[moduleId] ?? []), lessonId])]
      return route.fulfill({ json: { xpEarned: 15, progress: progress() } })
    }
    if (path === 'vocabulary/alphabet-words') return route.fulfill({ json: { words: [{ word: 'და', translation: 'и', added: true }, { word: 'არა', translation: 'нет', added: true }, { word: 'რა', translation: 'что', added: true }], added: 3 } })
    if (path === 'daily-task') return route.fulfill({ status: 404, json: {} })
    if (path === 'daily-gift') return route.fulfill({ json: GIFT })
    if (path.startsWith('activity-days')) return route.fulfill({ json: { dates: [] } })
    if (path === 'vocabulary') return route.fulfill({ json: { items: [], verbs: [], starterItems: [] } })
    return route.fulfill({ status: 204 })
  })
  return server
}

async function tryEach(page: Page, testId: string, solved: () => Promise<boolean>) {
  const items = page.getByTestId(testId)
  for (let i = 0; i < await items.count(); i++) {
    if (await solved()) return
    await items.nth(i).click({ force: true }).catch(() => {})
    await page.waitForTimeout(160)
  }
}

/** Игры урока алфавита до проверки (уроки букв и первые уроки слов): каждую сцену проходим настоящими тапами. */
export async function playGames(page: Page, onScene?: (name: string) => Promise<void>) {
  const seen = new Set<string>()
  const scene = async (name: string) => { if (!seen.has(name)) { seen.add(name); await onScene?.(name) } }
  for (let guard = 0; guard < 40; guard++) {
    await page.waitForTimeout(250)
    if (await page.getByTestId('intro-skip').isVisible().catch(() => false)) {
      await page.waitForTimeout(400)
      await scene('letter-intro')
      await page.getByTestId('intro-skip').click()
      await page.getByRole('button', { name: 'дальше →' }).click()
      continue
    }
    // Буква из знакомства (ა) — короткое «вспомним»: сразу подпись и «дальше».
    if (await page.getByText('Вспомним букву').isVisible().catch(() => false)) {
      await page.waitForTimeout(400)
      await scene('letter-recap')
      await page.getByRole('button', { name: 'дальше →' }).click()
      continue
    }
    if (await page.getByTestId('catch').isVisible().catch(() => false)) {
      await page.waitForTimeout(600)
      await scene('catch')
      const targets = page.locator('[data-testid="catch-bubble"][data-target="yes"]:not([disabled])')
      while (await targets.count()) { await targets.first().dispatchEvent('pointerdown'); await page.waitForTimeout(120) }
      await page.waitForTimeout(600)
      continue
    }
    if (await page.getByTestId('pairs').isVisible().catch(() => false)) {
      await scene('pairs')
      for (const pair of ['p0', 'p1', 'p2']) {
        const cards = page.locator(`[data-testid="pair-card"][data-pair="${pair}"]`)
        await cards.nth(0).click()
        await cards.nth(1).click(); await page.waitForTimeout(450)
      }
      await page.waitForTimeout(1300)
      continue
    }
    if (await page.getByTestId('word-intro').isVisible().catch(() => false)) {
      await page.waitForTimeout(500)
      await scene('new-word')
      const tiles = page.getByTestId('word-tile')
      const n = await tiles.count()
      for (let i = 0; i < n; i++) await tiles.nth(i).dispatchEvent('pointerdown', { pointerId: 1, isPrimary: true })
      await expect(page.getByTestId('word-intro')).toHaveAttribute('data-phase', 'meaning', { timeout: 4000 })
      await page.waitForTimeout(900)
      await scene('new-word-meaning')
      await page.getByRole('button', { name: 'в словарь →' }).click()
      await page.waitForTimeout(700)
      continue
    }
    if (await page.getByText('Преврати слово в грузинское').isVisible().catch(() => false)) {
      await scene('morph')
      while (await page.getByTestId('morph-choice').first().isVisible().catch(() => false)) {
        const turned = () => page.locator('[data-testid^="morph-tile-"][data-turned="yes"]').count()
        const before = await turned()
        await tryEach(page, 'morph-choice', async () => (await turned()) > before || await page.getByTestId('morph-meaning').isVisible())
        if (await page.getByTestId('morph-meaning').isVisible()) {
          await page.waitForTimeout(500)
          await page.getByRole('button', { name: /следующее слово|дальше/ }).click()
        }
      }
      continue
    }
    if (await page.getByText('Собери грузинское слово').isVisible().catch(() => false)) {
      await scene('assemble')
      for (let round = 0; round < 2; round++) {
        const slots = await page.getByTestId('assemble-slot').count()
        for (let s = 0; s < slots; s++) {
          const filled = () => page.locator('[data-testid="assemble-slot"] span').count()
          const before = await filled()
          await tryEach(page, 'assemble-tile', async () => (await filled()) > before)
          await page.waitForTimeout(350)
        }
        await page.waitForTimeout(500)
        await page.getByRole('button', { name: /следующее слово|дальше/ }).click()
      }
      continue
    }
    if (await page.getByTestId('dialogue').isVisible().catch(() => false)) {
      await scene('dialogue')
      while (await page.getByTestId('dialogue-choice').first().isVisible().catch(() => false)) {
        const before = await page.getByTestId('dialogue-meaning').count()
        await tryEach(page, 'dialogue-choice', async () => (await page.getByTestId('dialogue-meaning').count()) > before)
        await page.waitForTimeout(1500)
        if (await page.getByRole('button', { name: 'дальше →' }).isVisible().catch(() => false)) break
      }
      await page.getByRole('button', { name: 'дальше →' }).click()
      continue
    }
    if (await page.getByTestId('word-list').isVisible().catch(() => false)) {
      await scene('word-list')
      await page.getByRole('button', { name: 'дальше →' }).click()
      continue
    }
    return
  }
}

function examOf(lesson: number) {
  const all = questions(lesson)
  const info = lessonInfo(lesson)
  if (info.kind === 'words') return all.slice(-4)
  return lessonLetters(info.stage).map(l => all.filter((q: any) => q.lemma === l).pop()).filter(Boolean)
}

/** Короткая проверка урока — отвечаем верно. */
export async function exam(page: Page, lesson: number) {
  for (const q of examOf(lesson)) {
    await expect(page.getByText(q.question)).toBeVisible()
    await page.getByRole('button', { name: new RegExp(`^[a-z]\\s*${q.options[q.answerIndex].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).click()
    await page.getByRole('button', { name: 'проверить' }).click()
    await page.getByRole('button', { name: /дальше →|итог →/ }).click()
  }
}

/** Отправить накопленные события (трекер шлёт пачку при уходе со страницы). */
export async function flushEvents(page: Page) {
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  await page.waitForTimeout(300)
}
