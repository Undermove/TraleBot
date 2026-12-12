import type { Screen } from '../types'

/**
 * Ссылки на подарок. Кнопка бота после /start gift_<код> открывает мини-апп с ?screen=gift-open&code=<код>;
 * ссылка t.me/<бот>/app?startapp=gift_<код> приносит тот же код в start_param. ?screen=gift — кнопка рассылки:
 * сразу экран покупки подарка. Выбор уровня для этого не нужен.
 */
export function parseGiftLink(search: URLSearchParams, startParam?: string | null): Screen | null {
  const screen = search.get('screen')
  if (screen === 'gift') return { kind: 'gift' }
  if (screen === 'gift-open') {
    const code = cleanCode(search.get('code'))
    return code ? { kind: 'gift-open', code } : null
  }
  if (startParam && /^gift_/i.test(startParam)) {
    const code = cleanCode(startParam.slice(5))
    return code ? { kind: 'gift-open', code } : null
  }
  return null
}

function cleanCode(raw: string | null): string | null {
  const code = (raw ?? '').trim().toUpperCase()
  return /^[A-Z0-9]{1,16}$/.test(code) ? code : null
}

/** Часы сервера: сдвиг от часов телефона, чтобы отсчёт и конец акции не зависели от неверного времени на телефоне. */
export function serverClock(serverNowUtc: string | undefined | null, localNow: number = Date.now()): () => number {
  const server = serverNowUtc ? Date.parse(serverNowUtc) : NaN
  const offset = Number.isFinite(server) ? server - localNow : 0
  return () => Date.now() + offset
}

export interface Left {
  days: number
  hours: number
  minutes: number
  seconds: number
  totalMs: number
}

export function timeLeft(untilUtc: string | number, now: number): Left | null {
  const until = typeof untilUtc === 'number' ? untilUtc : Date.parse(untilUtc)
  const ms = until - now
  if (!Number.isFinite(ms) || ms <= 0) return null
  const s = Math.floor(ms / 1000)
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60, totalMs: ms }
}

/** «26 д 9 ч», в последний день — «9 ч 12 мин», в последний час — «12 мин». */
export function formatLeft(left: Left | null): string {
  if (!left) return ''
  if (left.days > 0) return `${left.days} д ${left.hours} ч`
  if (left.hours > 0) return `${left.hours} ч ${left.minutes} мин`
  return `${Math.max(1, left.minutes)} мин`
}

/** «Год» → «Год грузинского», для заголовка открытки получателя. */
export function giftTitle(plan: string): string {
  return plan === 'HalfYear' ? 'Полгода' : 'Год'
}

/** Pro открыт на 12 / 6 месяцев. */
export function giftMonths(days: number): string {
  const m = Math.round(days / 30.4)
  return m === 12 ? '12 месяцев' : m === 6 ? '6 месяцев' : `${days} дней`
}
