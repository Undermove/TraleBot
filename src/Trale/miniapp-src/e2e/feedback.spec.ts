import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'fs'
import { resolve } from 'path'

// Обратная связь глазами человека: вопрос «Что смутило?» после закрытого экрана покупки, экран
// «Написать автору», форма опроса (по вопросу на странице) — а у владельца подразделы админки:
// конструктор опроса от готовой формы до отправки себе и «Отзывы» с воронкой и ответами по вопросам.
// API подменяется. Готовые формы повторяют серверные (Application/Feedback/SurveyPresets.cs); что они
// проходят серверную проверку, смотрит интеграционный тест.
// FEEDBACK_SHOTS=<папка> — дополнительно сохранить снимки экранов.

const shotsDir = process.env.FEEDBACK_SHOTS
async function shot(page: Page, name: string, whole = false) {
  if (!shotsDir) return
  mkdirSync(shotsDir, { recursive: true })
  await page.waitForTimeout(450) // шторка и анимации
  // Экран целиком: прокручивается body, поэтому «вся страница» у Playwright обрезала бы его по высоте окна —
  // на время снимка окно вытягивается на всю высоту содержимого.
  const size = page.viewportSize()!
  if (whole) {
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.setViewportSize({ width: size.width, height: await page.evaluate(() => Math.max(document.body.scrollHeight, window.innerHeight)) })
  }
  await page.screenshot({ path: resolve(shotsDir, `${name}.png`) })
  if (whole) await page.setViewportSize(size)
}

const me = {
  authenticated: true,
  telegramId: 123456,
  isPro: false,
  isTrialActive: false,
  trialDaysLeft: 0,
  hasAccess: false,
  isOwner: false,
  level: 'intermediate',
  vocabularyCount: 12,
  notificationsEnabled: true,
  progress: {
    xp: 200, streak: 2, lastPlayedAtUtc: null, completedLessons: { 'alphabet-progressive': [1] },
    xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null,
  },
}

const lesson = { id: 1, title: 'L1', short: 'L1', theory: { title: 'L1', goal: 'g', blocks: [] } }
const catalog = {
  botUsername: 'TraleBot',
  miniAppEnabled: true,
  modules: [
    { id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: 'Грузинский алфавит', lessons: [lesson] },
    { id: 'adjectives', title: 'Падежи', emoji: '', description: 'Падежи грузинского', lessons: [lesson] },
  ],
}

const plans = {
  plans: [
    { id: 'Month', payloadId: 'Stars_Pro_Month', stars: 100, durationDays: 30, title: '1 месяц', description: '30 дней' },
    { id: 'Year', payloadId: 'Stars_Pro_Year', stars: 600, durationDays: 365, title: '1 год', description: '365 дней' },
  ],
}

const choice = (text: string, allowOther: boolean, ...options: string[]) => ({ text, kind: 'choice' as const, options, allowOther })
const free = (text: string) => ({ text, kind: 'text' as const, options: [] as string[], allowOther: false })
const ifGone = { ...choice('Насколько TraleBot тебе нужен?', false, 'Без него никак', 'Полезен, но обойдусь', 'Могу и без него', 'Уже не пользуюсь'), optionKeys: ['very', 'somewhat', 'indifferent', 'unused'], headlineOption: 'very', headlineWithout: 'unused' }
const whatElseNow = choice('Чем ещё ты пользуешься для грузинского?', true, 'Репетитор или курсы', 'Другие приложения', 'Учебник или YouTube', 'Только TraleBot')
const whyGeorgian = choice('Зачем тебе грузинский?', true, 'Живу в Грузии', 'Собираюсь переехать', 'Еду в поездку', 'Семья или близкие', 'Просто интересно')
const lastHelped = free('Вспомни последний раз, когда TraleBot тебе реально помог. Что это было?')
const lastAnnoyed = free('А что в последний раз было неудобно или сбивало с толку?')
const learningNow = choice('Ты сейчас учишь грузинский?', false, 'Да, другим способом', 'Пауза, вернусь', 'Пока нет', 'Грузинский уже не нужен')
const afterWhat = choice('Что помешало заниматься дальше?', true, 'Не было времени', 'Стало слишком сложно', 'Стало скучно', 'Закончился бесплатный доступ', 'Не помню')
const whatElseThen = choice('Что ещё, кроме TraleBot, помогало тебе с грузинским?', true, 'Репетитор или курсы', 'Другие приложения', 'Учебник или YouTube', 'Ничего')
const goal = choice('Чего хотелось добиться в самом начале?', true, 'Читать вывески и меню', 'Объясняться в быту', 'Свободно разговаривать', 'Понять, как устроен язык')
const disliked = free('Что нам стоит исправить в первую очередь? Пиши как есть, не обидимся.')
const paywallQuestion = choice('Что остановило от покупки полного доступа?', true, 'Дорого', 'Пока не нужно', 'Непонятно, что я получу')
const whyBought = free('Вспомни день покупки подписки. Что тогда подтолкнуло?')
const whyNotRenewed = choice('Если подписка закончилась — что помешало продлить?', true, 'Подписка действует', 'Пауза в учёбе', 'Хватает бесплатного', 'Дорого', 'Просто забылось')
const paidIntro = [
  'Привет! Это Дима, я делаю TraleBot.',
  'Спасибо за подписку на TraleBot: такая поддержка помогает мне развивать бота дальше.',
  'Помоги, пожалуйста, ещё раз: ответь на четыре коротких вопроса, это минута. По ответам я решаю, что делать в боте дальше.',
  'В благодарность подарю месяц полного доступа — он включится сразу после последнего вопроса.',
].join('\n\n')
const howIsGeorgian = choice('Как у тебя сейчас с грузинским?', true, 'Занимаюсь регулярно', 'Иногда захожу', 'Сейчас пауза', 'Уже не нужен')
const mostUseful = choice('Что в TraleBot для тебя самое полезное?', true, 'Уроки', 'Мой словарь и перевод слов', 'Повторение и квизы', 'Глаголы', 'Алфавит')
const doFirst = free('Что мне сделать в TraleBot в первую очередь?')
const paid = [howIsGeorgian, mostUseful, whatElseNow, doFirst]
const leftIntro = 'Привет! Это Дима, я делаю TraleBot. Мы давно не виделись — расскажи, пожалуйста, как у тебя дела с грузинским. Пять коротких вопросов, это минута.'
const intro = 'Привет! Это Дима, я делаю TraleBot. Хочу сделать его лучше — помоги, пожалуйста: пять коротких вопросов, это минута.'
const users = [ifGone, whatElseNow, whyGeorgian, lastHelped, lastAnnoyed]
const kit = {
  presets: [
    { id: 'users', title: 'Тем, кто пользуется', about: 'Насколько TraleBot нужен, чем ещё занимаются и что помогает', form: { intro, questions: users }, giftDays: 0, buttonText: null },
    { id: 'left', title: 'Тем, кто перестал', about: 'Ушли от TraleBot или от языка, после чего и чего хотели', form: { intro: leftIntro, questions: [learningNow, afterWhat, whatElseThen, goal, disliked] }, giftDays: 0, buttonText: null },
    { id: 'paid', title: 'Тем, кто платил', about: 'Спасибо за подписку; за ответы — месяц доступа в подарок. Как с грузинским, что полезнее всего и что сделать первым', form: { intro: paidIntro, questions: paid }, giftDays: 30, buttonText: 'Ответить на вопросы' },
  ],
  bank: [...users, learningNow, afterWhat, whatElseThen, goal, disliked, howIsGeorgian, mostUseful, doFirst, whyBought, whyNotRenewed, paywallQuestion],
  suggestions: ['Нет времени', 'Дорого', 'Всё устраивает', 'Сложно', 'Скучно', 'Мало практики', 'Не помню', 'Не знаю'],
  intro,
  otherLabel: 'Другое',
  limits: { questions: 6, options: 6, botOptions: 4, optionLength: 64, questionLength: 300, giftDays: 30 },
}
const withIds = (questions: object[]) => questions.map((q, i) => ({ ...q, id: `q${i + 1}` }))

const KEY = 'survey-2026-10-users'
const at = (day: number, time: string) => `2026-10-0${day}T${time}:00Z`
const recent = [
  { id: 't2', kind: 'message', campaignKey: KEY, option: null, text: 'Хочу слышать, как звучит слово, которое я добавил в словарь, а не только читать его.', atUtc: at(8, '10:12'), telegramId: 5000000101 },
  { id: 'p1', kind: 'paywall', campaignKey: null, option: 'expensive', text: 'Месяц ещё ладно, но год сразу — много.', atUtc: at(8, '09:40'), telegramId: 5000000102 },
  { kind: 'message', campaignKey: null, option: null, text: 'Спасибо за глаголы! Не хватает озвучки в словаре.', atUtc: at(7, '12:30'), telegramId: 5000000104 },
  { kind: 'paywall', campaignKey: null, option: 'unclear', text: null, atUtc: at(6, '08:15'), telegramId: 5000000105 },
]
const sentSurvey = {
  key: KEY, title: ifGone.text, questions: 5, createdAtUtc: at(8, '08:00'), audience: 'activeLately', picked: 61, pending: 0,
  funnel: { sent: 61, answeredFirst: 34, openedForm: 22, finished: 15 },
}
const overview = {
  paywall: {
    shown: 41,
    options: [{ option: 'expensive', count: 11 }, { option: 'not_now', count: 9 }, { option: 'unclear', count: 4 }, { option: 'other', count: 2 }],
  },
  messages: 2,
  surveys: [
    sentSurvey,
    { key: 'survey-2026-09-left', title: learningNow.text, questions: 5, createdAtUtc: '2026-09-20T08:00:00Z', audience: 'inactiveLong', picked: 100, pending: 0, funnel: { sent: 96, answeredFirst: 21, openedForm: 9, finished: 6 } },
  ],
}
const wrote = (questionId: string, option: string | null, text: string, id: number) =>
  ({ id: `s${id}`, kind: 'survey', campaignKey: KEY, questionId, option, text, atUtc: at(8, '11:20'), telegramId: 5000000200 + id })
