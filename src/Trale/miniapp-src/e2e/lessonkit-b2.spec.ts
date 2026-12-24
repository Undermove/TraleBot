import { test, expect } from '@playwright/test'
import { VIEWPORTS, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Основа B2 в демо-уроке набора (lk-demo, уроки 5–6): готовые разминки recall.beforeChild.album() … recall.ifWhy.argue()
// играют на чужом наборе — со своими словами, записями и стилями. Автоигрок проходит их на четырёх размерах без прокрутки.
const FIRST = ['albumLevel', 'stretchLevel', 'trainLevel', 'showcaseLevel', 'cozyLevel', 'wrapLevel', 'forecastLevel', 'balloonLevel', 'chainLevel']
const SECOND = ['shutterLevel', 'comicLevel', 'routeLevel', 'tasteLevel', 'kindLevel', 'guestsLevel', 'mustLevel', 'wouldLevel', 'catArgueLevel']

for (const size of VIEWPORTS) for (const [n, mechs] of [[5, FIRST], [6, SECOND]] as const) {
  test(`B2 демо: разминки из B1, урок ${n}, на ${size[0]}×${size[1]}`, async ({ page }) => {
    test.setTimeout(300_000)
    await prepareGame(page, { date: '2026-12-24' })
    await mockGameApi(page, 'lk-demo', 'Демо', 6)
    const r = await playLessonFit(page, 'lk-demo', n, { size })
    expect(r.mechs).toEqual(mechs)
    expect(r.fallbacks).toBe(0)
  })
}
