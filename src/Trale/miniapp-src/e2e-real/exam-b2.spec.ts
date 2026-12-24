import { expect, test, type Page } from '@playwright/test'
import { playPart } from '../e2e/exam-b2.play'
import { api, createLearner, installTelegram, shot, sql, type Learner } from './support'

// «Рубеж B2» против настоящего сервера и базы: попытка, сохранение каждой части, выход посередине и
// продолжение, сдача, +800 опыта один раз, уровень B2 в профиле. Подменён только Telegram.

test.beforeEach(async ({ context }) => { await installTelegram(context) })
test.setTimeout(600_000)

async function openExam(page: Page, learner: Learner) {
  // ?playwright=1 — страница показывает тесту текущее задание (window.__exam)
  await page.goto(learner.url.replace('/#', '/?playwright=1#'))
  await page.getByTestId('home-tab-course').click()
  await page.getByTestId('exam-card-B2').click()
  await expect(page.getByTestId('exam-intro')).toBeVisible()
}

test('экзамен B2: выход после части → продолжение → сдача → B2 и +800 на сервере', async ({ page }) => {
  const errors: string[] = []
  const failed: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('response', (r) => { const p = new URL(r.url()).pathname; if ((p.startsWith('/api/miniapp/exam') || p.startsWith('/audio/')) && r.status() >= 400) failed.push(`${r.status()} ${p}`) })
  const learner = await createLearner()
  const before = await api(learner, 'me')
  expect(before.progress.passedExams?.B2).toBeFalsy()

  await openExam(page, learner)
  await page.getByTestId('exam-start').click()
  await playPart(page, 'listen', 1)
  await expect.poll(async () => (await api(learner, 'exam/b2')).state.byParts.open?.parts.find((p: any) => p.id === 'listen')?.done).toBe(true)

  // мини-апп закрыли и открыли заново: сделанная часть осталась, попытка та же
  const attempt = (await api(learner, 'exam/b2')).state.byParts.open.attemptId
  await page.goto('about:blank')
  await openExam(page, learner)
  await shot(page, 'exam-b2-resume')
  await page.getByTestId('exam-start').click()
  expect((await api(learner, 'exam/b2')).state.byParts.open.attemptId).toBe(attempt)
  for (const part of ['read', 'write', 'speak']) {
    await playPart(page, part, part === 'speak' ? 0 : 2)
    if (part !== 'speak') await page.getByTestId('exam-part-next').click()
  }

  // дверь открывается, озвученная сценка доходит до конца сама
  await page.getByTestId('exam-door-push').click()
  await expect(page.getByTestId('exam-door')).toHaveAttribute('data-line', '4', { timeout: 25_000 })
  await page.getByTestId('exam-door-next').click()
  await expect(page.getByTestId('exam-passed-title')).toHaveText('У тебя B2')
  await expect(page.getByTestId('exam-xp')).toHaveText('+800')
  await shot(page, 'exam-b2-passed')

  const after = await api(learner, 'me')
  expect(after.progress.passedExams.B2).toBeTruthy()
  expect(after.progress.xp - before.progress.xp).toBe(800)
  expect(Number(sql(`select "Xp" from "MiniAppUserProgresses" where "UserId"='${learner.id}'`))).toBe(before.progress.xp + 800)
  expect((await api(learner, 'exam/b2')).state.passedAtUtc).toBeTruthy()
  expect(errors).toEqual([])
  expect(failed).toEqual([])
})