/** Ответы по вопросам: у всех и у тех, кто на первый вопрос ответил «Без него никак». */
const surveyResults = (segment: string | null) => {
  const fans = segment === 'Без него никак'
  const counts = (q: { options: string[]; allowOther: boolean }, numbers: number[]) =>
    [...q.options, ...(q.allowOther ? ['Другое'] : [])].map((option, i) => ({ option, count: numbers[i] ?? 0 }))
  return {
    summary: sentSurvey,
    segment: fans ? segment : null,
    questions: [
      { id: 'q1', text: ifGone.text, kind: 'choice', answered: fans ? 14 : 34, options: counts(ifGone, fans ? [14, 0, 0, 0] : [14, 11, 5, 4]), headline: { option: 'Без него никак', without: 'Уже не пользуюсь', chose: 14, of: fans ? 14 : 30 }, texts: [] },
      { id: 'q2', text: whatElseNow.text, kind: 'choice', answered: fans ? 11 : 21, options: counts(whatElseNow, fans ? [6, 1, 1, 2, 1] : [7, 5, 3, 4, 2]), headline: null,
        texts: fans ? [wrote('q2', 'Другое', 'Смотрю грузинские сериалы с субтитрами', 1)] : [wrote('q2', 'Другое', 'Смотрю грузинские сериалы с субтитрами', 1), wrote('q2', 'Другое', 'Разговариваю с соседями', 2)] },
      { id: 'q3', text: whyGeorgian.text, kind: 'choice', answered: fans ? 10 : 19, options: counts(whyGeorgian, fans ? [7, 1, 0, 2, 0, 0] : [9, 3, 2, 3, 2, 0]), headline: null, texts: [] },
      { id: 'q4', text: lastHelped.text, kind: 'text', answered: fans ? 2 : 3, options: [], headline: null,
        texts: [wrote('q4', null, 'В аптеке: вспомнил, как сказать «у меня болит голова», и меня поняли с первого раза.', 3), wrote('q4', null, 'Разобрал вывеску на рынке.', 4), ...(fans ? [] : [wrote('q4', null, 'Честно — не помню.', 5)])] },
      { id: 'q5', text: lastAnnoyed.text, kind: 'text', answered: fans ? 1 : 2, options: [], headline: null,
        texts: [wrote('q5', null, 'Нет озвучки у слов, которые я сам добавил.', 6), ...(fans ? [] : [wrote('q5', null, 'Уроки по падежам слишком длинные.', 7)])] },
    ],
    written: [],
  }
}

interface ThreadItem { id: string; fromOwner: boolean; text: string; atUtc: string; kind: string | null; question: string | null; option: string | null; delivery: string | null; quote: string | null }

interface Calls { replies: any[]; dismissed: number[]; threadsOpened: string[]; asked: number; answers: any[]; messages: any[]; prepared: any[]; sent: string[]; formAnswers: any[]; formOpened: number; formFinished: number }

interface FormState {
  survey: { intro: string | null; questions: object[] }; finished: boolean; answers: Record<string, object>; gift?: object | null
  /** Опрос с подарком: что сервер отвечает о подарке на «дошёл до конца» — по числу записанных ответов. */
  afterFinish?: (answers: number) => object
}

async function setup(page: Page, opts: { me?: object; due?: boolean; messageStatus?: number; form?: FormState | null; delivery?: string } = {}): Promise<Calls> {
  const calls: Calls = { replies: [], dismissed: [], threadsOpened: [], asked: 0, answers: [], messages: [], prepared: [], sent: [], formAnswers: [], formOpened: 0, formFinished: 0 }
  await page.addInitScript(() => {
    ;(window as any).Telegram = {
      WebApp: {
        initData: 'user=%7B%22id%22%3A123456%7D',
        initDataUnsafe: { user: { id: 123456 } },
        BackButton: { show: () => {}, hide: () => {}, onClick: () => {}, offClick: () => {} },
        MainButton: { show: () => {}, hide: () => {} },
        HapticFeedback: { impactOccurred: () => {}, notificationOccurred: () => {} },
        openTelegramLink: () => {},
        onEvent: () => {},
        offEvent: () => {},
      },
    }
    try { localStorage.clear() } catch {}
  })
  const json = (body: object, status = 200) => (route: any) => route.fulfill({ status, json: body })
  await page.route('**/api/miniapp/content', json(catalog))
  await page.route('**/api/miniapp/me', json({ ...me, ...opts.me }))
  await page.route('**/api/miniapp/activity-days*', json({ dates: [] }))
  await page.route('**/api/miniapp/plans', json(plans))
  await page.route('**/api/miniapp/referral', json({
    link: 'https://t.me/trale_bot?start=ref_123456', shareText: '', invitedCount: 0, activatedCount: 0, rules: [],
    state: 'accessEnded', bonusShortLabel: 'неделя доступа', inviteLine: '', capReached: false,
  }))
  await page.route('**/api/miniapp/feedback/paywall-question', (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: { due: opts.due ?? true } })
    calls.asked += 1
    return route.fulfill({ json: { show: true, id: '7b0e3f0a-0000-4000-8000-000000000001' } })
  })
  await page.route('**/api/miniapp/feedback/paywall-answer', (route) => {
    calls.answers.push(route.request().postDataJSON())
    return route.fulfill({ json: { ok: true } })
  })
  // Переписка одного человека (id 5000000101): его тексты и ответы владельца. В этих сценариях владелец и
  // человек — один и тот же «я» подменённого API, поэтому оба конца переписки видны с одной страницы.
  const PERSON = 5000000101
  const thread: { status: string; items: ThreadItem[] } = {
    status: 'new',
    items: [
      { id: 't1', fromOwner: false, text: 'Долгие уроки по падежам — не успеваю пройти за один заход.', atUtc: at(7, '09:00'), kind: 'survey', question: lastAnnoyed.text, option: null, delivery: null, quote: null },
      { id: 't2', fromOwner: false, text: 'Хочу слышать, как звучит слово, которое я добавил в словарь, а не только читать его.', atUtc: at(8, '10:12'), kind: 'message', question: null, option: null, delivery: null, quote: null },
    ],
  }
  const others = [
    { telegramId: 5000000102, lastKind: 'paywall', lastText: 'Месяц ещё ладно, но год сразу — много.', lastAtUtc: at(8, '09:40'), texts: 1, status: 'new' },
    { telegramId: 5000000104, lastKind: 'message', lastText: 'Спасибо за глаголы! Не хватает озвучки в словаре.', lastAtUtc: at(7, '12:30'), texts: 1, status: 'answered' },
    { telegramId: 5000000106, lastKind: 'message', lastText: 'Просто спасибо, всё нравится.', lastAtUtc: at(6, '18:00'), texts: 1, status: 'closed' },
  ]
  const waitingNow = () => ['new', 'repliedBack'].includes(thread.status)
  const unansweredNow = () => others.filter(o => o.status === 'new').length + (waitingNow() ? 1 : 0)
  await page.route('**/api/miniapp/feedback/thread', (route) => {
    const mine = thread.items.filter(i => !i.fromOwner || i.delivery === 'sent')
    return route.fulfill({ json: { items: mine.some(i => i.fromOwner) ? mine.map(({ fromOwner, text, atUtc }) => ({ fromOwner, text, atUtc })) : [] } })
  })
  await page.route(/\/api\/admin\/feedback\/threads/, (route) => {
    const url = new URL(route.request().url())
    const path = url.pathname.replace('/api/admin/feedback/threads', '')
    if (path === '') {
      const last = thread.items.filter(i => !i.fromOwner).at(-1)!
      const all = [{ telegramId: PERSON, lastKind: last.kind, lastText: last.text, lastAtUtc: last.atUtc, texts: thread.items.filter(i => !i.fromOwner).length, status: thread.status }, ...others]
        .sort((a, b) => Number(['new', 'repliedBack'].includes(b.status)) - Number(['new', 'repliedBack'].includes(a.status)))
      const only = url.searchParams.get('unanswered') === 'true'
      return route.fulfill({ json: { unanswered: unansweredNow(), threads: all.filter(t => !only || ['new', 'repliedBack'].includes(t.status)) } })
    }
    if (path.endsWith('/reply')) {
      const body = route.request().postDataJSON()
      calls.replies.push(body)
      const delivery = opts.delivery ?? 'sent'
      const quoted = thread.items.find(i => i.id === body.quoteId) ?? thread.items.filter(i => !i.fromOwner).at(-1)!
      thread.items.push({ id: `r${calls.replies.length}`, fromOwner: true, text: body.text, atUtc: at(9, '08:30'), kind: null, question: null, option: null, delivery, quote: quoted.text })
      thread.status = 'answered'
      return route.fulfill({ json: { delivery, repeated: false } })
    }
    if (path.endsWith('/dismiss')) {
      calls.dismissed.push(PERSON)
      thread.status = 'closed'
      return route.fulfill({ json: { ok: true } })
    }
    calls.threadsOpened.push(path)
    return route.fulfill({ json: { telegramId: PERSON, reachable: opts.delivery !== 'blocked' || !thread.items.some(i => i.delivery === 'blocked'), status: thread.status, items: thread.items, maxReplyLength: 3500, signature: 'Дима, автор TraleBot' } })
  })
  await page.route('**/api/miniapp/feedback', (route) => {
    calls.messages.push(route.request().postDataJSON())
    if ((opts.messageStatus ?? 200) === 200) {
      const wasAnswered = thread.items.some(i => i.fromOwner)
      thread.items.push({ id: `t${thread.items.length + 1}`, fromOwner: false, text: route.request().postDataJSON().text, atUtc: at(9, '09:00'), kind: 'message', question: null, option: null, delivery: null, quote: null })
      thread.status = wasAnswered ? 'repliedBack' : 'new'
    }
    const status = opts.messageStatus ?? 200
    return route.fulfill({ status, json: status === 200 ? { ok: true } : { error: 'too_often' } })
  })
  await page.route('**/api/admin/stats', json({
    totalUsers: 848, activeUsers: 512, proUsers: 6, trialUsers: 17, freeUsers: 825, newUsersToday: 3, newUsersWeek: 21,
    newUsersMonth: 64, totalRevenueStars: 900, revenueWeekStars: 0, totalPurchases: 6, totalRefunds: 0,
    totalVocabularyEntries: 9100, averageVocabularyPerUser: 10.7, conversionPostTrialPct: 0.7,
  }))
  await page.route('**/api/admin/signups*', json({ days: 30, points: [] }))
  await page.route('**/api/admin/recent-users*', json({ users: [] }))
  // Форма опроса глазами получателя: кому опрос не отправляли, тому сервер отвечает 404.
  await page.route('**/api/miniapp/surveys/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (!opts.form) return route.fulfill({ status: 404, json: { error: 'not_found' } })
    if (path.endsWith('/open')) { calls.formOpened += 1; return route.fulfill({ json: { key: KEY, ...opts.form, afterFinish: undefined } }) }
    if (path.endsWith('/answer')) calls.formAnswers.push(route.request().postDataJSON())
    if (path.endsWith('/finish')) {
      calls.formFinished += 1
      return route.fulfill({ json: { ok: true, gift: opts.form.afterFinish?.(calls.formAnswers.length) ?? null } })
    }
    return route.fulfill({ json: { ok: true } })
  })
  await page.route('**/api/admin/verbs/model-made', json({ verbs: [] }))
  await page.route('**/api/admin/overview', (route) => route.fulfill({ json: {
    totalUsers: 848, newUsers7d: 21, studiedToday: 9, studied7d: 61, payments30d: 2, stars30d: 700, activeSubscriptions: 2, onTrial: 17,
    unansweredMessages: unansweredNow(), unfinishedSurveys: status.pending > 0 ? 1 : 0, unfinishedBroadcasts: 0, verbsToReview: 0,
  } }))
  await page.route('**/api/admin/surveys/presets', json(kit))
  // Кампании: сервер сам называет новый опрос; выбранные получатели ждут, пока их не отправят.
  const NEW = 'survey-2026-10-users-2'
  const status = { key: NEW, audience: 'accessEnded', message: '', total: 0, sample: 0, pending: 0, sent: 0, blocked: 0, rejected: 0, unknown: 0, opened: 0,
    giftDays: 0, gifted: 0, playedVerbSession: 0, finishedVerbSession: 0, paidAfterOpen: 0, surveyAnswers: [] as object[], survey: null as object | null }
  await page.route('**/api/admin/feedback/surveys/**', (route) => {
    const url = new URL(route.request().url())
    if (url.pathname.endsWith(`/${NEW}`)) {
      const started = { key: NEW, title: ifGone.text, questions: 5, createdAtUtc: at(9, '08:00'), audience: 'accessEnded', picked: status.total, pending: status.pending,
        funnel: { sent: status.sent, answeredFirst: 0, openedForm: 0, finished: 0 } }
      return route.fulfill({ json: { ...surveyResults(null), summary: started, questions: surveyResults(null).questions.map(q => ({ ...q, answered: 0, texts: [], headline: null, options: q.options.map(o => ({ ...o, count: 0 })) })) } })
    }
    return route.fulfill({ json: surveyResults(url.searchParams.get('segment')) })
  })
  // Регулярное выражение, а не шаблон: в шаблоне «?» значит «любой символ» и подошёл бы и к /feedback/threads.
  await page.route(/\/api\/admin\/feedback\?/, (route) => {
    const query = new URL(route.request().url()).searchParams
    const items = recent.filter(r => (!query.get('kind') || r.kind === query.get('kind')) && (!query.get('campaign') || r.campaignKey === query.get('campaign')))
    // Опрос, которому в этом сценарии уже выбрали получателей, сервер отдаёт с тем, сколько ждут.
    const started = status.total > 0
      ? [{ key: NEW, title: ifGone.text, questions: 5, createdAtUtc: at(9, '08:00'), audience: 'accessEnded', picked: status.total, pending: status.pending, funnel: { sent: status.sent, answeredFirst: 0, openedForm: 0, finished: 0 } }]
      : []
    return route.fulfill({ json: { ...overview, unanswered: unansweredNow(), surveys: [...started, ...overview.surveys], recent: items } })
  })
  await page.route('**/api/admin/campaigns/**', (route) => {
    const path = new URL(route.request().url()).pathname.replace('/api/admin/campaigns/', '')
    if (path === 'audiences') return route.fulfill({ json: { accessEnded: 553, onTrial: 17, paying: 3, proLapsed: 0, owner: 1, activeLately: 61, inactiveLong: 512 } })
    if (path === 'prepare') {
      const body = route.request().postDataJSON()
      calls.prepared.push(body)
      const key = body.key || (body.audience === 'owner' ? `survey-2026-10-${body.newSurveySlug}` : NEW)
      const picked = body.audience === 'owner' ? 1 : body.sampleSize ?? 553 - status.total
      if (!body.dryRun && body.audience !== 'owner') {
        Object.assign(status, {
          message: `${body.survey.intro}\n\n${body.survey.questions[0].text}`, total: status.total + picked, sample: status.sample + (body.sampleSize ?? 0), pending: status.pending + picked,
          survey: { intro: body.survey.intro, questions: withIds(body.survey.questions) },
          surveyAnswers: body.survey.questions[0].options.map((option: string) => ({ option, count: 0 })),
        })
      }
      return route.fulfill({ json: { key, dryRun: body.dryRun, audienceTotal: 553, alreadyInCampaign: 0, picked, leftForLater: 553 - picked } })
    }
    if (path.endsWith('/send')) {
      const key = path.replace('/send', '')
      calls.sent.push(key)
      const sent = key === NEW ? Math.min(route.request().postDataJSON().limit, status.pending) : 1
      if (key === NEW) Object.assign(status, { pending: status.pending - sent, sent: status.sent + sent })
      return route.fulfill({ json: { sent, blocked: 0, rejected: 0, unknown: 0, retryAfterSeconds: 0, status } })
    }
    return route.fulfill({ json: status })
  })
  return calls
}

