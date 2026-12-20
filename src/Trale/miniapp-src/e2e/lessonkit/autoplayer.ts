import { expect, type Page } from '@playwright/test'

// Автоигрок: проходит любой урок-игру на общем наборе (lessonkit) по служебным атрибутам, которые выставляют
// механики, — верный ход каждого раунда лежит на его корне (data-cur, data-need, data-side, data-ans, data-pick,
// data-want …), а в мультике и в новых механиках следующий элемент помечен data-go. Ходит настоящими касаниями.
// Умеет и шаги «Города» (такси, улица, табличка, стойка, цены, маршрутка) — они приходят в уроки A2 разминками.
//
// Новая механика модуля: либо помечай следующий верный элемент атрибутом data-go (тогда автоигрок пройдёт её сам),
// либо передай свой обработчик в handlers.

export const VIEWPORTS: [number, number][] = [[390, 700], [390, 600], [360, 560], [320, 600]]

export interface Handler {
  name: string
  /** Селектор корня раунда: обработчик зовётся, пока такой элемент есть на экране. */
  match: string
  /** Сделать один ход. Вернуть false, если сейчас ходить нечем (идёт анимация) — автоигрок подождёт. */
  play(page: Page): Promise<boolean | void>
}
export interface AutoplayOpts {
  handlers?: Handler[]
  /** Не падать на одинаковых картинках среди вариантов (по умолчанию падаем: выбрать нельзя). */
  allowDupPics?: boolean
  /** Зовётся после каждого хода и на каждом новом шаге: сюда ставят проверку «нет прокрутки». */
  onTick?: (page: Page, at: { step: number; mech: string }) => Promise<void>
  /** Сколько ждать хода, прежде чем считать, что игра застряла. */
  stuckMs?: number
  /** Общий потолок на урок. */
  timeoutMs?: number
}
export interface AutoplayResult { steps: number; mechs: string[]; fallbacks: number; moves: number }

/** Заглушка Telegram и ускорение таймеров набора втрое. Звать до page.goto. date — сид случайного повторения. */
export async function prepareGame(page: Page, o: { fast?: boolean; date?: string } = {}) {
  await page.addInitScript(([fast, date]) => {
    ;(window as any).Telegram = {
      WebApp: {
        initData: 'user=%7B%22id%22%3A123456%7D',
        BackButton: { show: () => {}, hide: () => {}, onClick: () => {}, offClick: () => {} },
        MainButton: { show: () => {}, hide: () => {} },
        HapticFeedback: { impactOccurred: () => {}, notificationOccurred: () => {}, selectionChanged: () => {} },
        openTelegramLink: () => {},
      },
    }
    if (fast) (window as any).__fast = true
    if (date) (window as any).__lkDate = date
    ;(window as any).__lkSaid = []
  }, [o.fast !== false, o.date ?? ''] as const)
}

const lesson = (id: number) => ({ id, title: `Урок ${id}`, short: `Урок ${id}`, theory: { title: `Урок ${id}`, goal: 'g', blocks: [] } })
/** Каталог, профиль и вопросы проверки для модуля-игры: сервер не нужен. */
export async function mockGameApi(page: Page, moduleId: string, title: string, lessons = 15) {
  const catalog = {
    botUsername: 'TraleBot', miniAppEnabled: true,
    modules: [
      { id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: 'Грузинский алфавит', lessons: [lesson(1)] },
      { id: moduleId, title, emoji: '', description: title, lessons: Array.from({ length: lessons }, (_, i) => lesson(i + 1)) },
    ],
  }
  const paid = {
    authenticated: true, isPro: true, isTrialActive: false, trialDaysLeft: 0, hasAccess: true, level: 'beginner', vocabularyCount: 0,
    progress: { xp: 0, streak: 0, lastPlayedAtUtc: null, completedLessons: {}, xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null },
  }
  const questions = [1, 2, 3, 4].map((i) => ({ id: `q${i}`, lemma: 'კაფე', question: `Вопрос ${i}`, options: ['кафе', 'банк'], answerIndex: 0, explanation: '' }))
  await page.route('**/api/miniapp/content', (route) => route.fulfill({ json: catalog }))
  await page.route('**/api/miniapp/me', (route) => route.fulfill({ json: paid }))
  await page.route('**/api/miniapp/activity-days*', (route) => route.fulfill({ json: { dates: [] } }))
  await page.route(`**/api/miniapp/modules/${moduleId}/lessons/*/questions`, (route) => route.fulfill({ json: questions }))
}

