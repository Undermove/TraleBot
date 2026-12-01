import { useEffect, useState } from 'react'
import Mascot from './Mascot'
import { feedback, type PaywallFollowUp as FollowUp } from '../api'
import { appEvents } from '../analytics/appEvents'
import { tbilisiDay } from './ProPaywall'

/**
 * Что показать в шторке покупки после ответа на «Что смутило?» (сервер решает, что именно, — PaywallFollowUpService):
 * «Дорого» — разовая скидка с обратным отсчётом, «Непонятно» — что даёт Pro и вопрос автору,
 * «Пока не нужно» — «Напомнить через 3 дня?». Один экран, одно главное действие, без прокрутки.
 */
interface Props {
  followUp: FollowUp
  /** Скидка: вернуться к тарифам, где цены уже со скидкой. */
  onSeePrices: () => void
  /** «Задать вопрос» — экран «Написать автору». */
  onAskQuestion?: () => void
  onClose: () => void
}

const GOLD_BTN = { background: '#F5B820', color: '#15100A', border: '2px solid #15100A', boxShadow: '0 3px 0 #15100A' }
const SECONDARY = 'font-sans text-[14px] text-jewelInk-mid text-center w-full py-2 active:opacity-60 transition-opacity min-h-[44px]'

/** Оставшееся время «47:59:12»; '' — время вышло. Обновляется раз в секунду. */
export function useCountdown(endsAtUtc: string | null | undefined): string {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!endsAtUtc) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [endsAtUtc])
  if (!endsAtUtc) return ''
  const left = Math.max(0, Math.floor((new Date(endsAtUtc).getTime() - now) / 1000))
  if (left === 0) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`
}

export default function PaywallFollowUp({ followUp, onSeePrices, onAskQuestion, onClose }: Props) {
  if (followUp.kind === 'discount') return <Discount followUp={followUp} onSeePrices={onSeePrices} onClose={onClose} />
  if (followUp.kind === 'unclear') return <Unclear onAskQuestion={onAskQuestion} onClose={onClose} />
  return <Reminder followUp={followUp} onClose={onClose} />
}

function Discount({ followUp, onSeePrices, onClose }: { followUp: FollowUp; onSeePrices: () => void; onClose: () => void }) {
  const left = useCountdown(followUp.endsAtUtc)
  const percent = followUp.percent ?? 30
  return (
    <div className="flex flex-col gap-3 pt-1" data-testid="paywall-discount-offer">
      <div className="flex justify-center"><Mascot mood="cheer" size={72} /></div>
      <div className="text-center">
        <div className="font-sans text-[22px] font-extrabold text-jewelInk leading-tight">Минус {percent}% — для тебя</div>
        <div className="font-sans text-[14px] text-jewelInk-mid mt-1.5 leading-snug">
          Скидка на любой тариф. Она действует 48 часов и даётся один раз.
        </div>
      </div>
      <div className="mx-auto rounded-xl border-2 border-jewelInk bg-white px-4 py-2 text-center" style={{ boxShadow: '0 2px 0 #15100A' }}>
        <div className="font-sans text-[11px] font-bold uppercase tracking-wider text-jewelInk-mid">осталось</div>
        <div className="font-sans text-[26px] font-extrabold text-ruby tabular-nums leading-tight" data-testid="paywall-discount-countdown">
          {left || '00:00:00'}
        </div>
      </div>
      <button type="button" onClick={onSeePrices} className="jewel-btn w-full min-h-[52px] font-sans text-[16px] font-extrabold mt-1" style={GOLD_BTN}>
        Выбрать тариф со скидкой
      </button>
      <button type="button" onClick={onClose} className={SECONDARY}>Не сейчас</button>
    </div>
  )
}

/** Три строки — те же, что на экране покупки, ничего сверх того, что открывает Pro. */
const PRO_GIVES = [
  'Вся грамматика — местоимения, падежи, глаголы',
  'Лексика по темам — кафе, такси, врач и ещё',
  'Мой словарь без ограничений',
]

function Unclear({ onAskQuestion, onClose }: { onAskQuestion?: () => void; onClose: () => void }) {
  useEffect(() => { appEvents.followUp('unclear_shown') }, [])
  return (
    <div className="flex flex-col gap-3 pt-1" data-testid="paywall-unclear">
      <div className="text-center">
        <div className="font-sans text-[22px] font-extrabold text-jewelInk leading-tight">Что даёт Pro</div>
        <div className="font-sans text-[14px] text-jewelInk-mid mt-1 leading-snug">Откроется сразу после оплаты:</div>
      </div>
      <ol className="flex flex-col gap-1.5">
        {PRO_GIVES.map((line, i) => (
          <li key={line} className="flex items-center gap-3 rounded-xl border-2 border-jewelInk/15 bg-white px-3 py-2">
            <span className="shrink-0 w-6 h-6 rounded-full bg-navy text-cream font-sans text-[13px] font-extrabold flex items-center justify-center">
              {i + 1}
            </span>
            <span className="font-sans text-[14px] text-jewelInk leading-snug">{line}</span>
          </li>
        ))}
      </ol>
      <div className="font-sans text-[13px] text-jewelInk-mid text-center leading-snug">
        Остался вопрос? Автор ответит в чате с ботом.
      </div>
      {onAskQuestion && (
        <button type="button" onClick={onAskQuestion} className="jewel-btn w-full min-h-[52px] font-sans text-[16px] font-extrabold" style={GOLD_BTN}>
          Задать вопрос
        </button>
      )}
      <button type="button" onClick={onClose} className={SECONDARY}>Закрыть</button>
    </div>
  )
}

function Reminder({ followUp, onClose }: { followUp: FollowUp; onClose: () => void }) {
  const [state, setState] = useState<'asking' | 'sending' | 'done' | 'error'>('asking')
  const [remindAt, setRemindAt] = useState<string | null>(followUp.remindAtUtc ?? null)

  async function yes() {
    if (state === 'sending') return
    setState('sending')
    try {
      const r = await feedback.paywallReminder()
      if (!r.remindAtUtc) return onClose()
      setRemindAt(r.remindAtUtc)
      setState('done')
      setTimeout(onClose, 1800)
    } catch {
      setState('error')
    }
  }

  if (state === 'done') {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-center" data-testid="paywall-reminder-done">
        <Mascot mood="cheer" size={72} />
        <div className="font-sans text-[22px] font-extrabold text-jewelInk leading-tight">Договорились</div>
        <div className="font-sans text-[14px] text-jewelInk-mid">{remindAt ? `Напомню ${tbilisiDay(remindAt)} в чате с ботом.` : 'Напомню в чате с ботом.'}</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 pt-1" data-testid="paywall-reminder-ask">
      <div className="flex justify-center"><Mascot mood="guide" size={72} /></div>
      <div className="text-center">
        <div className="font-sans text-[22px] font-extrabold text-jewelInk leading-tight">Напомнить через 3 дня?</div>
        <div className="font-sans text-[14px] text-jewelInk-mid mt-1.5 leading-snug">
          {remindAt ? `Пришлю одно сообщение в чат с ботом ${tbilisiDay(remindAt)}` : 'Пришлю одно сообщение в чат с ботом'} — примерно в то время, когда ты обычно занимаешься.
        </div>
      </div>
      {state === 'error' && (
        <div className="font-sans text-[13px] text-ruby text-center">Не получилось. Попробуй ещё раз.</div>
      )}
      <button type="button" onClick={yes} disabled={state === 'sending'} className="jewel-btn w-full min-h-[52px] font-sans text-[16px] font-extrabold mt-1" style={GOLD_BTN}>
        {state === 'sending' ? 'Сохраняем…' : 'Да, напомни'}
      </button>
      <button type="button" onClick={onClose} className={SECONDARY}>Не надо</button>
    </div>
  )
}