const paywall = (page: Page) => page.getByRole('dialog', { name: 'Про-доступ' })
const question = (page: Page) => page.getByTestId('paywall-question')

async function openPaywall(page: Page) {
  await page.goto('/?playwright=1&coursemap=0')
  await page.getByTestId('home-tab-course').click()
  await page.getByTestId('module-tile-adjectives').click()
  await expect(paywall(page).getByText('1 месяц')).toBeVisible()
}

test('a paywall closed without a purchase asks «Что смутило?», and the answer reaches the server', async ({ page }) => {
  const calls = await setup(page)
  await openPaywall(page)
  expect(calls.asked).toBe(0)

  await page.getByRole('button', { name: 'Нет, пока нет' }).click()

  await expect(question(page)).toBeVisible()
  await expect(page.getByRole('radio')).toHaveText(['Дорого', 'Пока не нужно', 'Непонятно, что я получу', 'Другое'])
  await expect(page.getByRole('button', { name: 'Отправить' })).toBeDisabled()
  for (const control of await page.getByRole('radio').all()) {
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  }
  await page.getByRole('radio', { name: 'Дорого' }).click()
  await page.getByLabel('Своими словами').fill('Звёзды неудобно покупать')
  await shot(page, '1-paywall-question')
  await page.getByRole('button', { name: 'Отправить' }).click()

  await expect(page.getByTestId('paywall-question-thanks')).toBeVisible()
  await expect(page.getByRole('dialog')).toBeHidden()
  expect(calls.asked).toBe(1)
  expect(calls.answers).toEqual([{ id: '7b0e3f0a-0000-4000-8000-000000000001', option: 'expensive', text: 'Звёзды неудобно покупать' }])
})

test('the question can be closed without answering', async ({ page }) => {
  const calls = await setup(page)
  await openPaywall(page)
  await page.getByRole('button', { name: 'Нет, пока нет' }).click()
  await expect(question(page)).toBeVisible()

  await page.getByRole('button', { name: 'Закрыть' }).click()

  await expect(page.getByRole('dialog')).toBeHidden()
  expect(calls.answers).toEqual([])
})

test('when no question is due the paywall just closes', async ({ page }) => {
  const calls = await setup(page, { due: false })
  await openPaywall(page)

  await page.getByRole('button', { name: 'Нет, пока нет' }).click()

  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(question(page)).toHaveCount(0)
  expect(calls.asked).toBe(0)
})

test('«Написать автору» opens from the profile, sends the text and comes back to the profile', async ({ page }) => {
  const calls = await setup(page)
  await page.goto('/?playwright=1&coursemap=0')
  await page.getByRole('button', { name: 'Профиль' }).first().click()
  const entry = page.getByTestId('feedback-entry')
  await entry.scrollIntoViewIfNeeded()
  expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44)

  await entry.click()

  await expect(page.getByTestId('feedback-screen')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Отправить' })).toBeDisabled()
  await page.getByLabel('Твоё сообщение').fill('Нравятся глаголы. Не хватает озвучки слов в словаре.')
  await expect(page.getByTestId('feedback-counter')).toHaveText('52 / 2000')
  await shot(page, '2-feedback-screen')
  await page.getByRole('button', { name: 'Отправить' }).click()

  await expect(page.getByTestId('feedback-sent')).toContainText('Отвечу сюда же, в чат с ботом.')
  await shot(page, '2-feedback-screen-sent')
  expect(calls.messages).toEqual([{ text: 'Нравятся глаголы. Не хватает озвучки слов в словаре.', campaign: null }])
  await page.getByRole('button', { name: 'Вернуться' }).click()
  await expect(page.getByTestId('feedback-entry')).toBeVisible()
})

test('«Написать подробнее» from a survey opens the screen tied to that campaign', async ({ page }) => {
  const calls = await setup(page)

  await page.goto('/?playwright=1&screen=feedback&fc=why-2026-10')

  await expect(page.getByTestId('feedback-screen')).toContainText('Расскажи подробнее')
  expect(new URL(page.url()).search).toBe('')
  await page.getByLabel('Твоё сообщение').fill('Дорого для раза в неделю')
  await page.getByRole('button', { name: 'Отправить' }).click()
  await expect(page.getByTestId('feedback-sent')).toBeVisible()
  expect(calls.messages).toEqual([{ text: 'Дорого для раза в неделю', campaign: 'why-2026-10' }])
  await page.getByRole('button', { name: 'Вернуться' }).click()
  await expect(page.getByTestId('home-tabs')).toBeVisible()
})

