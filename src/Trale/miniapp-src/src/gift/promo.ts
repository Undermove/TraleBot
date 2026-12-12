import { useEffect, useState } from 'react'
import { gifts, type GiftPromoDto } from '../api'
import { formatLeft, serverClock, timeLeft, type Left } from './giftLogic'

// Акция одна на всё приложение: спрашиваем сервер один раз за запуск, баннеры на главной и в шторке покупки
// и экран подарка читают один ответ.
let cached: Promise<{ promo: GiftPromoDto; now: () => number } | null> | null = null

export function loadGiftPromo() {
  if (!cached) {
    cached = gifts.promo()
      .then((promo) => ({ promo, now: serverClock(promo.serverNowUtc) }))
      .catch(() => { cached = null; return null })
  }
  return cached
}

/** Для тестов: забыть ответ сервера. */
export function forgetGiftPromo() { cached = null }

/** Тикающий отсчёт до момента по часам сервера; раз в секунду или раз в минуту. */
export function useCountdown(untilUtc: string | null | undefined, now: () => number, everyMs = 1000): Left | null {
  const [, tick] = useState(0)
  useEffect(() => {
    if (!untilUtc) return
    const t = setInterval(() => tick((n) => n + 1), everyMs)
    return () => clearInterval(t)
  }, [untilUtc, everyMs])
  return untilUtc ? timeLeft(untilUtc, now()) : null
}

/** Акция идёт: сервер говорит, что она открыта, и по его часам конец ещё не наступил. */
export function useGiftPromo() {
  const [state, setState] = useState<{ promo: GiftPromoDto; now: () => number } | null>(null)
  useEffect(() => {
    let alive = true
    loadGiftPromo().then((s) => { if (alive) setState(s) })
    return () => { alive = false }
  }, [])
  const left = useCountdown(state?.promo.active ? state.promo.endsAtUtc : null, state?.now ?? Date.now, 30_000)
  const active = Boolean(state?.promo.active && left)
  return { promo: state?.promo ?? null, now: state?.now ?? Date.now, left, leftText: formatLeft(left), active }
}

// Баннер в шторке покупки открывает экран подарка, а шторку показывают разные экраны — переход через App.
type Listener = () => void
const listeners = new Set<Listener>()
export function onOpenGift(fn: Listener) { listeners.add(fn); return () => { listeners.delete(fn) } }
export function openGift() { listeners.forEach((fn) => fn()) }
