import { useEffect, useRef, useState } from 'react'
import { feedback, FEEDBACK_MAX_LENGTH, STUDY_FREQUENCY_OPTIONS, type StudyFrequencyOption } from '../api'

/** Через сколько после открытия итога урока выезжает карточка: сначала праздник, потом вопрос. */
export const STUDY_QUESTION_DELAY_MS = 1200

const GOLD_BTN = { background: '#F5B820', color: '#15100A', border: '2px solid #15100A', boxShadow: '0 3px 0 #15100A' }
const OPTION_STYLE = { borderColor: 'rgba(21,16,10,0.18)', background: '#FFFEFA' }

/**
 * «Что мешает заниматься чаще?» — одна карточка снизу на экране итога засчитанного урока.
 * Задавать ли вопрос, решает сервер (один раз на человека, тем, кто занимался в 2+ дня за две недели) и
 * запоминает показ. Вариант — одним тапом; «Другое» — свои слова и «Отправить»; «Не сейчас» — тоже ответ.
 */
export default function StudyFrequencyQuestion() {
  const [id, setId] = useState<string | null>(null)
  const [state, setState] = useState<'asking' | 'other' | 'sending' | 'thanks' | 'error' | 'closed'>('asking')
  const [text, setText] = useState('')
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    const t = setTimeout(() => {
      feedback.studyQuestion()
        .then(r => { if (alive.current && r.show && r.id) setId(r.id) })
        .catch(() => {})
    }, STUDY_QUESTION_DELAY_MS)
    return () => { alive.current = false; clearTimeout(t) }
  }, [])

  if (!id || state === 'closed') return null

  const close = () => setState('closed')

  async function send(option: StudyFrequencyOption, words?: string) {
    if (!id || state === 'sending') return
    setState('sending')
    try {
      await feedback.studyAnswer(id, option, words)
      if (option === 'freq_skip') return close()
      setState('thanks')
      setTimeout(() => { if (alive.current) close() }, 1400)
    } catch {
      setState('error')
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-jewelInk/40" data-testid="study-question-backdrop">
      <div
        className="w-full max-w-[480px] rounded-t-3xl border-t-2 border-x-2 border-jewelInk bg-cream px-5 pt-5"
        style={{ paddingBottom: 'calc(var(--safe-b) + 16px)' }}
        role="dialog"
        aria-label="Что мешает заниматься чаще?"
        data-testid="study-question"
      >
        {state === 'thanks' ? (
          <div className="py-8 text-center" data-testid="study-question-thanks">
            <div className="font-sans text-[20px] font-extrabold text-jewelInk leading-tight">Спасибо! Учту</div>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            <div className="text-center">
              <div className="font-sans text-[20px] font-extrabold text-jewelInk leading-tight">Что мешает заниматься чаще?</div>
              <div className="font-sans text-[13px] text-jewelInk-mid mt-1">Один вопрос. Ответ поможет сделать уроки удобнее.</div>
            </div>

            {state === 'other' || (state !== 'asking' && text) ? (
              <>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={FEEDBACK_MAX_LENGTH}
                  rows={3}
                  autoFocus
                  placeholder="Своими словами"
                  aria-label="Своими словами"
                  data-testid="study-question-text"
                  className="w-full px-3 py-2 rounded-xl border-[1.5px] border-jewelInk/40 bg-white font-sans text-[15px] text-jewelInk resize-none"
                />
                <button
                  type="button"
                  onClick={() => send('freq_other', text.trim())}
                  disabled={!text.trim() || state === 'sending'}
                  className="jewel-btn w-full min-h-[52px] font-sans text-[16px] font-extrabold"
                  style={GOLD_BTN}
                  data-testid="study-question-send"
                >
                  {state === 'sending' ? 'Отправляем…' : 'Отправить'}
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                {STUDY_FREQUENCY_OPTIONS.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => send(o.id)}
                    disabled={state === 'sending'}
                    data-testid={`study-option-${o.id}`}
                    className="text-left px-4 rounded-xl border-2 min-h-[46px] font-sans text-[15px] font-bold text-jewelInk active:translate-y-px transition-all"
                    style={OPTION_STYLE}
                  >
                    {o.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setState('other')}
                  disabled={state === 'sending'}
                  data-testid="study-option-freq_other"
                  className="text-left px-4 rounded-xl border-2 min-h-[46px] font-sans text-[15px] font-bold text-jewelInk active:translate-y-px transition-all"
                  style={OPTION_STYLE}
                >
                  Другое
                </button>
              </div>
            )}

            {state === 'error' && (
              <div className="font-sans text-[13px] text-ruby text-center">Не получилось отправить. Попробуй ещё раз.</div>
            )}

            <button
              type="button"
              onClick={() => send('freq_skip')}
              disabled={state === 'sending'}
              data-testid="study-question-skip"
              className="font-sans text-[14px] text-jewelInk-mid text-center w-full py-2 active:opacity-60 transition-opacity min-h-[44px]"
            >
              Не сейчас
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