/** Страница не прокручивается: всё задание на одном экране. */
export async function expectNoScroll(page: Page, where = '') {
  // прокручиваться может и body (у него своя прокрутка из-за overflow-x), поэтому смотрим оба; экран сам
  // подгоняется за кадр-другой (переписка ужимается, итог дорисовывается) — судим по устоявшемуся виду
  const measure = () => page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - innerHeight)
  let over = await measure()
  for (let i = 0; over > 1 && i < 8; i++) { await page.waitForTimeout(150); over = await measure() }
  expect(over, `страница длиннее экрана на ${over}px ${where}`).toBeLessThanOrEqual(1)
}

type Move =
  | { t: 'wait' }
  | { t: 'done' }
  | { t: 'click'; sel: string; force?: boolean }
  | { t: 'down'; sel: string }
  | { t: 'dial'; hour: number }
  | { t: 'handler'; i: number }

// Один взгляд на экран: какой ход сейчас верный. Работает в странице, наружу отдаёт описание хода.
function look(handlerSelectors: string[]): { move: Move; step: number; mech: string; fallback: boolean; ended: boolean } {
  const game = document.querySelector<HTMLElement>('.md .game')
  const at = { step: +(game?.dataset.step ?? -1), mech: game?.dataset.mech ?? '', fallback: game?.dataset.fallback === '1', ended: game?.dataset.ended === '1' }
  const out = (move: Move) => ({ move, ...at })
  if (!game) return out({ t: 'wait' })
  let n = 0
  const mark = (el: Element) => { const id = String(++n) + '-' + Math.random().toString(36).slice(2, 7); el.setAttribute('data-ap', id); return `[data-ap="${id}"]` }
  const click = (el: Element | null | undefined, force = false): Move => el ? { t: 'click', sel: mark(el), force } : { t: 'wait' }
  const q = <T extends HTMLElement = HTMLElement>(sel: string) => game.querySelector<T>(sel)
  const all = <T extends HTMLElement = HTMLElement>(sel: string) => [...game.querySelectorAll<T>(sel)]
  const shown = (el: Element | null) => !!el && (el as HTMLElement).offsetParent !== null

  // итог урока: кнопка «Дальше»
  if (shown(q('#level-next'))) return out({ t: 'done' })
  // название шага крупно — ждём
  if (q('.stage > .lvl')) return out({ t: 'wait' })
  // обработчики модуля — раньше общих
  for (let i = 0; i < handlerSelectors.length; i++) if (q(handlerSelectors[i])) return out({ t: 'handler', i })

  // B1 «Пишу сам»: набрать готовые предложения (data-want) по буквам на грузинской клавиатуре, отправить, «Готово»
  const wr = q('.lk-write[data-want]')
  if (wr && !q('#lk-w-next')) {
    const more = q('.lk-w-more .lk-w-go')
    if (more) return out(click(more))
    if (q('.lk-w-sheet.fold')) return out({ t: 'wait' })
    const want: string[] = JSON.parse(wr.dataset.want!), n = all('.lk-w-sheet .rv').length
    if (n >= want.length) return out(click(q('.lk-w-done')))
    const s = want[n], typed = q('.lk-w-txt')?.textContent ?? ''
    if (typed === s) return out(click(q('.lk-w-send')))
    if (!s.startsWith(typed)) return out(click(q('.lk-key[data-k="⌫"]')))
    return out(click(q(`.lk-key[data-k="${s[typed.length]}"]`)))
  }

  // мультик и новые механики: следующий элемент помечен data-go (несколько — по возрастанию номера)
  // (B1 «Истории на слух»: «Слушать», «Вопросы», верный ответ, кадр, который вешается следующим, «Дальше»)
  const go = all('[data-go]').filter((el) => shown(el) && !(el as HTMLButtonElement).disabled).sort((a, b) => +(a.dataset.go ?? 0) - +(b.dataset.go ?? 0))[0]
  if (go) return out(click(go))
  if (q('.reel')) return out({ t: 'wait' })

  // новые слова: нажать каждую карточку
  const lcard = q('.learn .lcard:not(.heard)')
  if (lcard) return out(click(lcard))
  if (q('.learn')) return out({ t: 'wait' })

  // облачко: нужная картинка
  const bubble = q('.bubble[data-cur]')
  if (bubble) return out(bubble.classList.contains('got') ? { t: 'wait' } : click(q(`.tiles .tile[data-k="${bubble.dataset.cur}"]:not(.used)`)))

  // подписи к картинкам: выбрать подпись, потом её картинку
  if (q('.lgrid')) {
    const sel = q('.tray .chip.sel:not(.used)')
    if (sel) return out(click(q(`.lgrid .lpic[data-k="${sel.dataset.k}"]:not(.done)`)))
    return out(click(q('.tray .chip:not(.used)')))
  }

  // пары: открыть карточку и её пару
  if (q('.pairs')) {
    const up = all('.pairs .pcard.up:not(.got)')
    if (up.length >= 2) return out({ t: 'wait' })
    if (up.length === 1) return out(click(all(`.pairs .pcard[data-k="${up[0].dataset.k}"]`).find((c) => c !== up[0] && !c.classList.contains('up'))))
    return out(click(q('.pairs .pcard:not(.got):not(.up)')))
  }

  // поймай: картинка плывёт — касание без прицела
  const arena = q('.arena')
  if (arena) {
    const cur = q('.say-card[data-cur]')?.dataset.cur
    const f = cur ? q(`.arena .floater[data-k="${cur}"]:not(.caught):not(.miss)`) : null
    return out(f && !q('.arena .floater.caught') ? { t: 'down', sel: mark(f) } : { t: 'wait' })
  }

  // по порядку: картинки в линию
  const oline = q('.oline[data-need]')
  if (oline) {
    const need: string[] = JSON.parse(oline.dataset.need!), at2 = all('.oline .oslot.full').length
    return out(at2 < need.length ? click(q(`.tiles .tile[data-k="${need[at2]}"]:not(.used)`)) : { t: 'wait' })
  }

  // клетки: слова по порядку (переписка, табличка «откуда — докуда»)
  const slots = q('.slots[data-need]')
  if (slots) {
    const need: string[] = JSON.parse(slots.dataset.need!)
    const i = need.findIndex((_, j) => !slots.querySelector(`.slot[data-n="${j}"]`)?.classList.contains('full'))
    return out(i < 0 ? { t: 'wait' } : click(all('.tray .chip:not(.used)').find((c) => c.dataset.w === need[i])))
  }

  // сортировка: карточка влево или вправо
  const scard = q('.scard[data-side]')
  if (scard) return out(/fly-/.test(scard.className) ? { t: 'wait' } : click(q(`.swipe .zone.${scard.dataset.side}`)))

  // такси: дом места, потом стрелки
  const map = q('.mapwrap[data-pick]')
  if (map) {
    if (!q('.mapwrap .blk.dest')) return out(click(q(`.mapwrap .blk[data-i="${map.dataset.pick}"] .hl`) ?? q(`.mapwrap .blk[data-i="${map.dataset.pick}"]`), true))
    const pad = q('.pad[data-want]')
    if (!pad || pad.getAttribute('aria-disabled') === 'true') return out({ t: 'wait' })
    const b = q<HTMLButtonElement>(`.pad [data-d="${pad.dataset.want}"]`)
    // после верного хода обработчики сняты до следующего вопроса пассажира
    return out(b && b.onclick ? click(b) : { t: 'wait' })
  }

  // стойка: собрать заказ на поднос и подать
  const tray = q('.ctray[data-want]')
  if (tray) {
    const want = tray.dataset.want!.split(','), got = all('.ctray .tgood').length
    const serve = q<HTMLButtonElement>('.serve')
    if (got < want.length) return out(serve && serve.disabled && got > 0 ? { t: 'wait' } : click(q(`.counter .good[data-k="${want[got]}"]`)))
    return out(serve && !serve.disabled ? click(serve) : { t: 'wait' })
  }

  // цена с витрины и «где дешевле»
  const opts = q('.opts[data-ans]')
  if (opts) return out(q('.opts .opt.right') ? { t: 'wait' } : click(q(`.opts .opt[data-v="${opts.dataset.ans}"]`)))
  const stalls = q('.stalls[data-cheap]')
  if (stalls) { const s = q(`.stalls .stall[data-i="${stalls.dataset.cheap}"]`); return out(s && s.querySelector('.shout')?.hasAttribute('hidden') ? click(s) : { t: 'wait' }) }

  // маршрутка: «Стоп» у нужной остановки
  const big = q('.bigstop')
  if (big) { const b = (window as any).__bus; return out(b && !b.paused && b.near >= 0 && b.want.includes(b.near) ? click(big) : { t: 'wait' }) }

  // часы: стрелку на нужный час
  const hour = q('.say-card[data-hour]')
  if (hour && q('.dial')) return out(q('.dial.ok') ? { t: 'wait' } : { t: 'dial', hour: +hour.dataset.hour! })

  // правда или нет; близко или далеко
  const ans = q('.cta-row[data-ans]')
  if (ans) {
    const a = ans.dataset.ans!
    if (a === 'yes' || a === 'no') return out(q('.tcard.ok') ? { t: 'wait' } : click(ans.querySelector(`.${a}`)))
    return out(ans.querySelector('.right') ? { t: 'wait' } : click(ans.querySelector(`[data-a="${a}"]`)))
  }

  // финал-разговор: собрать ответ из плиток и отправить
  const send = q<HTMLButtonElement>('.qrow .send')
  if (send) return out(send.disabled ? click(q('.tray .chip')) : click(send))

  return out({ t: 'wait' })
}