test('the daily limit is explained and the text stays', async ({ page }) => {
  await setup(page, { messageStatus: 429 })
  await page.goto('/?playwright=1&screen=feedback')
  await page.getByLabel('Твоё сообщение').fill('Шестое за день')

  await page.getByRole('button', { name: 'Отправить' }).click()

  await expect(page.getByTestId('feedback-error')).toHaveText('На сегодня хватит — напиши завтра, я всё прочитаю.')
  await expect(page.getByLabel('Твоё сообщение')).toHaveValue('Шестое за день')
})

// ── Форма опроса: получатель ──

const usersForm = (answers: Record<string, object> = {}, finished = false): FormState =>
  ({ survey: { intro, questions: withIds(users) }, finished, answers })
const tappedInBot = { q1: { option: 'Без него никак', other: false, text: null } }

/** На экране ничего не вылезает за ширину телефона. */
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
}

test.describe('форма опроса', () => {
  test.use({ viewport: { width: 375, height: 812 } })
  const progress = (page: Page) => page.getByTestId('survey-progress')

  test('«Продолжить» from the bot opens the form after the answered question; «Другое» with words, a skipped question, thanks', async ({ page }) => {
    const calls = await setup(page, { form: usersForm(tappedInBot) })

    await page.goto(`/?playwright=1&screen=survey&s=${KEY}`)

    await expect(progress(page)).toHaveText('Вопрос 2 из 5')
    await expect(page.getByTestId('survey-page-question')).toHaveText(whatElseNow.text)
    await expect(page.getByRole('radio')).toHaveText([...whatElseNow.options, 'Другое'])
    await expect(page.getByTestId('survey-page-next')).toBeDisabled()
    for (const control of await page.getByRole('radio').all()) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    expect(new URL(page.url()).search).toBe('')
    await page.getByRole('radio', { name: 'Другое' }).click()
    await page.getByLabel('Свой ответ').fill('Смотрю сериалы с субтитрами')
    await fits(page)
    await shot(page, 'form-user-1-other', true)
    await page.getByTestId('survey-page-next').click()

    await expect(progress(page)).toHaveText('Вопрос 3 из 5')
    await fits(page)
    await shot(page, 'form-user-2-choice', true)
    await page.getByRole('button', { name: 'Пропустить вопрос' }).click()

    await expect(progress(page)).toHaveText('Вопрос 4 из 5')
    await page.getByLabel('Твой ответ').fill('В аптеке вспомнил, как сказать «болит голова».')
    await fits(page)
    await shot(page, 'form-user-3-text', true)
    await page.getByTestId('survey-page-next').click()
    await expect(progress(page)).toHaveText('Вопрос 5 из 5')
    await expect(page.getByTestId('survey-page-next')).toHaveText('Готово')
    await page.getByTestId('survey-page').getByRole('button', { name: 'Назад' }).click()
    await expect(page.getByLabel('Твой ответ')).toHaveValue('В аптеке вспомнил, как сказать «болит голова».')
    await page.getByTestId('survey-page-next').click()
    await page.getByRole('button', { name: 'Пропустить вопрос' }).click()

    await expect(page.getByTestId('survey-thanks')).toContainText('Твои ответы у меня')
    await fits(page)
    await shot(page, 'form-user-4-thanks')
    expect(calls.formOpened).toBe(1)
    expect(calls.formFinished).toBe(1)
    expect(calls.formAnswers).toEqual([
      { questionId: 'q2', option: null, other: true, text: 'Смотрю сериалы с субтитрами' },
      { questionId: 'q4', option: null, other: false, text: 'В аптеке вспомнил, как сказать «болит голова».' },
      { questionId: 'q4', option: null, other: false, text: 'В аптеке вспомнил, как сказать «болит голова».' },
    ])
    await page.getByRole('button', { name: 'Вернуться' }).click()
    await expect(page.getByTestId('home-tabs')).toBeVisible()
  })

  test('someone who did not answer in the bot starts from the first question', async ({ page }) => {
    const calls = await setup(page, { form: usersForm() })
    await page.goto(`/?playwright=1&screen=survey&s=${KEY}`)

    await expect(progress(page)).toHaveText('Вопрос 1 из 5')
    await expect(page.getByRole('radio')).toHaveText(ifGone.options)
    await page.getByRole('radio', { name: 'Полезен, но обойдусь' }).click()
    await page.getByTestId('survey-page-next').click()

    await expect(progress(page)).toHaveText('Вопрос 2 из 5')
    expect(calls.formAnswers).toEqual([{ questionId: 'q1', option: 'Полезен, но обойдусь', other: false, text: null }])
  })

  test('a form already gone through says thanks and lets the answers be corrected', async ({ page }) => {
    await setup(page, { form: usersForm({ ...tappedInBot, q2: { option: 'Только TraleBot', other: false, text: null } }, true) })
    await page.goto(`/?playwright=1&screen=survey&s=${KEY}`)

    await expect(page.getByTestId('survey-already')).toContainText('Твои ответы уже у меня')
    await fits(page)
    await shot(page, 'form-user-5-already')
    await page.getByRole('button', { name: 'Поправить ответы' }).click()

    await expect(progress(page)).toHaveText('Вопрос 1 из 5')
    await expect(page.getByRole('radio', { name: 'Без него никак' })).toHaveAttribute('aria-checked', 'true')
  })

  test('a long question and long options keep inside the phone screen', async ({ page }) => {
    const long = choice(
      'Расскажи, пожалуйста, что именно происходило в тот день, когда ты в последний раз открывал(а) мини-апп, собирался(ась) позаниматься грузинским — и в итоге закрыл(а), так ничего и не сделав?',
      true, 'Открыл(а) урок, но он оказался слишком длинным для пяти свободных минут', 'Сверхдлинноесловобезпробеловкотороенедолжновылезатьзакрайэкрана', 'Не помню')
    await setup(page, { form: { survey: { intro: null, questions: withIds([ifGone, long]) }, finished: false, answers: tappedInBot } })
    await page.goto(`/?playwright=1&screen=survey&s=${KEY}`)

    await expect(progress(page)).toHaveText('Вопрос 2 из 2')
    await page.getByRole('radio', { name: 'Другое' }).click()
    await fits(page)
    await shot(page, 'form-user-6-long-texts', true)
  })

  test('a survey sent to someone else shows no questions', async ({ page }) => {
    await setup(page, { form: null })
    await page.goto(`/?playwright=1&screen=survey&s=${KEY}`)

    await expect(page.getByTestId('survey-problem')).toContainText('Этот опрос уже закрыт или был отправлен не тебе.')
    await expect(page.getByTestId('survey-page')).toHaveCount(0)
    await page.getByRole('button', { name: 'Вернуться' }).click()
    await expect(page.getByTestId('home-tabs')).toBeVisible()
  })
})

