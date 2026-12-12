import React, { useEffect, useRef, useState } from 'react'
import Mascot from './Mascot'
import LoaderLetter from './LoaderLetter'
import PaywallDeclineQuestion from './PaywallDeclineQuestion'
import PaywallFollowUpSheet, { useCountdown } from './PaywallFollowUp'
import { api, feedback, type PaywallFollowUp } from '../api'
import { appEvents } from '../analytics/appEvents'
import GiftBanner from '../gift/GiftBanner'
import { openGift } from '../gift/promo'

export type PaywallTrigger = 'module' | 'vocabulary_limit'

interface Props {
  trigger: PaywallTrigger
  onClose: () => void
  onPurchaseSuccess: () => void
  /** «Задать вопрос» после ответа «Непонятно» — открыть экран «Написать автору». */
  onAskQuestion?: () => void
}

interface Plan {
  id: string
  payloadId: string
  stars: number
  regularStars?: number
  /** Цена без разовой скидки — зачёркнута, пока скидка действует. */
  fullStars?: number
  durationDays: number | null
  title: string
  description: string
}

type State = 'default' | 'loading-plans' | 'loading-invoice' | 'waiting-payment' | 'success' | 'error'

const FOLLOW_UP_LABEL: Record<PaywallFollowUp['kind'], string> = {
  discount: 'Скидка для тебя',
  unclear: 'Что даёт Pro',
  ask: 'Когда Pro станет нужен?',
}

/** Сколько шторка ждёт решения сервера о вопросе, прежде чем просто закрыться. */
const QUESTION_WAIT_MS = 2000

// Default/recommended plan highlighted first by the UI.
const RECOMMENDED_PLAN = 'Year'

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
/** «1 декабря» — день по Тбилиси (UTC+4, без перехода на летнее время). */
export function tbilisiDay(utc: string, withTime = false): string {
  const d = new Date(new Date(utc).getTime() + 4 * 3600_000)
  const time = `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${withTime ? `, ${time}` : ''}`
}

/**
 * Pro paywall bottom sheet with tier selection.
 * Opens Telegram Stars invoice natively inside the mini-app via
 * Telegram.WebApp.openInvoice(url) — no context switch to chat.
 */