/** Группы соседних кнопок-вариантов с картинкой, у которых содержимое совпадает: «три одинаковых домика». */
function dupChoices(): string[] {
  const out: string[] = []
  const stage = document.querySelector('.md .stage'); if (!stage) return out
  const parents = new Set<Element>()
  stage.querySelectorAll('button svg, [data-k] svg').forEach((svg) => { const b = svg.closest('button, [data-k]'); if (b?.parentElement) parents.add(b.parentElement) })
  parents.forEach((p) => {
    const kids = [...p.children].filter((c) => c.matches('button, [data-k]') && c.querySelector('svg') && !c.classList.contains('used') && (c as HTMLElement).offsetParent !== null)
    const seen = new Map<string, string>()
    for (const c of kids) {
      const sig = c.innerHTML.replace(/\s+/g, ' ')
      const name = c.getAttribute('aria-label') ?? (c as HTMLElement).dataset.k ?? '?'
      if (seen.has(sig) && seen.get(sig) !== name) out.push(`«${seen.get(sig)}» и «${name}»`)
      else seen.set(sig, name)
    }
  })
  return out
}

/** Пройти урок, который уже открыт (после page.goto). Возвращает, что было сыграно. */
export async function autoplayLesson(page: Page, opts: AutoplayOpts = {}): Promise<AutoplayResult> {
  const handlers = opts.handlers ?? [], stuckMs = opts.stuckMs ?? 25_000, deadline = Date.now() + (opts.timeoutMs ?? 240_000)
  await expect(page.locator('.md .game')).toBeVisible({ timeout: 15_000 })
  const mechs: string[] = []
  let step = -1, moves = 0, fallbacks = 0, idleSince = Date.now(), lastDom = ''
  const dups: string[] = []
  for (;;) {
    if (Date.now() > deadline) throw new Error(`автоигрок: урок не кончился за отведённое время (шаг ${step + 1}, механика «${mechs[mechs.length - 1] ?? ''}»)`)
    const s = await page.evaluate(look, handlers.map((h) => h.match))
    // одинаковые картинки среди вариантов одного задания — выбрать нельзя (сосед-кнопки с одинаковым содержимым)
    for (const d of await page.evaluate(dupChoices).catch(() => [] as string[])) { const key = `${s.mech}: ${d}`; if (!dups.includes(key)) dups.push(key) }
    if (s.step !== step && !s.ended) {
      step = s.step; mechs.push(s.mech); if (s.fallback) fallbacks++
      await opts.onTick?.(page, { step, mech: s.mech })
    }
    const m = s.move
    if (m.t === 'done') {
      await opts.onTick?.(page, { step, mech: 'end' })
      if (dups.length && !opts.allowDupPics) throw new Error(`одинаковые картинки среди вариантов: ${dups.join(' | ')}`)
      return { steps: mechs.length, mechs, fallbacks, moves }
    }
    let acted = false
    try {
      if (m.t === 'click') { await page.locator(m.sel).click({ timeout: 1500, force: m.force }); acted = true }
      else if (m.t === 'down') { await page.locator(m.sel).dispatchEvent('pointerdown'); acted = true }
      else if (m.t === 'dial') { acted = await turnDial(page, m.hour) }
      else if (m.t === 'handler') { acted = (await handlers[m.i].play(page)) !== false }
    } catch { /* элемент ушёл или закрыт анимацией — посмотрим на экран ещё раз */ }
    if (acted) { moves++; await opts.onTick?.(page, { step, mech: s.mech }) }
    // застряли — это когда долго нет ни хода, ни перемен на экране
    const dom = await page.evaluate(() => { const g = document.querySelector('.md .game'); return g ? `${g.childElementCount}|${(g.textContent ?? '').length}|${g.querySelectorAll('*').length}` : '' })
    if (acted || dom !== lastDom) { idleSince = Date.now(); lastDom = dom }
    else if (Date.now() - idleSince > stuckMs) {
      const html = await page.evaluate(() => document.querySelector('.md .stage')?.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '<svg/>').slice(0, 1500) ?? '')
      throw new Error(`автоигрок застрял: шаг ${step + 1}, механика «${s.mech}». На экране: ${html}`)
    }
    await page.waitForTimeout(acted ? 90 : 120)
  }
}