test.describe('опрос с подарком', () => {
  test.use({ viewport: { width: 375, height: 812 } })
  const PAID = 'survey-2026-10-paid'
  const inDays = (days: number) => new Date(Date.now() + days * 86400000)
  const dayMonth = (date: Date) => date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
  const promised = { outcome: 'promised', days: 30, untilUtc: null }
  const needsAnswer = { outcome: 'needsAnswer', days: 30, untilUtc: null }
  /** Подарок выдаётся в ответ на «дошёл до конца» — тому, кто ответил хотя бы на один вопрос. */
  const paidForm = (earned: object, atOpen: object = promised, finished = false): FormState =>
    ({ survey: { intro: paidIntro, questions: withIds(paid) }, finished, answers: {}, gift: atOpen, afterFinish: answers => (answers > 0 ? earned : needsAnswer) })
  /** Кнопка под сообщением открывает мини-апп с обеими метками: форма опроса и открытие кампании. */
  async function pressButton(page: Page) {
    const opens: object[] = []
    await page.route('**/api/miniapp/campaign-open', (route) => {
      opens.push(route.request().postDataJSON())
      return route.fulfill({ json: { ok: true, gift: null } })
    })
    await page.goto(`/?playwright=1&screen=survey&s=${PAID}&c=${PAID}`)
    return opens
  }
  const promise = (page: Page) => page.getByTestId('survey-gift-promise')

  test('the button opens the first question at once with the promise above it; the month comes after the last question', async ({ page }) => {
    const until = inDays(30)
    const calls = await setup(page, { form: paidForm({ outcome: 'given', days: 30, untilUtc: until.toISOString() }) })
    const opens = await pressButton(page)

    await expect(page.getByTestId('survey-progress')).toHaveText('Вопрос 1 из 4')
    await expect(promise(page)).toHaveText('Четыре коротких вопроса — и месяц полного доступа твой')
    await expect(promise(page).locator('svg')).toHaveCount(1)
    expect(await page.getByTestId('survey-screen').innerText()).not.toMatch(/\p{Extended_Pictographic}/u)
    await expect(page.getByTestId('survey-page-question')).toHaveText('Как у тебя сейчас с грузинским?')
    await expect(page.getByRole('radio')).toHaveText(['Занимаюсь регулярно', 'Иногда захожу', 'Сейчас пауза', 'Уже не нужен', 'Другое'])
    await expect(page.getByTestId('survey-gift')).toHaveCount(0)
    expect(opens).toEqual([{ key: PAID }])
    await fits(page)
    await shot(page, 'paid-survey-1-first-question', true)
    await page.getByRole('radio', { name: 'Иногда захожу' }).click()
    await page.getByTestId('survey-page-next').click()

    await expect(page.getByTestId('survey-page-question')).toHaveText('Что в TraleBot для тебя самое полезное?')
    await expect(page.getByRole('radio')).toHaveText(['Уроки', 'Мой словарь и перевод слов', 'Повторение и квизы', 'Глаголы', 'Алфавит', 'Другое'])
    await fits(page)
    await shot(page, 'paid-survey-2-question-2', true)
    await page.getByRole('button', { name: 'Пропустить вопрос' }).click()
    await expect(page.getByRole('radio')).toHaveText(['Репетитор или курсы', 'Другие приложения', 'Учебник или YouTube', 'Только TraleBot', 'Другое'])
    await page.getByRole('button', { name: 'Пропустить вопрос' }).click()

    await expect(page.getByTestId('survey-progress')).toHaveText('Вопрос 4 из 4')
    await expect(page.getByTestId('survey-page-question')).toHaveText('Что мне сделать в TraleBot в первую очередь?')
    await page.getByLabel('Твой ответ').fill('Больше глаголов движения')
    await shot(page, 'paid-survey-3-question-4', true)
    await page.getByTestId('survey-page-next').click()

    const thanks = page.getByTestId('survey-thanks')
    await expect(thanks).toContainText('Спасибо!')
    await expect(page.getByTestId('survey-gift-title')).toHaveText('Месяц полного доступа включён')
    await expect(page.getByTestId('survey-gift-line')).toHaveText(`Действует до ${dayMonth(until)}. Открыто всё: уроки, глаголы и словарь.`)
    expect(await thanks.innerText()).not.toMatch(/\p{Extended_Pictographic}/u)
    for (const button of await thanks.getByRole('button').all()) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    expect(calls.formAnswers).toEqual([
      { questionId: 'q1', option: 'Иногда захожу', other: false, text: null },
      { questionId: 'q4', option: null, other: false, text: 'Больше глаголов движения' },
    ])
    expect(calls.formFinished).toBe(1)
    await fits(page)
    await shot(page, 'paid-survey-4-thanks-month-on')

    // «В приложение» запускает мини-апп заново: о новом доступе узнают все экраны.
    await page.getByRole('button', { name: 'В приложение' }).click()
    await expect(page.getByTestId('home-tabs')).toBeVisible()
    expect(new URL(page.url()).searchParams.get('screen')).toBeNull()
  })

  test('opening and closing gives nothing; skipping every question brings back to them: one answer, and the month is theirs', async ({ page }) => {
    const calls = await setup(page, { form: paidForm({ outcome: 'given', days: 30, untilUtc: inDays(30).toISOString() }) })
    await pressButton(page)

    await expect(promise(page)).toBeVisible()
    for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Пропустить вопрос' }).click()

    await expect(page.getByTestId('survey-gift-title')).toHaveText('Ответь хотя бы на один вопрос, и месяц твой')
    await expect(page.getByTestId('survey-needs-answer')).not.toContainText('включён')
    expect(calls.formAnswers).toEqual([])
    await fits(page)
    await shot(page, 'paid-survey-5-needs-answer')
    await page.getByTestId('survey-back-to-questions').click()

    await expect(page.getByTestId('survey-progress')).toHaveText('Вопрос 1 из 4')
    await page.getByRole('radio', { name: 'Сейчас пауза' }).click()
    await page.getByTestId('survey-page-next').click()
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Пропустить вопрос' }).click()
    await expect(page.getByTestId('survey-gift-title')).toHaveText('Месяц полного доступа включён')
    expect(calls.formFinished).toBe(2)
  })

  test('a running subscription gets the month on top: «добавлен» and the new end of the subscription', async ({ page }) => {
    const nextYear = new Date(Date.UTC(new Date().getFullYear() + 1, 6, 15, 12))
    await setup(page, { me: { isPro: true, hasAccess: true }, form: paidForm({ outcome: 'addedToSubscription', days: 30, untilUtc: nextYear.toISOString() }) })
    await pressButton(page)

    await expect(promise(page)).toHaveText('Четыре коротких вопроса — и месяц полного доступа твой')
    await page.getByRole('radio', { name: 'Занимаюсь регулярно' }).click()
    await page.getByTestId('survey-page-next').click()
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Пропустить вопрос' }).click()

    await expect(page.getByTestId('survey-gift-title')).toHaveText('Месяц полного доступа добавлен')
    await expect(page.getByTestId('survey-gift-line')).toHaveText(`Подписка теперь действует до 15 июля ${nextYear.getFullYear()}.`)
    await expect(page.getByTestId('survey-gift-trial')).toHaveCount(0)
    await fits(page)
    await shot(page, 'paid-survey-6-added-to-subscription')
  })

  test('lifetime access is not promised a month: thanks before the questions and after them', async ({ page }) => {
    const lifetime = { outcome: 'lifetime', days: 30, untilUtc: null }
    await setup(page, { me: { isPro: true, hasAccess: true }, form: { ...paidForm(lifetime, lifetime), afterFinish: () => lifetime } })
    await pressButton(page)

    await expect(promise(page)).toHaveText('Спасибо за поддержку! Четыре коротких вопроса помогут мне решить, что делать дальше')
    await fits(page)
    await shot(page, 'paid-survey-7-lifetime-first-question', true)
    for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Пропустить вопрос' }).click()
    await expect(page.getByTestId('survey-gift-title')).toHaveText('У тебя пожизненный доступ')
    await expect(page.getByTestId('survey-thanks')).not.toContainText('включён')
    await expect(page.getByTestId('survey-thanks')).not.toContainText('добавлен')
    await shot(page, 'paid-survey-8-lifetime-thanks')
  })

  test('someone who has been through it is reminded until when the access runs', async ({ page }) => {
    const until = inDays(21)
    await setup(page, { form: paidForm({}, { outcome: 'given', days: 30, untilUtc: until.toISOString() }, true) })
    await pressButton(page)

    await expect(page.getByTestId('survey-already')).toContainText('Твои ответы уже у меня')
    await expect(page.getByTestId('survey-gift-title')).toHaveText('Месяц полного доступа включён')
    await expect(page.getByTestId('survey-gift-line')).toContainText(`Действует до ${dayMonth(until)}`)
    await expect(page.getByRole('button', { name: 'Поправить ответы' })).toBeVisible()
    await fits(page)
    await shot(page, 'paid-survey-9-already')
    await page.getByRole('button', { name: 'В приложение' }).click()
    await expect(page.getByTestId('home-tabs')).toBeVisible()
  })

  test('the owner’s trial walks the recipient’s screens and says that no days are given', async ({ page }) => {
    const would = { outcome: 'addedToSubscription', days: 30, untilUtc: inDays(52).toISOString(), trial: true }
    await setup(page, { me: { isPro: true, hasAccess: true }, form: paidForm(would, { ...promised, trial: true }) })
    await pressButton(page)

    await expect(promise(page)).toHaveText('Четыре коротких вопроса — и месяц полного доступа твой')
    await expect(page.getByTestId('survey-gift-trial')).toContainText('Пробная отправка: дни не начисляются')
    await page.getByRole('radio', { name: 'Занимаюсь регулярно' }).click()
    await page.getByTestId('survey-page-next').click()
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Пропустить вопрос' }).click()

    await expect(page.getByTestId('survey-gift-title')).toHaveText('Месяц полного доступа добавлен')
    await expect(page.getByTestId('survey-gift-line')).toHaveText(`Подписка теперь действует до ${dayMonth(inDays(52))}.`)
    await expect(page.getByTestId('survey-gift-trial')).toContainText('Пробная отправка: дни не начислены')
    await fits(page)
    await shot(page, 'paid-survey-10-owner-trial')
  })

  test('opened after the offer’s deadline: the questions are there, the gift is not promised', async ({ page }) => {
    const ended = { outcome: 'offerEnded', days: 30, untilUtc: inDays(-2).toISOString() }
    await setup(page, { form: { ...paidForm(ended, ended), afterFinish: () => ended } })
    await pressButton(page)
    await expect(promise(page)).toHaveText(`Подарок можно было получить до ${dayMonth(inDays(-2))}. На вопросы по-прежнему можно ответить.`)
    await fits(page)
  })
})

