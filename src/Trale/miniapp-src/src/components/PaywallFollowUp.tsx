import { useEffect, useState } from 'react'
import Mascot from './Mascot'
import { feedback, FEEDBACK_MAX_LENGTH, PAYWALL_NOT_NOW_REASONS, type PaywallFollowUp as FollowUp, type PaywallNotNowReason } from '../api'
import { appEvents } from '../analytics/appEvents'

/**
 * Что показать в шторке покупки после ответа на «Что смутило?» (сервер решает, что именно, — PaywallFollowUpService):
 * «Дорого» — разовая скидка с обратным отсчётом, «Непонятно» — что даёт Pro и вопрос автору,
 * «Пока не нужно» — ещё один вопрос, «Когда Pro станет нужен?». Один экран, одно главное действие, без прокрутки.
 */
interface Props {
  followUp: FollowUp
  /** Номер вопроса «Что смутило?» — к нему приписывается ответ на «Когда Pro станет нужен?». */
  questionId?: string | null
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

export default function PaywallFollowUp({ followUp, questionId, onSeePrices, onAskQuestion, onClose }: Props) {
  if (followUp.kind === 'discount') return <Discount followUp={followUp} onSeePrices={onSeePrices} onClose={onClose} />
  if (followUp.kind === 'unclear') return <Unclear onAskQuestion={onAskQuestion} onClose={onClose} />
  return <Ask questionId={questionId} onClose={onClose} />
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

/**
 * «Пока не нужно» может значить что угодно, поэтому спрашиваем ещё раз, точнее: когда Pro станет нужен.
 * Ответ уходит в ту же запись, что и первый. Можно закрыть, не отвечая.
 */
function Ask({ questionId, onClose }: { questionId?: string | null; onClose: () => void }) {
  const [reason, setReason] = useState<PaywallNotNowReason | null>(null)
  const [text, setText] = useState('')
  const [state, setState] = useState<'asking' | 'sending' | 'thanks' | 'error'>('asking')

  async function send() {
    if (!reason || !questionId || state === 'sending') return
    setState('sending')
    try {
      await feedback.paywallAnswer(questionId, reason, text.trim())
      setState('thanks')
      setTimeout(onClose, 1400)
    } catch {
      setState('error')
    }
  }

  if (state === 'thanks') {
    return (
      <div className="py-8 text-center" data-testid="paywall-ask-thanks">
        <div className="font-sans text-[20px] font-extrabold text-jewelInk leading-tight">Спасибо!</div>
        <div className="font-sans text-[14px] text-jewelInk-mid mt-1">Теперь понятно, что делать дальше.</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2.5 pt-1" data-testid="paywall-ask">
      <div className="text-center">
        <div className="font-sans text-[20px] font-extrabold text-jewelInk leading-tight">Когда Pro станет нужен?</div>
      </div>

      <div className="flex flex-col gap-2" role="radiogroup" aria-label="Когда Pro станет нужен?">
        {PAYWALL_NOT_NOW_REASONS.map((o) => {
          const selected = o.id === reason
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setReason(o.id)}
              className="text-left px-4 rounded-xl border-2 min-h-[44px] font-sans text-[15px] font-bold text-jewelInk transition-all"
              style={{
                borderColor: selected ? '#15100A' : 'rgba(21,16,10,0.18)',
                background: selected ? '#FBF6EC' : '#FFFEFA',
                boxShadow: selected ? '0 2px 0 #15100A' : 'none',
              }}
            >
              {o.label}
            </button>
          )
        })}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={FEEDBACK_MAX_LENGTH}
        rows={1}
        placeholder="Чего не хватает — своими словами"
        aria-label="Своими словами"
        className="w-full px-3 py-2 rounded-xl border-[1.5px] border-jewelInk/40 bg-white font-sans text-[14px] text-jewelInk resize-none"
      />

      {state === 'error' && (
        <div className="font-sans text-[13px] text-ruby text-center">Не получилось отправить. Попробуй ещё раз.</div>
      )}

      <button type="button" onClick={send} disabled={!reason || state === 'sending'} className="jewel-btn w-full min-h-[52px] font-sans text-[16px] font-extrabold" style={GOLD_BTN}>
        {state === 'sending' ? 'Отправляем…' : 'Отправить'}
      </button>
      <button type="button" onClick={onClose} className={SECONDARY}>Закрыть</button>
    </div>
  )
}