// Часы: настоящим пальцем от «12» к нужному часу
async function turnDial(page: Page, hour: number): Promise<boolean> {
  const box = await page.locator('.md .dial').boundingBox()
  if (!box) return false
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2, r = box.width * 0.36
  const pos = (h: number) => { const a = (h * 30 * Math.PI) / 180; return [cx + Math.sin(a) * r, cy - Math.cos(a) * r] as const }
  const [x0, y0] = pos(12), [x1, y1] = pos(hour)
  await page.mouse.move(x0, y0); await page.mouse.down()
  await page.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 3 }); await page.mouse.move(x1, y1, { steps: 4 })
  await page.mouse.up()
  return true
}

/** Открыть урок модуля-игры и пройти его; на каждом ходе — проверка «нет прокрутки». */
export async function playLessonFit(page: Page, moduleId: string, lessonId: number, o: AutoplayOpts & { size?: [number, number] } = {}) {
  if (o.size) await page.setViewportSize({ width: o.size[0], height: o.size[1] })
  await page.goto(`/?playwright=1&moduleId=${moduleId}&lessonId=${lessonId}`)
  const where = (at: { step: number; mech: string }) => `(${moduleId}, урок ${lessonId}, шаг ${at.step + 1} «${at.mech}», экран ${o.size?.join('×') ?? ''})`
  return autoplayLesson(page, { ...o, onTick: async (p, at) => { await expectNoScroll(p, where(at)); await o.onTick?.(p, at) } })
}

/** Замер сцены: время кадра за 120 кадров при замедленном вчетверо процессоре. Сцена отдаёт window.__sceneStats. */
export async function measureScene(page: Page, frames = 120): Promise<{ avg: number; p95: number; frames: number }> {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  try {
    await page.evaluate(() => (window as any).__sceneStats?.reset?.())
    await page.waitForFunction((n) => ((window as any).__sceneStats?.frames ?? 0) >= n, frames, { timeout: 30_000 })
    return await page.evaluate(() => { const s = (window as any).__sceneStats; return { avg: s.avg, p95: s.p95, frames: s.frames } })
  } finally { await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await cdp.detach() }
}

/** Замедлить процессор страницы (как Chrome DevTools «4× slowdown») на весь тест. */
export async function throttleCpu(page: Page, rate = 4) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate })
}
/** Что сцены намерили к этому моменту (последние 240 кадров): среднее и 95-й процентиль времени кадра, мс. */
export async function sceneStats(page: Page): Promise<{ avg: number; p95: number; frames: number }> {
  return page.evaluate(() => { const s = (window as any).__sceneStats; return s ? { avg: s.avg, p95: s.p95, frames: s.frames } : { avg: 0, p95: 0, frames: 0 } })
}