test.describe('владелец', () => {
  // Ширина телефона, под которую свёрстан мини-апп.
  test.use({ viewport: { width: 375, height: 812 } })

  const owner = { isOwner: true, isPro: true, hasAccess: true }
  const NEW = 'survey-2026-10-users-2'
  async function openAdmin(page: Page) {
    await page.goto('/?playwright=1&coursemap=0')
    await page.getByRole('button', { name: 'Профиль' }).first().click()
    await page.getByRole('button', { name: /Админка/ }).click()
    await expect(page.getByTestId('admin-tabs')).toBeVisible()
  }
  /** Вкладка «Связь» → Опросы → «Новый опрос». */
  async function openBuilder(page: Page) {
    await openAdmin(page)
    await page.getByTestId('admin-tab-feedback').click()
    await page.getByRole('tab', { name: /Опросы/ }).click()
    await page.getByTestId('survey-new').click()
  }
  const stepTitle = (page: Page) => page.getByTestId('survey-step-title')
  const card = (page: Page, i: number) => page.getByTestId(`survey-question-${i}`)

  test('a form is built from a ready-made one with one question changed, walked through as a user and sent to oneself', async ({ page }) => {
    const calls = await setup(page, { me: owner })
    await openBuilder(page)

    await expect(stepTitle(page)).toHaveText('Выбери опрос')
    await expect(page.locator('[data-testid^="survey-preset-"]')).toHaveCount(4)
    await expect(page.getByTestId('survey-preset-paid')).toContainText('Что мне сделать в TraleBot в первую очередь?')
    await expect(page.getByTestId('survey-preset-left')).toContainText('Что помешало заниматься дальше?')
    await fits(page)
    await shot(page, 'form-1-choose', true)
    await page.getByTestId('survey-preset-users').click()

    await expect(stepTitle(page)).toHaveText('Вопросы')
    await expect(page.getByTestId('survey-preview')).toContainText(`${intro}\n\n${ifGone.text}`)
    await expect(page.locator('[data-testid^="survey-question-open-"]')).toHaveCount(5)
    await expect(card(page, 0)).toContainText('Вопрос 1 · в боте')
    await expect(card(page, 4)).toContainText('свободный ответ')
    for (const control of await page.getByTestId('survey-questions').getByRole('button').all()) {
      const box = (await control.boundingBox())!
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
    }
    await fits(page)
    await shot(page, 'form-2-questions', true)

    // Один вопрос — на своём экране: убрать вариант, взять готовый, выключить «Другое».
    await page.getByTestId('survey-question-open-1').click()
    const editor = page.getByTestId('survey-question-editor')
    await expect(editor).toContainText('Вопрос 2 из 5')
    await expect(page.getByTestId('survey-questions')).toHaveCount(0)
    await page.getByRole('button', { name: 'Убрать вариант Учебник или YouTube' }).click()
    await fits(page)
    await shot(page, 'form-3-question', true)
    await page.getByTestId('survey-option-1').click()
    await page.getByLabel('Вариант 2').fill('Duolingo и другие приложения')
    await page.getByLabel('Вариант 2').press('Enter')
    await page.getByTestId('survey-question-done').click()
    await expect(card(page, 1)).toContainText('Репетитор или курсы · Duolingo и другие приложения · Только TraleBot · Другое')

    // Добавить вопрос: готовые (те, которых в форме ещё нет) и свои.
    await page.getByRole('button', { name: 'Убрать вопрос 5' }).click()
    await page.getByTestId('survey-add-question').click()
    await expect(page.getByTestId('survey-bank')).toContainText(paywallQuestion.text)
    await expect(page.getByTestId('survey-bank')).not.toContainText(whyGeorgian.text)
    await fits(page)
    await shot(page, 'form-4-add-question', true)
    await page.getByTestId('survey-bank').getByRole('button', { name: new RegExp(lastAnnoyed.text.slice(0, 20)) }).click()
    await expect(page.locator('[data-testid^="survey-question-open-"]')).toHaveCount(5)

    // Прогон «как пользователь»: ничего не записывается и никуда не уходит.
    await page.getByTestId('survey-try').click()
    await expect(page.getByTestId('survey-try-form')).toContainText('Ответы никуда не записываются')
    await expect(page.getByTestId('survey-progress')).toHaveText('Вопрос 1 из 5')
    await page.getByRole('radio', { name: 'Могу и без него' }).click()
    await page.getByTestId('survey-page-next').click()
    await expect(page.getByTestId('survey-progress')).toHaveText('Вопрос 2 из 5')
    await expect(page.getByRole('radio')).toHaveText(['Репетитор или курсы', 'Duolingo и другие приложения', 'Только TraleBot', 'Другое'])
    await fits(page)
    await shot(page, 'form-5-try', true)
    await page.getByRole('button', { name: 'Назад' }).first().click()
    await expect(stepTitle(page)).toHaveText('Вопросы')
    await page.getByTestId('survey-next').click()

    await expect(stepTitle(page)).toHaveText('Кому отправить')
    await expect(page.getByTestId('survey-audience-activeLately')).toContainText('61')
    await expect(page.getByTestId('survey-audience-inactiveLong')).toContainText('512')
    await fits(page)
    await shot(page, 'form-6-audience', true)
    await page.getByTestId('survey-audience-activeLately').click()
    await page.getByTestId('survey-next').click()

    await expect(stepTitle(page)).toHaveText('Отправка')
    await expect(page.getByTestId('survey-summary')).toContainText('Вопросов: 5 — первый в боте, остальные в мини-аппе. Кому: занимались за последние 30 дней — 61 чел.')
    await expect(page.getByTestId('survey-send')).toBeDisabled()
    await page.getByTestId('survey-send-me').click()

    await expect(page.getByTestId('survey-note')).toContainText('пройди форму до конца')
    expect(calls.prepared).toHaveLength(1)
    const sent = calls.prepared[0]
    expect([sent.key, sent.newSurveySlug, sent.audience, sent.sampleSize, sent.dryRun]).toEqual(['', 'users-test', 'owner', null, false])
    expect(sent.survey.intro).toBe(intro)
    expect(sent.survey.questions.map((q: any) => q.text)).toEqual([ifGone.text, whatElseNow.text, whyGeorgian.text, lastHelped.text, lastAnnoyed.text])
    expect(sent.survey.questions[1]).toMatchObject({ kind: 'choice', options: ['Репетитор или курсы', 'Duolingo и другие приложения', 'Только TraleBot'], allowOther: true })
    expect(sent.survey.questions[0]).toMatchObject({ optionKeys: ['very', 'somewhat', 'indifferent', 'unused'], headlineOption: 'very', headlineWithout: 'unused' })
    expect(calls.sent).toEqual(['survey-2026-10-users-test'])
    await expect(page.getByTestId('survey-send')).toBeDisabled()
    await fits(page)
    await shot(page, 'form-7-send', true)
    expect(calls.formAnswers).toEqual([])
  })

  test('the headline number survives renamed buttons, and the builder warns when it is lost', async ({ page }) => {
    const calls = await setup(page, { me: owner })
    await openBuilder(page)
    await page.getByTestId('survey-preset-users').click()

    await expect(page.getByTestId('survey-preview')).toContainText(`${intro}\n\n${ifGone.text}`)
    await expect(page.locator('[data-testid^="survey-question-open-"]')).toHaveCount(5)
    await expect(card(page, 4)).toContainText(lastAnnoyed.text)
    await expect(page.getByTestId('survey-question-headline-0')).toHaveText('с главной цифрой в результатах')
    await fits(page)
    await shot(page, 'form-10-paid-questions', true)

    await page.getByTestId('survey-question-open-0').click()
    await page.getByTestId('survey-option-0').click()
    await page.getByLabel('Вариант 1').fill('Будет очень жаль')
    await page.getByLabel('Вариант 1').press('Enter')
    await expect(page.getByTestId('survey-headline-ok')).toContainText('доля «Будет очень жаль» среди ответивших, не считая тех, кто выбрал «Уже не пользуюсь»')
    await fits(page)
    await shot(page, 'form-11-headline-kept', true)
    await page.getByTestId('survey-question-done').click()
    await page.getByTestId('survey-next').click()
    await page.getByTestId('survey-audience-paying').click()
    await page.getByTestId('survey-next').click()
    await page.getByTestId('survey-send-me').click()
    await expect(page.getByTestId('survey-note')).toContainText('пройди форму до конца')
    expect(calls.prepared[0].newSurveySlug).toBe('users-test')
    expect(calls.prepared[0].survey.intro).toBe(intro)
    expect(calls.prepared[0].survey.questions[0]).toMatchObject({
      options: ['Будет очень жаль', 'Полезен, но обойдусь', 'Могу и без него', 'Уже не пользуюсь'],
      optionKeys: ['very', 'somewhat', 'indifferent', 'unused'], headlineOption: 'very', headlineWithout: 'unused',
    })

    await page.getByTestId('survey-back').click()
    await page.getByTestId('survey-back').click()
    await page.getByTestId('survey-question-open-0').click()
    await page.getByRole('button', { name: 'Убрать вариант Уже не пользуюсь' }).click()
    await expect(page.getByTestId('survey-headline-ok')).toHaveCount(0)
    await expect(page.getByTestId('survey-headline-lost')).toContainText('Главной цифры по этому вопросу в результатах не будет')
    await fits(page)
    await shot(page, 'form-12-headline-lost', true)
    await page.getByTestId('survey-question-done').click()
    await expect(page.getByTestId('survey-question-headline-0')).toContainText('главной цифры в результатах не будет')

    await page.getByRole('button', { name: 'Убрать вопрос 1' }).click()
    await expect(page.getByTestId('survey-headline-removed')).toContainText('Ты его убрал, цифры в результатах не будет')
    await fits(page)
    await shot(page, 'form-13-headline-question-removed', true)
  })

  test('the builder explains why a question cannot stand first', async ({ page }) => {
    await setup(page, { me: owner })
    await openBuilder(page)
    await page.getByTestId('survey-preset-users').click()

    await page.getByRole('button', { name: 'Поднять вопрос 3' }).click()
    await page.getByRole('button', { name: 'Поднять вопрос 2' }).click()

    await expect(card(page, 0)).toContainText(whyGeorgian.text)
    await expect(page.getByTestId('survey-question-problem-0')).toHaveText('Первый вопрос приходит в бот кнопками — у него не больше 4 вариантов. Убери лишние или поставь первым другой вопрос.')
    await expect(page.getByTestId('survey-next')).toBeDisabled()
    await expect(page.getByTestId('survey-try')).toBeDisabled()
    await fits(page)
    await shot(page, 'form-2-questions-problem', true)

    await page.getByRole('button', { name: 'Опустить вопрос 1' }).click()
    await expect(page.getByTestId('survey-problem')).toHaveCount(0)
    await expect(page.getByTestId('survey-next')).toBeEnabled()
  })

  test('a survey left half sent is found again, finished, and sent to the rest of the group', async ({ page }) => {
    const calls = await setup(page, { me: owner })
    page.on('dialog', dialog => dialog.accept())
    await openBuilder(page)
    await expect(page.getByTestId('survey-unfinished')).toHaveCount(0)
    await page.getByTestId('survey-preset-users').click()
    await page.getByTestId('survey-next').click()
    await page.getByTestId('survey-next').click()
    await page.getByTestId('survey-pick').click()
    await expect(page.getByTestId('survey-status')).toContainText('Выбрано 100 · ждут 100')
    await expect(page.getByTestId('survey-back')).toHaveCount(0)
    await page.getByTestId('survey-send').click()
    await expect(page.getByTestId('survey-status')).toContainText('ждут 75 · дошло 25')

    // Владелец закрыл конструктор посередине и вернулся позже.
    await page.getByTestId('admin-close').click()
    await expect(page.getByTestId('feedback-surveys')).toContainText('не дослано: отправлено 25 из 100')
    await page.getByTestId('survey-new').click()

    const left = page.getByTestId('survey-unfinished')
    await expect(left).toContainText(ifGone.text)
    await expect(left).toContainText('отправлено 25 из 100')
    await expect(left).not.toContainText('survey-2026')
    await expect(page.getByTestId('survey-preset-users')).toBeVisible()
    await fits(page)
    await shot(page, 'survey-resume-1-unfinished', true)
    await left.getByRole('button', { name: 'Продолжить' }).click()

    await expect(stepTitle(page)).toHaveText('Отправка')
    await expect(page.getByTestId('survey-preview')).toContainText(ifGone.text)
    await expect(page.getByTestId('survey-summary')).toContainText('Вопросов: 5')
    await expect(page.getByTestId('survey-status')).toContainText('Выбрано 100 · ждут 75 · дошло 25')
    await expect(page.getByTestId('survey-send')).toBeEnabled()
    await expect(page.getByTestId('survey-pick')).toBeDisabled()
    await fits(page)
    await shot(page, 'survey-resume-2-sending', true)

    for (const waiting of [50, 25, 0]) {
      await page.getByTestId('survey-send').click()
      await expect(page.getByTestId('survey-status')).toContainText(`ждут ${waiting} ·`)
    }
    await expect(page.getByTestId('survey-send')).toBeDisabled()
    await expect(page.getByTestId('survey-send-hint')).toContainText('Можно выбрать остальных')
    await fits(page)
    await shot(page, 'survey-resume-3-sample-done', true)

    // Пробная группа получила всё — из того же шага выбираются остальные, под тем же именем и с той же формой.
    await page.getByRole('button', { name: 'Выбрать всех остальных' }).click()
    await expect(page.getByTestId('survey-status')).toContainText('Выбрано 553 · ждут 453 · дошло 100')
    await expect(page.getByTestId('survey-send')).toBeEnabled()
    const rest = calls.prepared.at(-1)
    expect([rest.key, rest.audience, rest.sampleSize, rest.dryRun]).toEqual([NEW, 'accessEnded', null, false])
    expect(rest.survey.questions.map((q: any) => q.text)).toEqual(users.map(q => q.text))
    await fits(page)
    await shot(page, 'survey-resume-4-rest-picked', true)

    // И из «Отзывов» к недосланному опросу тоже есть дорога.
    await page.getByTestId('survey-open-results').click()
    await expect(page.getByTestId('feedback-survey-unfinished')).toContainText('Не дослано: отправлено 100 из 553')
    await fits(page)
    await shot(page, 'survey-resume-5-results', true)
    await page.getByTestId('feedback-survey-resume').click()
    await expect(stepTitle(page)).toHaveText('Отправка')
    await expect(page.getByTestId('survey-status')).toContainText('Выбрано 553 · ждут 453 · дошло 100')
  })

  test('the form for those who paid carries a month: one button in the chat, the days and the caption can be changed, and it is sent to oneself', async ({ page }) => {
    const calls = await setup(page, { me: owner })
    await openBuilder(page)

    await expect(page.getByTestId('survey-preset-paid')).toContainText('вопросов: 4 · подарок: 30 дн. доступа')
    await fits(page)
    await shot(page, 'paid-builder-1-presets', true)
    await page.getByTestId('survey-preset-paid').click()

    await expect(page.getByTestId('survey-preview')).toHaveText(`${paidIntro}Ответить на вопросы`)
    await expect(page.getByTestId('survey-how')).toContainText('Подарок включится после последнего вопроса')
    await expect(page.locator('[data-testid^="survey-question-open-"]')).toHaveCount(4)
    await expect(card(page, 0)).not.toContainText('в боте')
    await expect(card(page, 1)).toContainText('Уроки · Мой словарь и перевод слов · Повторение и квизы · Глаголы · Алфавит · Другое')
    await expect(card(page, 3)).toContainText('свободный ответ')
    await expect(page.getByTestId('survey-gift-days')).toHaveValue('30')
    await expect(page.getByTestId('survey-gift-button')).toHaveValue('Ответить на вопросы')
    await expect(page.getByTestId('survey-gift-rules')).toContainText('включается после последнего вопроса — тому, кто ответил хотя бы на один')
    await expect(page.getByTestId('survey-gift-rules')).toContainText('действующая подписка или пробный период продлеваются на 30 дн. от своего конца')
    await expect(page.getByTestId('survey-problem')).toHaveCount(0)
    for (const control of [page.getByTestId('survey-gift-days'), page.getByTestId('survey-gift-button')]) {
      expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    }
    await fits(page)
    await shot(page, 'paid-builder-2-questions-and-gift', true)

    // Другое число дней — напоминание поправить обещание; ноль — обычный опрос с первым вопросом в боте.
    await page.getByTestId('survey-gift-days').fill('14')
    await expect(page.getByTestId('survey-gift-text-warning')).toContainText('обещают месяц')
    await page.getByTestId('survey-gift-days').fill('0')
    await expect(page.getByTestId('survey-preview')).toContainText('Как у тебя сейчас с грузинским?Занимаюсь регулярно')
    await expect(card(page, 0)).toContainText('в боте')
    await page.getByTestId('survey-gift-days').fill('30')
    await expect(page.getByTestId('survey-preview')).toHaveText(`${paidIntro}Ответить на вопросы`)

    // Как пользователь: сразу первый вопрос со строкой о подарке, подарок — на последнем экране.
    await page.getByTestId('survey-try').click()
    await expect(page.getByTestId('survey-progress')).toHaveText('Вопрос 1 из 4')
    await expect(page.getByTestId('survey-gift-promise')).toHaveText('Четыре коротких вопроса — и месяц полного доступа твой')
    for (const who of await page.getByRole('radiogroup', { name: 'Чьими глазами смотреть' }).getByRole('radio').all()) {
      expect((await who.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    }
    await fits(page)
    await shot(page, 'paid-builder-3-preview-first-question', true)
    await page.getByTestId('survey-preview-who-addedToSubscription').click()
    await page.getByRole('radio', { name: 'Занимаюсь регулярно' }).click()
    await page.getByTestId('survey-page-next').click()
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Пропустить вопрос' }).click()
    await expect(page.getByTestId('survey-gift-title')).toHaveText('Месяц полного доступа добавлен')
    await expect(page.getByTestId('survey-gift-line')).toContainText('Подписка теперь действует до')
    await shot(page, 'paid-builder-3b-preview-subscriber-thanks', true)
    await page.getByTestId('survey-preview-who-lifetime').click()
    await expect(page.getByTestId('survey-gift-promise')).toContainText('Спасибо за поддержку!')
    await page.getByTestId('survey-preview-who-given').click()
    for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Пропустить вопрос' }).click()
    await expect(page.getByTestId('survey-gift-title')).toHaveText('Ответь хотя бы на один вопрос, и месяц твой')
    await page.getByRole('button', { name: 'Закрыть предпросмотр' }).click()

    await page.getByTestId('survey-next').click()
    await page.getByTestId('survey-audience-proLapsed').click()
    await page.getByTestId('survey-next').click()
    await expect(page.getByTestId('survey-summary')).toContainText('Вопросов: 4 — все в мини-аппе. Подарок: 30 дн. доступа после последнего вопроса.')
    await fits(page)
    await shot(page, 'paid-builder-4-sending', true)
    await page.getByTestId('survey-send-me').click()
    await expect(page.getByTestId('survey-note')).toContainText('дни тебе не начисляются')
    expect(calls.prepared[0]).toMatchObject({ key: '', newSurveySlug: 'paid-test', audience: 'owner', buttonText: 'Ответить на вопросы', buttonQuery: null, giftDays: 30, dryRun: false })
    expect(calls.prepared[0].survey.intro).toBe(paidIntro)
    expect(calls.prepared[0].survey.questions.map((q: { text: string }) => q.text)).toEqual(paid.map(q => q.text))
    expect(calls.sent).toEqual(['survey-2026-10-paid-test'])
  })

  test('«Отзывы» of a gift survey: opened, answered, reached the end, got the gift — and the screen does not need the headline number', async ({ page }) => {
    await setup(page, { me: owner })
    const PAID = 'survey-2026-10-paid'
    const summary = { key: PAID, title: howIsGeorgian.text, questions: 4, createdAtUtc: at(9, '08:00'), audience: 'proLapsed', picked: 6, pending: 0, giftDays: 30,
      funnel: { sent: 6, answeredFirst: 3, openedForm: 5, finished: 2, gifted: 2, answered: 3 } }
    const counts = (q: { options: string[] }, numbers: number[]) => [...q.options, 'Другое'].map((option, i) => ({ option, count: numbers[i] ?? 0 }))
    await page.route(`**/api/admin/feedback/surveys/${PAID}*`, (route) => route.fulfill({ json: {
      summary, segment: null, written: [],
      questions: [
        { id: 'q1', text: howIsGeorgian.text, kind: 'choice', answered: 3, options: counts(howIsGeorgian, [1, 1, 1, 0, 0]), headline: null, texts: [] },
        { id: 'q2', text: mostUseful.text, kind: 'choice', answered: 3, options: counts(mostUseful, [1, 1, 0, 1, 0, 0]), headline: null, texts: [] },
        { id: 'q3', text: whatElseNow.text, kind: 'choice', answered: 2, options: counts(whatElseNow, [1, 0, 0, 1, 0]), headline: null, texts: [] },
        { id: 'q4', text: doFirst.text, kind: 'text', answered: 1, options: [], headline: null, texts: [{ id: 's9', kind: 'survey', campaignKey: PAID, questionId: 'q4', option: null, text: 'Больше глаголов движения', atUtc: at(9, '10:00'), telegramId: 5000000301 }] },
      ],
    } }))
    await page.route(/\/api\/admin\/feedback\?/, (route) => route.fulfill({ json: { ...overview, unanswered: 0, surveys: [summary, ...overview.surveys], recent: [] } }))
    await openAdmin(page)
    await page.getByTestId('admin-tab-feedback').click()
    await page.getByRole('tab', { name: /Опросы/ }).click()

    await expect(page.getByTestId(`feedback-open-survey-${PAID}`)).toContainText('получили 6 · открыли 5 · ответили 3 · подарок 2')
    await page.getByTestId(`feedback-open-survey-${PAID}`).click()
    await expect(page.getByTestId('feedback-funnel')).toHaveText('получили6открыли5 · 83%ответили хотя бы на один вопрос3 · 50%дошли до конца2 · 33%получили подарок2 · 33%')
    await expect(page.getByTestId('feedback-survey')).toContainText('подарок: 30 дн. доступа')
    await expect(page.getByTestId('feedback-headline')).toHaveCount(0)
    await expect(page.getByTestId('feedback-question-q1')).not.toContainText('в боте')
    await expect(page.getByTestId('feedback-question-q2')).toContainText('Мой словарь и перевод слов1 · 33%')
    await expect(page.getByTestId('feedback-question-q4')).toContainText('Больше глаголов движения')
    await fits(page)
    await shot(page, 'paid-results-1-funnel', true)
  })

  test('«Отзывы»: a survey shows how far people got and every question; answers narrow to one option of the first question', async ({ page }) => {
    await setup(page, { me: owner })
    await openAdmin(page)
    await page.getByTestId('admin-tab-feedback').click()
    await page.getByRole('tab', { name: /Опросы/ }).click()

    const list = page.getByTestId('feedback-surveys')
    await expect(list.getByTestId(`feedback-open-survey-${KEY}`)).toContainText(ifGone.text)
    await expect(list.getByTestId(`feedback-open-survey-${KEY}`)).toContainText('8 октября · занимались за последние 30 дней · вопросов: 5')
    await expect(list.getByTestId(`feedback-open-survey-${KEY}`)).toContainText('получили 61 · ответили 34 · дошли до конца 15')
    await expect(list).not.toContainText('survey-2026')
    await fits(page)
    await shot(page, 'form-8-feedback-list', true)

    await list.getByTestId(`feedback-open-survey-${KEY}`).click()
    await expect(page.getByTestId('feedback-funnel')).toHaveText('получили61ответили на первый вопрос34 · 56%открыли форму в мини-аппе22 · 36%дошли до конца15 · 25%')
    await expect(page.getByTestId('feedback-headline')).toHaveText('47%«Без него никак» — 14 из 30 (без тех, кто ответил «Уже не пользуюсь»)')
    await expect(page.getByTestId('feedback-question-q2')).toContainText('Репетитор или курсы7 · 33%')
    await expect(page.getByTestId('feedback-question-q2')).toContainText('Разговариваю с соседями')
    await expect(page.getByTestId('feedback-question-q4')).toContainText('В аптеке: вспомнил')
    await expect(page.getByTestId('feedback-question-q4')).toContainText('Честно — не помню.')
    await fits(page)
    await shot(page, 'form-9-results', true)

    await page.getByTestId('feedback-segments').getByRole('button', { name: 'Без него никак' }).click()
    await expect(page.getByTestId('feedback-question-q2')).toContainText('Репетитор или курсы6 · 55%')
    await expect(page.getByTestId('feedback-question-q2')).not.toContainText('Разговариваю с соседями')
    await expect(page.getByTestId('feedback-question-q4')).not.toContainText('Честно — не помню.')
    await expect(page.getByTestId('feedback-funnel')).toContainText('получили61')
    await fits(page)
    await shot(page, 'form-9-results-segment', true)

    await page.getByRole('button', { name: 'Назад' }).click()
    await page.getByRole('tab', { name: 'Экран покупки' }).click()
    await expect(page.getByTestId('feedback-paywall')).toContainText('Спросили 41 · ответили 26')
    await expect(page.getByTestId('feedback-paywall')).toContainText('Месяц ещё ладно')
    await expect(page.getByTestId('feedback-paywall')).not.toContainText('expensive')
    await fits(page)
    await shot(page, 'survey-7-paywall-answers', true)

    await page.getByRole('button', { name: 'Назад' }).click()
    await expect(page.getByRole('button', { name: /Админка/ })).toBeVisible()
  })

  test('the owner answers a person, the person sees the answer and writes back, and the status follows', async ({ page }) => {
    const calls = await setup(page, { me: owner })
    await openAdmin(page)
    await page.getByTestId('admin-tab-feedback').click()
    await expect(page.getByTestId('admin-tab-badge-feedback')).toHaveText('2')
    await page.getByRole('tab', { name: /Сообщения/ }).click()

    const person = page.getByTestId('feedback-thread-5000000101')
    await expect(person).toContainText('новое')
    await expect(person).toContainText('Хочу слышать, как звучит слово')
    await expect(page.getByRole('radio', { name: 'Без ответа · 2' })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByTestId('feedback-thread-5000000104')).toHaveCount(0)
    await page.getByRole('radio', { name: 'Все' }).click()
    await expect(page.getByTestId('feedback-thread-5000000104')).toContainText('отвечено')
    await expect(page.getByTestId('feedback-thread-5000000106')).toContainText('не требует ответа')
    await fits(page)
    await shot(page, 'reply-1-list', true)
    await person.click()

    // Переписка: его тексты с подписью, откуда они; ответ с предпросмотром сообщения бота.
    await expect(page.getByTestId('thread-theirs')).toHaveCount(2)
    await expect(page.getByTestId('thread-theirs').first()).toContainText(`опрос: ${lastAnnoyed.text}`)
    await expect(page.getByTestId('thread-theirs').nth(1)).toContainText('письмо автору')
    await expect(page.getByTestId('thread-status')).toHaveText('новое')
    await expect(page.getByTestId('thread-send')).toBeDisabled()
    await page.getByLabel('Твой ответ').fill('Спасибо! Озвучку своих слов сделаю в ноябре.')
    await expect(page.getByTestId('thread-preview')).toContainText('Твоё сообщение: «Хочу слышать, как звучит слово, которое я добавил в словарь, а не только читать его.»')
    await expect(page.getByTestId('thread-preview')).toContainText('Дима, автор TraleBot: Спасибо! Озвучку своих слов сделаю в ноябре.')
    await fits(page)
    await shot(page, 'reply-2-thread', true)
    await page.getByTestId('thread-send').dblclick()

    await expect(page.getByTestId('thread-note')).toHaveText('Ответ отправлен.')
    await expect(page.getByTestId('thread-status')).toHaveText('отвечено')
    await expect(page.getByTestId('thread-owner')).toContainText('Спасибо! Озвучку своих слов сделаю в ноябре.')
    await expect(page.getByTestId('thread-dismiss')).toHaveCount(0)
    expect(calls.replies).toHaveLength(1)
    expect(calls.replies[0]).toMatchObject({ text: 'Спасибо! Озвучку своих слов сделаю в ноябре.', quoteId: 't2' })
    expect(calls.replies[0].token).toMatch(/.{8,}/)
    await fits(page)
    await shot(page, 'reply-3-thread-sent', true)

    // Человек нажал «Ответить» под сообщением бота: мини-апп открывает «Написать автору» с перепиской.
    await page.goto('/?playwright=1&screen=feedback&thread=1')
    await expect(page.getByTestId('feedback-thread-owner')).toContainText('Спасибо! Озвучку своих слов сделаю в ноябре.')
    await expect(page.getByTestId('feedback-thread-mine')).toHaveCount(2)
    await expect(page.getByTestId('feedback-screen')).toContainText('Отвечу сюда же, в чат с ботом.')
    await expect(page.getByTestId('feedback-screen')).not.toContainText('чат поддержки')
    await page.getByLabel('Твоё сообщение').fill('Здорово, жду! А падежи покороче будут?')
    await fits(page)
    await shot(page, 'reply-4-user-screen', true)
    await page.getByRole('button', { name: 'Отправить' }).click()
    await expect(page.getByTestId('feedback-sent')).toContainText('Отвечу сюда же, в чат с ботом.')

    // У владельца человек снова наверху — «человек ответил», и его ответ в той же ленте.
    await openAdmin(page)
    await expect(page.getByTestId('admin-tab-badge-feedback')).toHaveText('2')
    await page.getByTestId('admin-tab-feedback').click()
    await page.getByRole('tab', { name: /Сообщения/ }).click()
    await expect(page.getByTestId('feedback-thread-5000000101')).toContainText('человек ответил')
    await expect(page.getByTestId('feedback-thread-5000000101')).toContainText('Здорово, жду! А падежи покороче будут?')
    await fits(page)
    await shot(page, 'reply-5-list-replied-back', true)
    await page.getByTestId('feedback-thread-5000000101').click()
    await expect(page.getByTestId('thread-theirs')).toHaveCount(3)
    await expect(page.getByTestId('thread-status')).toHaveText('человек ответил')

    // «Не требует ответа» убирает из неотвеченных и ничего не отправляет.
    await page.getByTestId('thread-dismiss').click()
    await expect(page.getByTestId('thread-status')).toHaveText('не требует ответа')
    await expect(page.getByTestId('thread-note')).toHaveText('Убрано из неотвеченных. Человеку ничего не ушло.')
    expect(calls.dismissed).toEqual([5000000101])
    expect(calls.replies).toHaveLength(1)
    await page.getByRole('button', { name: 'Назад' }).click()
    await expect(page.getByRole('radio', { name: 'Без ответа · 1' })).toBeVisible()
  })

  test('«Ответить» next to a text opens the conversation quoting that text; a blocked bot is said in plain words', async ({ page }) => {
    const calls = await setup(page, { me: owner, delivery: 'blocked' })
    await openAdmin(page)
    await page.getByTestId('admin-tab-feedback').click()
    await page.getByRole('tab', { name: 'Экран покупки' }).click()
    await expect(page.getByTestId('feedback-paywall').getByRole('button', { name: 'Ответить' })).toHaveCount(1)
    await fits(page)
    await shot(page, 'reply-6-paywall-answers', true)

    await page.getByRole('tab', { name: /Опросы/ }).click()
    await page.getByTestId(`feedback-open-survey-${KEY}`).click()
    await page.getByTestId('feedback-question-q5').getByRole('button', { name: 'Ответить' }).first().click()
    await expect(page.getByTestId('feedback-thread')).toBeVisible()
    await page.getByLabel('Твой ответ').fill('Привет! Расскажи подробнее?')
    await page.getByTestId('thread-send').click()

    await expect(page.getByTestId('thread-note')).toHaveText('Ответ записан, но человек заблокировал бота — ответ не доставлен.')
    await expect(page.getByTestId('thread-delivery')).toHaveText('человек заблокировал бота — ответ не доставлен')
    await expect(page.getByTestId('thread-unreachable')).toBeVisible()
    // Открылась переписка автора именно этого текста (подменённый сервер отдаёт одну и ту же ленту — цитату проверяет тест компонента).
    expect(calls.threadsOpened[0]).toBe('/5000000206')
    await fits(page)
    await shot(page, 'reply-7-blocked', true)
    await page.getByRole('button', { name: 'Назад' }).click()
    await expect(page.getByTestId('feedback-survey')).toBeVisible()
  })
})