export default function ProPaywall({ trigger, onClose, onPurchaseSuccess, onAskQuestion }: Props) {
  const [visible, setVisible] = useState(false)
  const [state, setState] = useState<State>('loading-plans')
  const [plans, setPlans] = useState<Plan[]>([])
  const [selectedPlan, setSelectedPlan] = useState<string>(RECOMMENDED_PLAN)
  const [riseAt, setRiseAt] = useState<string | null>(null)
  const [keepsOldPrices, setKeepsOldPrices] = useState(false)
  const [offerEndsAt, setOfferEndsAt] = useState<string | null>(null)
  // Разовая скидка после ответа «Дорого»: до когда и сколько процентов. Видна и при следующих открытиях, пока идёт.
  const [discountEndsAt, setDiscountEndsAt] = useState<string | null>(null)
  const [discountPercent, setDiscountPercent] = useState(30)
  const discountLeft = useCountdown(discountEndsAt)
  // Что показать после ответа на «Что смутило?» — решает сервер.
  const [followUp, setFollowUp] = useState<PaywallFollowUp | null>(null)
  // «Что смутило?»: сервер заранее говорит, есть ли что спросить, если шторку закроют не купив,
  // — тогда закрытие не ждёт ответа сети, когда спрашивать нечего. Сам показ сервер запоминает при закрытии.
  const questionDue = useRef(false)
  const [questionId, setQuestionId] = useState<string | null>(null)
  const closing = useRef(false)

  useEffect(() => {
    appEvents.paywall(trigger)
    feedback.paywallQuestionDue().then((r) => { questionDue.current = r.due }).catch(() => {})
  }, [])

  // Slide-up on mount
  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(t)
  }, [])

  function loadPlans() {
    api
      .plans()
      .then((r) => {
        setPlans(r.plans)
        setRiseAt(r.pricesRiseAtUtc ?? null)
        setKeepsOldPrices(r.keepsOldPrices === true)
        setOfferEndsAt(r.offerEndsAtUtc ?? null)
        setDiscountEndsAt(r.discountEndsAtUtc ?? null)
        if (r.discountPercent) setDiscountPercent(r.discountPercent)
        setState('default')
        if (!r.plans.some((p) => p.id === RECOMMENDED_PLAN) && r.plans.length > 0) {
          setSelectedPlan(r.plans[0].id)
        }
      })
      .catch(() => setState('error'))
  }

  // Load plans once
  useEffect(loadPlans, [])

  // Скидка закончилась, пока шторка открыта, — цены снова обычные: спрашиваем сервер.
  useEffect(() => {
    if (discountEndsAt && !discountLeft) loadPlans()
  }, [discountEndsAt, discountLeft]) // eslint-disable-line react-hooks/exhaustive-deps

  // После скидки «Выбрать тариф со скидкой» — назад к тарифам, цены уже со скидкой.
  function backToPlans() {
    setFollowUp(null)
    setQuestionId(null)
    setState('loading-plans')
    loadPlans()
  }

  function askQuestion() {
    dismiss()
    onAskQuestion?.()
  }

  // Polling handle to cancel if the component unmounts or success is reached
  // via another path (invoice_closed event). Telegram's invoice_closed isn't
  // 100% reliable across clients, so we poll /me as a safety net.
  const pollRef = useRef<{ cancelled: boolean }>({ cancelled: false })

  // Listen for Telegram invoice_closed event (only fires for openInvoice flow)
  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp
    if (!tg) return
    const handler = (data: { url: string; status: string }) => {
      if (data.status === 'paid') {
        confirmPayment()
      } else if (data.status === 'failed') {
        stopPolling()
        setState('error')
      } else {
        // cancelled / pending — return to default so user can retry
        stopPolling()
        setState('default')
      }
    }
    tg.onEvent('invoice_closed', handler)
    return () => {
      try { tg.offEvent('invoice_closed', handler) } catch {}
      stopPolling()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function stopPolling() {
    pollRef.current.cancelled = true
  }

  function confirmPayment() {
    // Guarded so repeated calls (invoice_closed + polling both firing) are idempotent.
    stopPolling()
    setState((prev) => (prev === 'success' ? prev : 'success'))
    onPurchaseSuccess()
  }

  function dismiss() {
    closing.current = true
    stopPolling()
    setVisible(false)
    setTimeout(onClose, 220)
  }

  function handleClose() {
    // Спрашиваем только того, кто видел тарифы и ушёл: не посреди оплаты, не после неё и не при ошибке загрузки.
    if (state !== 'default' || !questionDue.current || questionId) return dismiss()
    questionDue.current = false
    const answer = feedback.paywallQuestion().then((r) => (r.show ? r.id : null)).catch(() => null)
    const tooLong = new Promise<null>((resolve) => setTimeout(() => resolve(null), QUESTION_WAIT_MS))
    Promise.race([answer, tooLong]).then((id) => {
      if (closing.current) return // закрыли вторым нажатием, не дождавшись
      if (id) setQuestionId(id)
      else dismiss()
    })
  }

  async function handlePurchase() {
    setState('loading-invoice')
    try {
      const res = await api.purchase(selectedPlan)
      if (res.alreadyPro) {
        confirmPayment()
        return
      }
      const tg = (window as any).Telegram?.WebApp
      if (res.invoiceLink && tg?.openInvoice) {
        // Native in-app invoice shim
        tg.openInvoice(res.invoiceLink)
        setState('waiting-payment')
        // Polling fallback: some Telegram clients don't deliver `invoice_closed`
        // reliably. Poll /me until isPro flips or we give up (~60s).
        startPaymentPolling()
      } else if (res.invoiceLink) {
        // Fallback: open in new tab (for browsers without Telegram WebApp)
        window.open(res.invoiceLink, '_blank')
        setState('default')
      } else {
        setState('error')
      }
    } catch {
      setState('error')
    }
  }

  function startPaymentPolling() {
    const token = { cancelled: false }
    pollRef.current = token
    const maxAttempts = 20 // 20 × 3s = 60s
    let attempt = 0
    const tick = async () => {
      if (token.cancelled) return
      attempt += 1
      try {
        const me = await api.me()
        if (token.cancelled) return
        if (me.isPro) {
          confirmPayment()
          return
        }
      } catch {
        // network hiccup — keep trying
      }
      if (attempt >= maxAttempts || token.cancelled) return
      setTimeout(tick, 3000)
    }
    setTimeout(tick, 3000)
  }

  const isVocabLimit = trigger === 'vocabulary_limit'
  const headline = isVocabLimit ? 'Словарь заполнен' : 'Открыть все модули'
  const subLabel = isVocabLimit ? 'ლექსიკონი · 50/50' : 'სრული წვდომა'
  const bullet1 = isVocabLimit
    ? '✓ Словарь без ограничений — добавляй сколько угодно'
    : '✓ Вся грамматика — местоимения, падежи, глаголы'

  const activePlan = plans.find((p) => p.id === selectedPlan)
  // Пока идёт разовая скидка, шторка короче: без маскота и списка (что даёт Pro, человек уже видел), тарифы
  // плиткой 2×2 — чтобы отсчёт, цены и кнопка покупки помещались на экран без прокрутки.
  const compact = Boolean(discountEndsAt && discountLeft) && state !== 'error'

  function perMonthLabel(plan: Plan): string {
    if (!plan.durationDays) return 'разовая оплата'
    const months = Math.max(1, Math.round(plan.durationDays / 30))
    const perMonth = Math.round(plan.stars / months)
    return months === 1 ? `${plan.stars} ⭐/мес` : `${perMonth} ⭐/мес`
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 transition-opacity duration-200"
        style={{
          background: 'rgba(21,16,10,0.4)',
          opacity: visible ? 1 : 0,
        }}
        onClick={questionId ? dismiss : handleClose}
        aria-hidden="true"
      />

      {/* Bottom sheet */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 max-w-[480px] mx-auto bg-cream rounded-t-2xl border-t-2 border-x-2 border-jewelInk max-h-[90dvh] overflow-y-auto"
        style={{
          boxShadow: '0 -4px 0 #15100A',
          transform: visible ? 'translateY(0)' : 'translateY(100%)',
          transition: visible
            ? 'transform 280ms ease-out'
            : 'transform 220ms ease-in',
        }}
        role="dialog"
        aria-modal="true"
        aria-label={followUp ? FOLLOW_UP_LABEL[followUp.kind] : questionId ? 'Что смутило?' : 'Про-доступ'}
      >
        {/* Drag handle */}
        <div className="w-8 h-1 bg-jewelInk/20 rounded-full mx-auto mt-3 mb-4" />

        <div className={`px-5 flex flex-col ${compact ? 'pb-3 gap-3' : 'pb-6 gap-4'}`}>
          {/* «Что смутило?» replaces everything; otherwise the success state — a thank-you replacing the plan list */}
          {followUp ? (
            <PaywallFollowUpSheet
              followUp={followUp}
              questionId={questionId}
              onSeePrices={backToPlans}
              onAskQuestion={onAskQuestion ? askQuestion : undefined}
              onClose={dismiss}
            />
          ) : questionId ? (
            <PaywallDeclineQuestion questionId={questionId} onDone={dismiss} onFollowUp={setFollowUp} />
          ) : state === 'success' ? (
            <div className="flex flex-col items-center gap-3 pt-2 pb-1">
              <div className="relative">
                <Mascot mood="cheer" size={96} />
                <span
                  className="absolute -top-2 -right-2 text-[28px] leading-none"
                  style={{ animation: 'starAppear 350ms ease-out 100ms both' }}
                  aria-hidden="true"
                >
                  ★
                </span>
              </div>
              <div className="text-center">
                <div className="font-sans text-[22px] font-extrabold text-jewelInk leading-tight">
                  Оплата прошла
                </div>
                <div className="font-geo text-[14px] text-gold font-bold mt-1">
                  მადლობა! — Добро пожаловать в Pro
                </div>
              </div>
              <div className="flex flex-col gap-1.5 w-full mt-1">
                {[
                  '✓ Все модули грамматики и лексики открыты',
                  '✓ Словарь без ограничений',
                  '✓ Продвинутые уроки A2–B2',
                ].map((b) => (
                  <div key={b} className="font-sans text-[13px] text-jewelInk flex items-start gap-2">
                    <span className="text-navy font-bold shrink-0">{b.slice(0, 1)}</span>
                    <span>{b.slice(2)}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={handleClose}
                className="jewel-btn w-full min-h-[52px] font-sans text-[16px] font-extrabold mt-2"
                style={{
                  background: '#F5B820',
                  color: '#15100A',
                  border: '2px solid #15100A',
                  boxShadow: '0 3px 0 #15100A',
                }}
              >
                Начать учиться
              </button>
            </div>
          ) : (
          <>
          {/* Акция «Подари грузинский»: баннер с отсчётом — тап закрывает шторку и открывает экран подарка */}
          {state !== 'error' && !compact && (
            <GiftBanner where="paywall" onOpen={() => { dismiss(); setTimeout(openGift, 230) }} />
          )}

          {/* Mascot + gold star */}
          {!compact && <div className="flex flex-col items-center gap-2 pt-2">
            {state === 'error' ? (
              <Mascot mood="think" size={84} />
            ) : (
              <div className="relative">
                <Mascot mood="guide" size={84} />
                <span
                  className="absolute -top-2 -right-2 text-[24px] leading-none"
                  style={{
                    animation: 'starAppear 350ms ease-out 100ms both',
                  }}
                  aria-hidden="true"
                >
                  ★
                </span>
              </div>
            )}
          </div>}

          {/* Headline */}
          <div className="text-center">
            <div className="font-sans text-[20px] font-extrabold text-jewelInk leading-tight">
              {state === 'error' ? 'Что-то пошло не так' : headline}
            </div>
            {state !== 'error' && !compact && (
              <div className="font-geo text-[12px] text-gold font-bold mt-1">
                {subLabel}
              </div>
            )}
          </div>

          {state === 'error' ? (
            <div className="text-center font-sans text-[14px] text-jewelInk-mid">
              Попробуй ещё раз
            </div>
          ) : state === 'loading-plans' ? (
            <div className="flex flex-col items-center gap-2 py-4">
              <LoaderLetter />
              <div className="font-sans text-[13px] text-jewelInk-mid">Загружаем тарифы…</div>
            </div>
          ) : (
            <>
              {/* Bullet list */}
              {!compact && <div className="flex flex-col gap-1.5">
                {[
                  bullet1,
                  '✓ Лексика по темам — кафе, такси, врач и ещё',
                  '✓ Продвинутые уроки A2–B2',
                  '✓ Мой словарь без ограничений',
                ].map((b) => (
                  <div key={b} className="font-sans text-[13px] text-jewelInk flex items-start gap-2">
                    <span className="text-navy font-bold shrink-0">{b.slice(0, 1)}</span>
                    <span>{b.slice(2)}</span>
                  </div>
                ))}
              </div>}

              {/* Цены: разовая скидка с отсчётом, благодарность тем, кто уже платил, или когда цены вырастут */}
              {discountEndsAt && discountLeft ? (
                <div className="font-sans text-[13px] text-jewelInk text-center" data-testid="paywall-discount">
                  Скидка {discountPercent}% для тебя — ещё <span className="font-extrabold text-ruby tabular-nums whitespace-nowrap">{discountLeft}</span>
                </div>
              ) : keepsOldPrices ? (
                <div className="font-sans text-[13px] text-jewelInk text-center" data-testid="paywall-price-thanks">
                  Спасибо, что ты с нами с самого начала! Для тебя цены не вырастут — навсегда.
                </div>
              ) : offerEndsAt ? (
                <div className="font-sans text-[13px] text-jewelInk text-center" data-testid="paywall-offer">
                  Специально для тебя — сниженная цена до {tbilisiDay(offerEndsAt, true)} по Тбилиси. Купи сейчас, потом цена станет обычной.
                </div>
              ) : riseAt ? (
                <div className="font-sans text-[13px] text-jewelInk text-center" data-testid="paywall-price-rise">
                  С {tbilisiDay(riseAt)} цены вырастут. Купи сейчас — заплатишь по нынешней цене.
                </div>
              ) : null}

              {/* Plans */}
              <div className={compact ? 'grid grid-cols-2 gap-2 pt-1' : 'flex flex-col gap-2'}>
                {plans.map((p) => {
                  const isSelected = p.id === selectedPlan
                  const isRecommended = p.id === RECOMMENDED_PLAN
                  if (compact) return (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPlan(p.id)}
                      className="text-left relative px-3 py-2 rounded-xl border-2 transition-all min-h-[56px] flex flex-col"
                      style={{
                        borderColor: isSelected ? '#15100A' : 'rgba(21,16,10,0.18)',
                        background: isSelected ? '#FBF6EC' : '#FFFEFA',
                        boxShadow: isSelected ? '0 2px 0 #15100A' : 'none',
                      }}
                    >
                      {isRecommended && (
                        <span
                          className="absolute -top-2 right-2 px-1.5 py-0.5 rounded-full font-sans text-[9px] font-extrabold uppercase tracking-wider"
                          style={{ background: '#F5B820', color: '#15100A', border: '1.5px solid #15100A' }}
                        >
                          лучший выбор
                        </span>
                      )}
                      <span className="font-sans text-[14px] font-extrabold text-jewelInk">{p.title}</span>
                      <span className="flex items-baseline gap-1.5 whitespace-nowrap">
                        {p.fullStars && p.fullStars > p.stars && (
                          <s className="font-sans text-[12px] font-bold text-jewelInk-mid" data-testid="paywall-full-price">{p.fullStars} ⭐</s>
                        )}
                        <span className="font-sans text-[17px] font-extrabold text-jewelInk">{p.stars} <span className="text-[13px]">⭐</span></span>
                      </span>
                    </button>
                  )
                  return (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPlan(p.id)}
                      className="text-left relative px-4 py-3 rounded-xl border-2 transition-all min-h-[56px] flex items-center justify-between gap-3"
                      style={{
                        borderColor: isSelected ? '#15100A' : 'rgba(21,16,10,0.18)',
                        background: isSelected ? '#FBF6EC' : '#FFFEFA',
                        boxShadow: isSelected ? '0 2px 0 #15100A' : 'none',
                      }}
                    >
                      {isRecommended && (
                        <span
                          className="absolute -top-2 right-3 px-2 py-0.5 rounded-full font-sans text-[10px] font-extrabold uppercase tracking-wider"
                          style={{ background: '#F5B820', color: '#15100A', border: '1.5px solid #15100A' }}
                        >
                          лучший выбор
                        </span>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-sans text-[15px] font-extrabold text-jewelInk">{p.title}</div>
                        <div className="font-sans text-[11px] text-jewelInk-mid mt-0.5">
                          {perMonthLabel(p)}
                          {riseAt && !keepsOldPrices && p.regularStars && p.regularStars > p.stars
                            ? ` · с ${tbilisiDay(riseAt)} — ${p.regularStars} ⭐` : ''}
                        </div>
                      </div>
                      <div className="font-sans text-[18px] font-extrabold text-jewelInk whitespace-nowrap text-right">
                        {!riseAt && p.regularStars && p.regularStars > p.stars && (
                          <s className="block font-sans text-[12px] font-bold text-jewelInk-mid" data-testid="paywall-regular-price">{p.regularStars} ⭐</s>
                        )}
                        {p.stars} <span className="text-[15px]">⭐</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </>
          )}

          {/* CTA */}
          {state === 'loading-invoice' ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <LoaderLetter />
              <div className="font-sans text-[13px] text-jewelInk-mid">Открываем платёж…</div>
            </div>
          ) : state === 'waiting-payment' ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <LoaderLetter />
              <div className="font-sans text-[13px] text-jewelInk-mid">
                Ждём подтверждение оплаты…
              </div>
            </div>
          ) : state === 'loading-plans' ? null : (
            <button
              onClick={handlePurchase}
              className="jewel-btn w-full min-h-[52px] font-sans text-[16px] font-extrabold flex flex-col items-center justify-center"
              style={{
                background: '#F5B820',
                color: '#15100A',
                border: '2px solid #15100A',
                boxShadow: '0 3px 0 #15100A',
              }}
            >
              <span>
                {state === 'error'
                  ? 'Попробовать снова'
                  : activePlan
                    ? `Купить за ${activePlan.stars} ⭐`
                    : 'Купить'}
              </span>
              {state !== 'error' && activePlan && (
                <span className="font-geo text-[10px] font-bold opacity-60 mt-0.5">
                  ვარსკვლავი · звезда
                </span>
              )}
            </button>
          )}

          <button
            onClick={handleClose}
            className="font-sans text-[14px] text-jewelInk-mid text-center w-full py-2 active:opacity-60 transition-opacity min-h-[44px]"
          >
            {state === 'waiting-payment' ? 'Закрыть' : 'Нет, пока нет'}
          </button>

          {/* Neutral help line: no other way to pay is named inside Telegram (Telegram ToS). */}
          <a
            href="https://t.me/TraleBotSupport"
            onClick={(e) => {
              const tg = (window as any).Telegram?.WebApp
              if (tg?.openTelegramLink) {
                e.preventDefault()
                tg.openTelegramLink('https://t.me/TraleBotSupport')
              }
            }}
            className="font-sans text-[12px] text-jewelInk-hint text-center w-full flex items-center justify-center min-h-[44px] underline"
          >
            Не получается оплатить? Напишите в поддержку
          </a>
          </>
          )}
        </div>

        <div style={{ height: 'calc(var(--safe-b) + 8px)' }} />
      </div>

      <style>{`
        @keyframes starAppear {
          from { transform: scale(0.6); opacity: 0; }
          to   { transform: scale(1);   opacity: 1; }
        }
      `}</style>
    </>
  )
}
