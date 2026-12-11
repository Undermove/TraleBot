import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

// «Что мешает заниматься чаще?» — одна карточка на экране итога засчитанного урока. Кому и когда её показать,
// решает сервер (тем, кто занимался в 2+ дня за две недели, один раз на человека, показ он запоминает);
// клиент только показывает и отправляет ответ.

test.use({ viewport: { width: 390, height: 844 } })

const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [{
    id: 'postpositions', title: 'Постпозиции', emoji: '', description: 'Послелоги',
    lessons: [{ id: 1, title: 'Урок 1', short: 'L1', theory: { title: 'Постпозиции', goal: 'g', blocks: [{ type: 'paragraph', text: '-ში = в' }] } }]
  }]
}

const question = [{
  id: 'q1', questionType: 'multiple-choice', question: 'Как сказать «в доме»?', options: ['სახლში', 'სახლზე', 'სახლთან'],
  answerIndex: 0, explanation: '-ში — внутри', lemma: 'სახლი'
}]

const progress = { xp: 120, streak: 2, lastPlayedAtUtc: null, xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null, completedLessons: { postpositions: [1] } }

interface Server { eligible: boolean; shown: boolean; offers: number; answers: { id: string; option: string; text: string | null }[] }

async function setup(page: Page, eligible = true): Promise<Server> {
  const srv: Server = { eligible, shown: false, offers: 0, answers: [] }
  await page.addInitScript(() => { try { localStorage.setItem('bombora_kani_reveal_shown', '1') } catch {} })
  await page.route('https://telegram.org/**', r => r.fulfill({ body: '', contentType: 'text/javascript' }))
  await page.route('**/api/miniapp/app-events', r => r.fulfill({ status: 204 }))
  await page.route('**/api/miniapp/events', r => r.fulfill({ status: 204 }))
  await page.route('**/api/miniapp/content', r => r.fulfill({ json: catalog }))
  await page.route('**/api/miniapp/me', r => r.fulfill({ json: {
    authenticated: true, level: 'beginner', isPro: true, hasAccess: true, isTrialActive: false, trialDaysLeft: 0, vocabularyCount: 1, progress
  } }))
  await page.route('**/api/miniapp/activity-days*', r => r.fulfill({ json: { dates: [] } }))
  await page.route('**/api/miniapp/daily-task', r => r.fulfill({ status: 404, json: {} }))
  await page.route('**/api/miniapp/vocabulary', r => r.fulfill({ json: { items: [], verbs: [], starterItems: [] } }))
  await page.route('**/api/miniapp/plans', r => r.fulfill({ json: { plans: [] } }))
  await page.route('**/api/miniapp/modules/postpositions/lessons/1/questions', r => r.fulfill({ json: question }))
  await page.route('**/api/miniapp/progress/answer', r => r.fulfill({ json: { xpEarned: 1, progress } }))
  await page.route('**/api/miniapp/progress/lesson-complete', r => r.fulfill({ json: { xpEarned: 20, progress } }))
  await page.route('**/api/miniapp/feedback/study-question', r => {
    srv.offers++
    const show = srv.eligible && !srv.shown
    if (show) srv.shown = true
    return r.fulfill({ json: { show, id: show ? 'question-1' : null } })
  })
  await page.route('**/api/miniapp/feedback/study-answer', r => {
    srv.answers.push(r.request().postDataJSON())
    return r.fulfill({ json: { ok: true } })
  })
  return srv
}

/** Урок из одного вопроса, отвеченного верно, — до экрана итога. */
async function passLesson(page: Page) {
  await page.goto('/?moduleId=postpositions&lessonId=1&playwright=1')
  await page.getByRole('button', { name: 'სახლში' }).click()
  await page.getByRole('button', { name: /проверить/i }).click()
  await page.getByRole('button', { name: /итог/i }).click()
  await expect(page.getByText('страница 1 закрыта')).toBeVisible()
}

async function shot(page: Page, name: string) {
  const dir = process.env.STUDY_SHOTS
  if (!dir) return
  mkdirSync(resolve(dir), { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: resolve(dir, `${name}.png`) })
}

test('после урока подходящему человеку — карточка; ответ одним тапом уходит на сервер; второй раз не показывается', async ({ page }) => {
  const srv = await setup(page)
  await passLesson(page)

  const card = page.getByTestId('study-question')
  await expect(card).toBeVisible()
  await expect(card).toContainText('Что мешает заниматься чаще?')
  for (const label of ['Нет времени', 'Забываю', 'Скучно — одно и то же', 'Слишком сложно', 'Уже всё нужное прошёл', 'Другое', 'Не сейчас'])
    await expect(card.getByRole('button', { name: label, exact: true })).toBeVisible()
  for (const b of await card.getByRole('button').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await shot(page, 'study-question-before')

  await card.getByRole('button', { name: 'Забываю', exact: true }).click()
  await expect(page.getByTestId('study-question-thanks')).toHaveText('Спасибо! Учту')
  await shot(page, 'study-question-after')
  await expect(card).toBeHidden({ timeout: 4000 })
  expect(srv.answers).toEqual([{ id: 'question-1', option: 'freq_forget', text: null }])

  // Ещё один урок: сервер говорит «уже спрашивали» — карточки нет.
  await passLesson(page)
  await expect.poll(() => srv.offers).toBe(2)
  await page.waitForTimeout(400)
  await expect(page.getByTestId('study-question')).toHaveCount(0)
})

test('«Другое» — свои слова и «Отправить»', async ({ page }) => {
  const srv = await setup(page)
  await passLesson(page)

  await page.getByTestId('study-option-freq_other').click()
  await expect(page.getByTestId('study-question-send')).toBeDisabled()
  await page.getByTestId('study-question-text').fill('Работаю по сменам')
  await page.getByTestId('study-question-send').click()

  await expect(page.getByTestId('study-question-thanks')).toBeVisible()
  expect(srv.answers).toEqual([{ id: 'question-1', option: 'freq_other', text: 'Работаю по сменам' }])
})

test('«Не сейчас» — записывается как пропуск, карточка закрывается сразу', async ({ page }) => {
  const srv = await setup(page)
  await passLesson(page)

  await page.getByTestId('study-question-skip').click()

  await expect(page.getByTestId('study-question')).toHaveCount(0)
  expect(srv.answers).toEqual([{ id: 'question-1', option: 'freq_skip', text: null }])
})

test('кому сервер не велел — карточки нет, урок заканчивается как обычно', async ({ page }) => {
  const srv = await setup(page, false)
  await passLesson(page)

  await expect.poll(() => srv.offers).toBe(1)
  await page.waitForTimeout(400)
  await expect(page.getByTestId('study-question')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /к карте уроков/i })).toBeVisible()
})
