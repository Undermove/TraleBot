import React, { useEffect, useMemo, useRef, useState } from 'react'
import LoaderLetter from '../components/LoaderLetter'
import GeorgianKeyboard from '../components/GeorgianKeyboard'
import { haptic, isMuted, onMuteChange, playClip, setMuted, stopClips, unlockAudio } from '../alphabet/games/fx'
import { progressFromDto } from '../progress'
import type { ProgressState, Screen } from '../types'
import { OVERLAY, useOverlay } from '../verbs/ui/overlayStack'
import { cyr } from '../verbs/types'
import { examApi, leaveParty, clearParty, type ExamDevAction, type ExamStateDto } from './api'
import { CAN_DO, EXAM_PARTS, EXAM_TASKS, buildExam, isRight, scoreByPart, toReview, type BuildTask, type ChoiceTask, type DigitsTask, type ExamPart, type ExamTask, type PartScore, type TypeTask } from './pool'

// Экзамен «Рубеж A1». Один экран: карточка экзамена → 30 заданий в пяти частях → итог.
// Открыт всем: без оплаты и без пройденных уроков. Ошибиться можно четыре раза, пятая ошибка заканчивает попытку;
// попыток — две в сутки, считает сервер. Задания каждый раз набираются заново из пулов (pool.ts).
// Сдача хранится на сервере отдельно от уроков: станции до арки показываются пройденными, уроки никто не «проходит».

interface Props {
  setProgress: (p: ProgressState) => void
  navigate: (s: Screen) => void
  /** «Повторить» — к урокам модуля (на карте — к его станции). */
  onReview: (moduleId: string) => void
}

type Answer = number | string | string[] | null
interface Outcome { passed: boolean; parts: PartScore[]; xpEarned: number; answered: number; mistakes: number; saved: boolean }

/** Открыто тестом (?playwright=1): экран отдаёт наружу текущее задание, чтобы сценарий знал верный ответ. */
const TEST = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('playwright') === '1'

const dateRu = (iso: string) => new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
/** «завтра в 04:00» — начало следующих суток сервера по часам человека. */
function whenRu(iso: string): string {
  const at = new Date(iso), now = new Date()
  const time = at.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  return `${at.toDateString() === now.toDateString() ? 'сегодня' : 'завтра'} в ${time}`
}
const times = (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'раз' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'раза' : 'раз'}`
const attemptsRu = (n: number) => (n === 1 ? 'одна попытка' : n === 2 ? 'две попытки' : `попыток: ${n}`)

/** Колоннада-арка — тот же рубеж, что стоит на карте курса. */
function Arch({ size = 132, passed = false }: { size?: number; passed?: boolean }) {
  const col = (x: number) => (
    <g key={x}>
      <rect x={x - 5} y={34} width={10} height={44} fill="#FBF6EC" stroke="#15100A" strokeWidth="1.5" />
      <rect x={x - 7.5} y={29} width={15} height={5} rx={1} fill="#F5B820" stroke="#15100A" strokeWidth="1.5" />
      <rect x={x - 7.5} y={78} width={15} height={5} rx={1} fill="#F5B820" stroke="#15100A" strokeWidth="1.5" />
    </g>
  )
  return (
    <svg viewBox="0 0 132 96" width={size} height={size * 96 / 132} aria-hidden="true">
      <ellipse cx="66" cy="88" rx="56" ry="6" fill="rgba(21,16,10,.14)" />
      <path d="M12 29 L66 6 L120 29 Z" fill={passed ? '#F5B820' : '#1B5FB0'} stroke="#15100A" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="10" y="23" width="112" height="7" rx="1.5" fill="#FBF6EC" stroke="#15100A" strokeWidth="1.5" />
      {[24, 52, 80, 108].map(col)}
      <rect x="8" y="83" width="116" height="6" rx="1.5" fill="#FBF6EC" stroke="#15100A" strokeWidth="1.5" />
      <text x="66" y="22" textAnchor="middle" fontSize="9" fontWeight="800" fill={passed ? '#15100A' : '#FBF6EC'} fontFamily="Manrope, sans-serif">A1</text>
      {passed && <path d="M57 56l7 7 12-14" fill="none" stroke="#E01A3C" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}

const BackIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M10 3 L4 8 L10 13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
)
const EarIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
)

/** Грузинский текст с транскрипцией под ним. */
function Geo({ text, tr, className = '' }: { text: string; tr?: string; className?: string }) {
  return (
    <span className={`block ${className}`}>
      <span lang="ka" className="block font-geo font-bold leading-snug">{text}</span>
      {tr && <span className="block font-sans text-[12px] font-semibold leading-tight opacity-70">{tr}</span>}
    </span>
  )
}

/** Сколько ошибок ещё можно: точки и текст. Без сердечек и «жизней» — это просто счёт. */
function MistakesLeft({ allowed, made }: { allowed: number; made: number }) {
  const left = Math.max(0, allowed - made)
  return (
    <div className="flex items-center gap-2" data-testid="exam-mistakes" data-left={left} aria-label={`Можно ошибиться ещё ${times(left)}`}>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: allowed }, (_, i) => (
          <span key={i} className={`block h-2.5 w-2.5 rounded-full border-[1.5px] ${i < left ? 'border-gold bg-gold' : 'border-cream/50 bg-transparent'}`} />
        ))}
      </div>
      <span className="font-sans text-[12px] font-bold text-cream/90">
        {left > 0 ? `можно ошибиться ещё ${times(left)}` : 'ошибаться больше нельзя'}
      </span>
    </div>
  )
}

function ListenButton({ url }: { url: string }) {
  const [muted, setMutedState] = useState(isMuted())
  useEffect(() => onMuteChange(setMutedState), [])
  return (
    <div className="flex flex-col items-center gap-2">
      <button type="button" data-testid="exam-listen" onClick={() => { void unlockAudio(); void playClip(url) }}
        className="jewel-pressable flex h-[64px] w-[64px] items-center justify-center rounded-full border-[1.5px] border-jewelInk bg-gold text-jewelInk"
        style={{ boxShadow: '3px 3px 0 #15100A' }} aria-label="Послушать ещё раз">
        <EarIcon />
      </button>
      {muted
        ? <button type="button" className="min-h-[44px] px-3 font-sans text-[13px] font-bold text-ruby underline" onClick={() => { setMuted(false); void playClip(url) }}>Звук выключен — включить</button>
        : <span className="font-sans text-[12px] font-semibold text-jewelInk-hint">нажми, чтобы послушать ещё раз</span>}
    </div>
  )
}

const optionClass = (state: 'idle' | 'picked' | 'right' | 'wrong' | 'dim') =>
  `w-full min-h-[52px] rounded-2xl border-[1.5px] px-4 py-2.5 text-left transition-all duration-100 ${
    state === 'picked' ? 'border-jewelInk bg-navy text-cream' :
    state === 'right' ? 'border-jewelInk bg-gold text-jewelInk' :
    state === 'wrong' ? 'border-ruby bg-ruby-wash text-jewelInk' :
    state === 'dim' ? 'border-jewelInk/25 bg-cream-tile text-jewelInk/50' :
    'border-jewelInk bg-cream-tile text-jewelInk'}`

function ChoiceView({ task, answer, setAnswer, checked }: { task: ChoiceTask; answer: Answer; setAnswer: (a: Answer) => void; checked: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      {task.stem && (
        <div className="rounded-2xl border-[1.5px] border-jewelInk bg-cream-tile px-4 py-4 text-center" style={{ boxShadow: '3px 3px 0 #15100A' }} data-testid="exam-stem">
          {task.stem.geo
            ? <Geo text={task.stem.text} tr={task.stem.tr} className="text-[30px] text-jewelInk" />
            : <span className="block font-sans text-[40px] font-extrabold leading-none text-jewelInk tabular-nums">{task.stem.text}</span>}
        </div>
      )}
      {task.audio && <ListenButton url={task.audio} />}
      <div className="flex flex-col gap-2.5">
        {task.options.map((o, i) => {
          const state = !checked ? (answer === i ? 'picked' : 'idle') : i === task.answer ? 'right' : answer === i ? 'wrong' : 'dim'
          return (
            <button key={i} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i}
              onClick={() => { haptic('tap'); setAnswer(i) }} className={optionClass(state)}
              style={state === 'idle' || state === 'picked' ? { boxShadow: '2px 2px 0 #15100A' } : undefined}>
              {o.geo ? <Geo text={o.text} tr={o.tr} className="text-[19px]" /> : <span className="block font-sans text-[16px] font-bold leading-snug">{o.text}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function TypeView({ task, answer, setAnswer, checked }: { task: TypeTask; answer: Answer; setAnswer: (a: Answer) => void; checked: boolean }) {
  const value = typeof answer === 'string' ? answer : ''
  return (
    <div className="flex flex-col gap-3">
      <div className="text-center">
        <div className="font-sans text-[22px] font-extrabold text-jewelInk" data-testid="exam-type-ru">{task.ru}</div>
        <div className="font-sans text-[15px] font-semibold text-jewelInk-mid">звучит как «{task.tr}»</div>
      </div>
      {task.audio && <ListenButton url={task.audio} />}
      <div className="flex min-h-[60px] items-center justify-center rounded-2xl border-[1.5px] border-jewelInk bg-cream-tile px-4" data-testid="exam-type-value"
        style={{ boxShadow: 'inset 2px 2px 0 rgba(21,16,10,.08)' }}>
        {value
          ? <span lang="ka" className="font-geo text-[28px] font-bold text-jewelInk">{value}</span>
          : <span className="font-sans text-[14px] font-semibold text-jewelInk-hint">набери слово на клавиатуре ниже</span>}
      </div>
      <div className="-mx-5"><GeorgianKeyboard value={value} onChange={setAnswer} disabled={checked} /></div>
    </div>
  )
}

function DigitsView({ task, answer, setAnswer, checked }: { task: DigitsTask; answer: Answer; setAnswer: (a: Answer) => void; checked: boolean }) {
  const value = typeof answer === 'string' ? answer : ''
  const key = 'h-[52px] rounded-xl border-[1.5px] border-jewelInk bg-cream-tile font-sans text-[22px] font-extrabold text-jewelInk tabular-nums active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-40'
  const press = (d: string) => { if (value.length < 2) { haptic('tap'); setAnswer(value + d) } }
  return (
    <div className="flex flex-col items-center gap-4">
      {task.audio && <ListenButton url={task.audio} />}
      <div className="flex min-h-[64px] w-[180px] items-center justify-center gap-2 rounded-2xl border-[1.5px] border-jewelInk bg-cream-tile" data-testid="exam-digits-value"
        style={{ boxShadow: 'inset 2px 2px 0 rgba(21,16,10,.08)' }}>
        <span className="font-sans text-[34px] font-extrabold text-jewelInk tabular-nums">{value || '—'}</span>
        <span className="font-sans text-[22px] font-bold text-jewelInk-mid">₾</span>
      </div>
      <div className="grid w-full max-w-[280px] grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" disabled={checked} className={key} style={{ boxShadow: '2px 2px 0 #15100A' }} data-testid={`exam-digit-${d}`} onClick={() => press(d)}>{d}</button>
        ))}
        <span />
        <button type="button" disabled={checked} className={key} style={{ boxShadow: '2px 2px 0 #15100A' }} data-testid="exam-digit-0" onClick={() => press('0')}>0</button>
        <button type="button" disabled={checked} className={key} style={{ boxShadow: '2px 2px 0 #15100A' }} aria-label="Стереть" data-testid="exam-digit-del"
          onClick={() => { haptic('tap'); setAnswer(value.slice(0, -1)) }}>
          <svg className="mx-auto" width="20" height="16" viewBox="0 0 18 14" fill="none"><path d="M7 1H16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7L1 7z" stroke="#15100A" strokeWidth="1.5" strokeLinejoin="round" /><path d="M9 5l4 4M13 5l-4 4" stroke="#15100A" strokeWidth="1.5" strokeLinecap="round" /></svg>
        </button>
      </div>
    </div>
  )
}

function BuildView({ task, answer, setAnswer, checked }: { task: BuildTask; answer: Answer; setAnswer: (a: Answer) => void; checked: boolean }) {
  const words = Array.isArray(answer) ? answer : []
  return (
    <div className="flex flex-col gap-4">
      {task.ask ? (
        // Нино спрашивает по-грузински: вопрос звучит и написан, перевода нет — как в настоящем разговоре.
        <div className="flex items-start gap-3" data-testid="exam-ask">
          <div aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-jewelInk bg-ruby font-sans text-[18px] font-extrabold text-cream">Н</div>
          <div className="flex-1 rounded-2xl rounded-tl-md border-[1.5px] border-jewelInk bg-cream-tile px-4 py-3" style={{ boxShadow: '3px 3px 0 #15100A' }}>
            <div className="mb-1 font-sans text-[11px] font-extrabold uppercase tracking-wider text-jewelInk-hint">Нино</div>
            <Geo text={task.ask.geo} tr={task.ask.tr} className="text-[20px] text-jewelInk" />
          </div>
          {task.audio && (
            <button type="button" data-testid="exam-listen" onClick={() => { void unlockAudio(); void playClip(task.audio!) }} aria-label="Послушать вопрос ещё раз"
              className="jewel-pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-jewelInk bg-gold text-jewelInk" style={{ boxShadow: '2px 2px 0 #15100A' }}>
              <EarIcon />
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border-[1.5px] border-jewelInk bg-cream-tile px-4 py-3 text-center" style={{ boxShadow: '3px 3px 0 #15100A' }}>
          <span className="font-sans text-[20px] font-extrabold text-jewelInk" data-testid="exam-build-ru">«{task.ru}»</span>
        </div>
      )}

      <div className="flex min-h-[64px] flex-wrap items-center gap-2 rounded-2xl border-[1.5px] border-dashed border-jewelInk/50 bg-cream-deep px-3 py-2.5" data-testid="exam-build-answer">
        {words.length === 0 && <span className="font-sans text-[14px] font-semibold text-jewelInk-hint">нажимай плитки — слова встанут сюда</span>}
        {words.map((w, i) => (
          <button key={`${w}-${i}`} type="button" disabled={checked} data-testid="exam-build-picked" aria-label={`Убрать ${cyr(w)}`}
            onClick={() => { haptic('tap'); setAnswer(words.filter((_, j) => j !== i)) }}
            className="min-h-[44px] rounded-xl border-[1.5px] border-jewelInk bg-navy px-3 py-1 text-cream">
            <Geo text={w} className="text-[17px]" />
          </button>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-2" data-testid="exam-build-tray">
        {task.tiles.map((w) => {
          const used = words.includes(w)
          return (
            <button key={w} type="button" disabled={checked || used} data-testid="exam-tile" data-word={w}
              onClick={() => { haptic('tap'); setAnswer([...words, w]) }}
              className={`min-h-[52px] rounded-xl border-[1.5px] px-3 py-1.5 text-center ${used ? 'border-jewelInk/20 bg-cream-deep text-transparent' : 'border-jewelInk bg-cream-tile text-jewelInk'}`}
              style={used ? undefined : { boxShadow: '2px 2px 0 #15100A' }}>
              <Geo text={w} tr={cyr(w)} className="text-[17px]" />
            </button>
          )
        })}
      </div>
    </div>
  )
}

function PartRows({ parts, reached, calm }: { parts: PartScore[]; reached?: boolean; calm?: boolean }) {
  return (
    <div className="flex flex-col divide-y divide-jewelInk/10 rounded-2xl border-[1.5px] border-jewelInk bg-cream-tile" data-testid="exam-parts">
      {EXAM_PARTS.map((p) => {
        const s = parts.find((x) => x.id === p.id)
        const none = !s || s.total === 0
        const clean = !none && s.correct === s.total
        return (
          <div key={p.id} className="flex items-center gap-3 px-4 py-2.5" data-testid={`exam-part-${p.id}`}>
            <div className="flex-1">
              <div className="font-sans text-[15px] font-extrabold text-jewelInk">{p.title}</div>
              <div className="font-sans text-[12px] font-semibold text-jewelInk-hint">{p.about}</div>
            </div>
            <div className={`font-sans text-[15px] font-extrabold tabular-nums ${none ? 'text-jewelInk-hint' : clean ? 'text-gold-deep' : calm ? 'text-jewelInk' : 'text-ruby'}`}>
              {none ? (reached === false ? '—' : 'не дошли') : `${s.correct} из ${s.total}`}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function ReviewButtons({ list, onReview }: { list: ExamPart[]; onReview: (moduleId: string) => void }) {
  if (list.length === 0) return null
  return (
    <div className="flex flex-col gap-2" data-testid="exam-review">
      <div className="mn-eyebrow">что повторить</div>
      {list.map((p) => (
        <button key={p.moduleId} type="button" data-testid={`exam-review-${p.moduleId}`} onClick={() => onReview(p.moduleId)}
          className="jewel-pressable flex min-h-[52px] items-center justify-between rounded-2xl border-[1.5px] border-jewelInk bg-cream-tile px-4 text-left" style={{ boxShadow: '2px 2px 0 #15100A' }}>
          <span className="font-sans text-[15px] font-extrabold text-jewelInk">«{p.moduleTitle}»</span>
          <span className="font-sans text-[13px] font-bold text-navy">к урокам</span>
        </button>
      ))}
    </div>
  )
}

function CanDo() {
  return (
    <div className="rounded-2xl border-[1.5px] border-jewelInk bg-cream-tile px-4 py-4" style={{ boxShadow: '3px 3px 0 #15100A' }} data-testid="exam-can-do">
      <div className="mn-eyebrow text-ruby">что я умею</div>
      <ul className="mt-2 flex flex-col gap-2.5">
        {CAN_DO.map((c) => (
          <li key={c.title} className="flex gap-2.5">
            <svg className="mt-1 shrink-0" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.2" fill="#F5B820" stroke="#15100A" strokeWidth="1.3" /><path d="M4.6 8.2l2.3 2.3 4.4-5" fill="none" stroke="#15100A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className="font-sans text-[14.5px] leading-snug text-jewelInk"><b className="font-extrabold">{c.title}</b> — {c.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const Page = ({ children, testid }: { children: React.ReactNode; testid: string }) => (
  <div className="flex flex-col bg-cream" style={{ minHeight: '100dvh', paddingBottom: 'calc(var(--safe-b) + 20px)' }} data-testid={testid}>{children}</div>
)

/** Тёмная шапка с килимом: у экзамена она своя — видно, что это не обычная практика. */
function Hero({ onBack, children }: { onBack?: () => void; children: React.ReactNode }) {
  return (
    <div className="bg-navy-deep text-cream" style={{ paddingTop: 'var(--safe-t)' }}>
      <div className="mn-kilim" />
      <div className="relative px-5 pb-6 pt-3">
        {onBack && (
          <button type="button" onClick={onBack} aria-label="Назад" data-testid="exam-back"
            className="absolute left-4 top-3 flex h-11 w-11 items-center justify-center rounded-xl border-[1.5px] border-cream/60 text-cream">
            <BackIcon />
          </button>
        )}
        {children}
      </div>
      <div className="mn-kilim" />
    </div>
  )
}

export default function ExamScreen({ setProgress, navigate, onReview }: Props) {
  const [state, setState] = useState<ExamStateDto | null>(null)
  const [dev, setDev] = useState(false)
  const [failed, setFailed] = useState(false)
  const [starting, setStarting] = useState(false)
  // попытка
  const [attemptId, setAttemptId] = useState<string | null>(null)
  const [tasks, setTasks] = useState<ExamTask[]>([])
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const [answer, setAnswer] = useState<Answer>(null)
  const [checked, setChecked] = useState<boolean | null>(null)
  const [confirmExit, setConfirmExit] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [saving, setSaving] = useState(false)
  const pending = useRef<{ attemptId: string; parts: PartScore[] } | null>(null)

  const running = attemptId !== null && outcome === null
  const task = running ? tasks[index] : undefined
  const mistakes = results.filter((r) => !r).length
  const allowed = state?.mistakesAllowed ?? 4

  const load = () => {
    setFailed(false)
    examApi.state().then((r) => { setState(r.state); setDev(r.dev) }).catch(() => setFailed(true))
  }
  useEffect(load, [])
  useEffect(() => () => stopClips(), [])

  // «Назад» в Telegram во время попытки не уводит с экрана молча: сначала спрашиваем.
  useOverlay(() => setConfirmExit(true), OVERLAY.screen, running && !confirmExit)
  useOverlay(() => setConfirmExit(false), OVERLAY.help, confirmExit)

  // Запись задания звучит сама, когда оно появилось.
  useEffect(() => {
    if (!task) return
    stopClips()
    if (task.audio) { const t = setTimeout(() => void playClip(task.audio!), 350); return () => clearTimeout(t) }
  }, [task?.id])

  useEffect(() => {
    if (!TEST) return
    ;(window as any).__exam = { task: task ?? null, index, total: tasks.length, mistakes }
    return () => { delete (window as any).__exam }
  }, [task, index, tasks.length, mistakes])

  const toCourse = () => navigate({ kind: 'course' })

  async function start() {
    if (starting) return
    setStarting(true)
    void unlockAudio()
    try {
      const r = await examApi.start()
      setState(r.state)
      if (!r.ok) return
      setTasks(buildExam())
      setIndex(0); setResults([]); setAnswer(null); setChecked(null); setOutcome(null)
      setAttemptId(r.attemptId)
      window.scrollTo(0, 0)
    } catch { setFailed(true) } finally { setStarting(false) }
  }

  async function save(id: string, parts: PartScore[], local: Outcome) {
    pending.current = { attemptId: id, parts }
    setSaving(true)
    try {
      const r = await examApi.finish(id, parts)
      pending.current = null
      setState(r.state)
      setProgress(progressFromDto(r.progress))
      if (r.passed) leaveParty('A1')
      setOutcome({ ...local, passed: r.passed, xpEarned: r.xpEarned, saved: true })
    } catch {
      setOutcome({ ...local, saved: false })
    } finally { setSaving(false) }
  }

  function end(all: boolean[]) {
    stopClips()
    const parts = scoreByPart(tasks, all)
    const made = all.filter((r) => !r).length
    const local: Outcome = { passed: all.length === tasks.length && made <= allowed, parts, xpEarned: 0, answered: all.length, mistakes: made, saved: false }
    window.scrollTo(0, 0)
    void save(attemptId!, parts, local)
  }

  function check() {
    if (!task || answer === null || checked !== null) return
    const right = isRight(task, answer)
    haptic(right ? 'good' : 'bad')
    setChecked(right)
    setResults((r) => [...r, right])
  }

  function next() {
    if (checked === null) return
    // пятая ошибка заканчивает попытку сразу; последнее задание — тоже конец
    if (mistakes > allowed || index + 1 >= tasks.length) { end(results); return }
    setIndex(index + 1); setAnswer(null); setChecked(null)
    window.scrollTo(0, 0)
  }

  function leave() {
    setConfirmExit(false)
    // Брошенная попытка всё равно потрачена; сервер узнаёт, на чём она оборвалась.
    if (attemptId && results.length > 0) void examApi.finish(attemptId, scoreByPart(tasks, results)).catch(() => {})
    stopClips()
    toCourse()
  }

  async function devAct(action: ExamDevAction) {
    try {
      const r = await examApi.dev(action)
      setState(r.state)
      setProgress(progressFromDto(r.progress))
      if (action === 'pass') leaveParty('A1')
      if (action === 'reset-pass') clearParty()
    } catch { /* стенд */ }
  }

  const devPanel = dev && (
    <div className="mt-2 rounded-xl border border-dashed border-jewelInk/40 px-3 py-2" data-testid="exam-dev">
      <div className="font-sans text-[11px] font-bold uppercase tracking-wider text-jewelInk-hint">стенд</div>
      <div className="mt-1 flex flex-wrap gap-2">
        {([['reset-attempts', 'сбросить попытки'], ['pass', 'сдать рубеж'], ['reset-pass', 'сбросить сдачу']] as [ExamDevAction, string][]).map(([a, label]) => (
          <button key={a} type="button" data-testid={`exam-dev-${a}`} onClick={() => void devAct(a)}
            className="min-h-[40px] rounded-lg border border-jewelInk/30 bg-white px-3 font-sans text-[12.5px] font-bold text-jewelInk">{label}</button>
        ))}
      </div>
    </div>
  )

  if (!state) {
    return (
      <Page testid="exam-loading">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
          {failed ? (
            <>
              <div className="font-sans text-[16px] font-bold text-jewelInk">Экзамен не загрузился. Проверь соединение.</div>
              <button type="button" className="jewel-btn bg-navy text-cream" onClick={load}><span className="relative z-[1]">Попробовать ещё раз</span></button>
              <button type="button" className="min-h-[44px] font-sans text-[14px] font-bold text-jewelInk-mid" onClick={toCourse}>К курсу</button>
            </>
          ) : <LoaderLetter />}
        </div>
      </Page>
    )
  }

  // ───────── Итог попытки ─────────
  if (outcome) {
    const review = toReview(outcome.parts)
    if (!outcome.saved) {
      return (
        <Page testid="exam-unsaved">
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <div className="font-sans text-[18px] font-extrabold text-jewelInk">Результат не отправился</div>
            <div className="font-sans text-[15px] text-jewelInk-mid">Ответы на месте. Проверь соединение и отправь ещё раз.</div>
            <button type="button" className="jewel-btn bg-navy text-cream" disabled={saving}
              onClick={() => pending.current && void save(pending.current.attemptId, pending.current.parts, outcome)}>
              <span className="relative z-[1]">{saving ? 'Отправляю…' : 'Отправить ещё раз'}</span>
            </button>
          </div>
        </Page>
      )
    }
    if (outcome.passed) {
      return (
        <Page testid="exam-passed">
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
            {Array.from({ length: 36 }).map((_, i) => (
              <div key={i} className="confetti absolute top-0 h-4 w-2.5"
                style={{ left: `${(i * 2.9) % 100}%`, background: ['#1B5FB0', '#E01A3C', '#F5B820', '#FBF6EC'][i % 4], border: '1px solid #15100A', transform: `rotate(${(i * 23) % 360}deg)`, animationDelay: `${(i % 12) * 80}ms` }} />
            ))}
          </div>
          <Hero>
            <div className="flex flex-col items-center pt-4 text-center">
              <div className="mn-reveal"><Arch passed /></div>
              <div className="mt-2 font-sans text-[12px] font-extrabold uppercase tracking-[0.18em] text-gold">экзамен сдан</div>
              <h1 className="mt-1 font-sans text-[30px] font-extrabold leading-tight text-cream" data-testid="exam-passed-title">У тебя A1</h1>
              <div className="mt-1 font-sans text-[14px] font-semibold text-cream/80" data-testid="exam-passed-date">Рубеж A1 сдан {state.passedAtUtc ? dateRu(state.passedAtUtc) : 'сегодня'}</div>
            </div>
          </Hero>
          <div className="relative z-[1] flex flex-col gap-4 px-5 pt-5">
            <div className="flex gap-3">
              <div className="flex-1 rounded-2xl border-[1.5px] border-jewelInk bg-gold px-3 py-3 text-center" style={{ boxShadow: '2px 2px 0 #15100A' }}>
                <div className="font-sans text-[24px] font-extrabold leading-none text-jewelInk tabular-nums" data-testid="exam-score">{outcome.answered - outcome.mistakes} из {outcome.answered}</div>
                <div className="mt-1 font-sans text-[12px] font-bold text-jewelInk">верных ответов</div>
              </div>
              {outcome.xpEarned > 0 && (
                <div className="flex-1 rounded-2xl border-[1.5px] border-jewelInk bg-cream-tile px-3 py-3 text-center" style={{ boxShadow: '2px 2px 0 #15100A' }}>
                  <div className="font-sans text-[24px] font-extrabold leading-none text-navy tabular-nums" data-testid="exam-xp">+{outcome.xpEarned}</div>
                  <div className="mt-1 font-sans text-[12px] font-bold text-jewelInk">опыта</div>
                </div>
              )}
            </div>
            <CanDo />
            <PartRows parts={outcome.parts} calm />
            <p className="font-sans text-[14px] leading-snug text-jewelInk-mid">Станции до арки теперь отмечены пройденными. Уроки остались на месте — к ним можно вернуться, когда захочешь.</p>
            <button type="button" className="jewel-btn bg-navy text-cream w-full" data-testid="exam-to-course" onClick={toCourse}><span className="relative z-[1]">К курсу</span></button>
          </div>
        </Page>
      )
    }
    const cut = outcome.answered < tasks.length
    const at = EXAM_PARTS.find((p) => p.id === tasks[outcome.answered - 1]?.part)
    return (
      <Page testid="exam-failed">
        <Hero>
          <div className="flex flex-col items-center pt-4 text-center">
            <Arch size={104} />
            <div className="mt-2 font-sans text-[12px] font-extrabold uppercase tracking-[0.18em] text-gold">рубеж a1</div>
            <h1 className="mt-1 font-sans text-[26px] font-extrabold leading-tight text-cream" data-testid="exam-failed-title">В этот раз не хватило</h1>
            <div className="mt-1 max-w-[320px] font-sans text-[14px] font-semibold leading-snug text-cream/85" data-testid="exam-failed-text">
              {cut
                ? `Пятая ошибка — попытка закончилась на части «${at?.title}», задание ${outcome.answered} из ${tasks.length}.`
                : `Ошибок вышло ${outcome.mistakes}, а можно ${allowed}.`}
            </div>
          </div>
        </Hero>
        <div className="flex flex-col gap-4 px-5 pt-5">
          <p className="font-sans text-[15px] leading-snug text-jewelInk">Это нормально: экзамен сделан трудным. Ниже видно, какие части дались, а какие стоит повторить.</p>
          <PartRows parts={outcome.parts} />
          <ReviewButtons list={review} onReview={onReview} />
          {state.attemptsLeft > 0 ? (
            <>
              <button type="button" className="jewel-btn bg-navy text-cream w-full" data-testid="exam-retry" disabled={starting} onClick={() => { setAttemptId(null); setOutcome(null); void start() }}>
                <span className="relative z-[1]">Попробовать ещё раз</span>
              </button>
              <div className="-mt-2 text-center font-sans text-[13px] font-semibold text-jewelInk-hint" data-testid="exam-attempts-note">Сегодня осталась {attemptsRu(state.attemptsLeft)}. Задания будут другие.</div>
            </>
          ) : (
            <div className="rounded-2xl border-[1.5px] border-jewelInk/30 bg-cream-deep px-4 py-3 font-sans text-[14.5px] font-semibold leading-snug text-jewelInk" data-testid="exam-attempts-note">
              На сегодня попытки закончились. Следующая откроется {whenRu(state.nextAttemptAtUtc)}.
            </div>
          )}
          <button type="button" className="min-h-[48px] font-sans text-[15px] font-bold text-jewelInk-mid" data-testid="exam-to-course" onClick={toCourse}>К курсу</button>
        </div>
      </Page>
    )
  }

  // ───────── Идёт попытка ─────────
  if (running && task) {
    const partIndex = EXAM_PARTS.findIndex((p) => p.id === task.part)
    const part = EXAM_PARTS[partIndex]
    const last = checked !== null && (mistakes > allowed || index + 1 >= tasks.length)
    const ready = answer !== null && (typeof answer === 'number' || answer.length > 0)
    const view = { answer, setAnswer, checked: checked !== null }
    return (
      <div className="flex flex-col bg-cream" style={{ minHeight: '100dvh' }} data-testid="exam-run" data-part={task.part} data-kind={task.kind} data-index={index}>
        <div className="sticky top-0 z-20 bg-navy-deep text-cream" style={{ paddingTop: 'var(--safe-t)' }}>
          <div className="mn-kilim" />
          <div className="px-4 pb-2.5 pt-2">
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setConfirmExit(true)} aria-label="Выйти из экзамена" data-testid="exam-exit"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-cream/50 text-cream">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
              </button>
              <div className="min-w-0 flex-1">
                <div className="font-sans text-[11px] font-extrabold uppercase tracking-[0.14em] text-gold" data-testid="exam-part-label">часть {partIndex + 1} из {EXAM_PARTS.length}</div>
                <div className="truncate font-sans text-[17px] font-extrabold leading-tight text-cream" data-testid="exam-part-title">{part.title}</div>
              </div>
              <div className="shrink-0 font-sans text-[15px] font-extrabold tabular-nums" data-testid="exam-counter">{index + 1} / {tasks.length}</div>
            </div>
            <div className="mt-2 flex gap-[3px]" aria-hidden="true">
              {tasks.map((t, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i < results.length ? (results[i] ? 'bg-gold' : 'bg-ruby-light') : i === index ? 'bg-cream' : 'bg-cream/25'} ${i > 0 && tasks[i - 1].part !== t.part ? 'ml-1' : ''}`} />
              ))}
            </div>
            <div className="mt-2"><MistakesLeft allowed={allowed} made={Math.min(mistakes, allowed)} /></div>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-4 px-5 pb-4 pt-4" key={task.id}>
          <h2 className="font-sans text-[17px] font-extrabold leading-snug text-jewelInk" data-testid="exam-prompt" style={{ textWrap: 'balance' as any }}>{task.prompt}</h2>
          {task.type === 'choice' && <ChoiceView task={task} {...view} />}
          {task.type === 'type' && <TypeView task={task} {...view} />}
          {task.type === 'digits' && <DigitsView task={task} {...view} />}
          {task.type === 'build' && <BuildView task={task} {...view} />}
        </div>

        <div className="sticky bottom-0 z-10 border-t border-jewelInk/10 bg-cream px-5 pt-3" style={{ paddingBottom: 'calc(var(--safe-b) + 14px)' }}>
          {checked !== null && (
            <div className={`mb-3 rounded-2xl border-[1.5px] px-4 py-3 ${checked ? 'border-jewelInk bg-gold-wash' : 'border-ruby bg-ruby-wash'}`} data-testid="exam-feedback" data-right={checked ? '1' : '0'} role="status">
              <div className="font-sans text-[15px] font-extrabold text-jewelInk">{checked ? 'Верно' : 'Ошибка. Верно так:'}</div>
              {!checked && (
                <div className="mt-1 text-jewelInk">
                  {task.right.geo ? <Geo text={task.right.text} tr={task.right.tr} className="text-[18px]" /> : <span className="font-sans text-[16px] font-bold">{task.right.text}</span>}
                  {task.right.ru && <div className="font-sans text-[13px] font-semibold text-jewelInk-mid">{task.right.ru}</div>}
                </div>
              )}
              {!checked && mistakes > allowed && <div className="mt-1.5 font-sans text-[13px] font-bold text-ruby-deep">Это пятая ошибка — попытка закончилась.</div>}
            </div>
          )}
          {checked === null
            ? <button type="button" className="jewel-btn bg-navy text-cream w-full" disabled={!ready} data-testid="exam-check" onClick={check}><span className="relative z-[1]">Проверить</span></button>
            : <button type="button" className="jewel-btn bg-navy text-cream w-full" disabled={saving} data-testid="exam-next" onClick={next}><span className="relative z-[1]">{saving ? 'Считаю…' : last ? 'К итогу' : 'Дальше'}</span></button>}
        </div>

        {confirmExit && (
          <div className="fixed inset-0 z-[80] flex items-end justify-center px-4" role="dialog" aria-modal="true" aria-label="Выйти из экзамена" data-testid="exam-exit-sheet"
            style={{ background: 'rgba(21,16,10,.55)', paddingBottom: 'calc(var(--safe-b-root) + 16px)' }} onClick={() => setConfirmExit(false)}>
            <div className="w-full max-w-[420px] rounded-[26px] border-[1.5px] border-jewelInk bg-cream px-5 pb-5 pt-5" style={{ boxShadow: '3px 3px 0 #15100A' }} onClick={(e) => e.stopPropagation()}>
              <h2 className="font-sans text-[20px] font-extrabold text-jewelInk">Выйти из экзамена?</h2>
              <p className="mt-1.5 font-sans text-[15px] leading-snug text-jewelInk-mid">
                Попытка не сохранится и будет потрачена. {state.attemptsLeft > 0 ? `Сегодня останется ещё ${attemptsRu(state.attemptsLeft)}.` : `Следующая откроется ${whenRu(state.nextAttemptAtUtc)}.`}
              </p>
              <button type="button" className="jewel-btn bg-navy text-cream w-full mt-4" data-testid="exam-exit-stay" onClick={() => setConfirmExit(false)}><span className="relative z-[1]">Продолжить экзамен</span></button>
              <button type="button" className="mt-1 min-h-[48px] w-full font-sans text-[15px] font-bold text-ruby" data-testid="exam-exit-leave" onClick={leave}>Выйти</button>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ───────── Карточка экзамена ─────────
  const passed = state.passedAtUtc !== null
  const noAttempts = !passed && state.attemptsLeft <= 0
  const lastReview = state.last && !state.last.passed ? toReview(state.last.parts) : []
  return (
    <Page testid="exam-intro">
      <Hero onBack={toCourse}>
        <div className="flex flex-col items-center pt-4 text-center">
          <Arch passed={passed} />
          <div className="mt-2 font-sans text-[12px] font-extrabold uppercase tracking-[0.18em] text-gold">экзамен</div>
          <h1 className="mt-1 font-sans text-[30px] font-extrabold leading-tight text-cream">Рубеж A1</h1>
          <div className="mt-1 max-w-[300px] font-sans text-[14px] font-semibold leading-snug text-cream/85">
            {passed ? <span data-testid="exam-passed-date">Сдан {dateRu(state.passedAtUtc!)}</span> : 'Проверка всего, что было до арки: читаешь, знакомишься, считаешь и рассказываешь про свой день.'}
          </div>
        </div>
      </Hero>

      <div className="flex flex-col gap-4 px-5 pt-5">
        {passed ? (
          <>
            <CanDo />
            <p className="font-sans text-[14px] leading-snug text-jewelInk-mid">Станции до арки отмечены пройденными. Уроки на месте — к ним можно вернуться, когда захочешь.</p>
            <button type="button" className="jewel-btn bg-navy text-cream w-full" data-testid="exam-to-course" onClick={toCourse}><span className="relative z-[1]">К курсу</span></button>
          </>
        ) : (
          <>
            <ul className="flex flex-col divide-y divide-jewelInk/10 rounded-2xl border-[1.5px] border-jewelInk bg-cream-tile" data-testid="exam-rules">
              {[
                [`${state.tasks} заданий`, 'пять частей, около 10 минут'],
                [`Можно ошибиться ${times(state.mistakesAllowed)}`, 'пятая ошибка заканчивает попытку'],
                ['Две попытки в сутки', 'каждый раз задания другие'],
                ['Нужен звук', 'часть заданий — на слух'],
              ].map(([a, b]) => (
                <li key={a} className="px-4 py-2.5">
                  <div className="font-sans text-[15px] font-extrabold text-jewelInk">{a}</div>
                  <div className="font-sans text-[13px] font-semibold text-jewelInk-hint">{b}</div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-1.5" aria-label="Части экзамена">
              {EXAM_PARTS.map((p, i) => (
                <span key={p.id} className="rounded-full border border-jewelInk/30 bg-cream-deep px-2.5 py-1 font-sans text-[12.5px] font-bold text-jewelInk">{i + 1}. {p.title}</span>
              ))}
            </div>
            {noAttempts ? (
              <>
                <div className="rounded-2xl border-[1.5px] border-jewelInk/30 bg-cream-deep px-4 py-3 font-sans text-[14.5px] font-semibold leading-snug text-jewelInk" data-testid="exam-no-attempts">
                  На сегодня попытки закончились. Следующая откроется {whenRu(state.nextAttemptAtUtc)}.
                </div>
                {state.last && !state.last.passed && <PartRows parts={state.last.parts} />}
                <ReviewButtons list={lastReview} onReview={onReview} />
                <button type="button" className="jewel-btn bg-navy text-cream w-full" data-testid="exam-to-course" onClick={toCourse}><span className="relative z-[1]">К курсу</span></button>
              </>
            ) : (
              <>
                <p className="font-sans text-[14px] leading-snug text-jewelInk-mid">Уроки проходить не обязательно: знаешь — сдавай. Сдашь — станции до арки отметятся пройденными.</p>
                <button type="button" className="jewel-btn bg-ruby text-cream w-full" data-testid="exam-start" disabled={starting} onClick={() => void start()}>
                  <span className="relative z-[1]">{starting ? 'Готовлю задания…' : 'Начать'}</span>
                </button>
                <div className="-mt-2 text-center font-sans text-[13px] font-semibold text-jewelInk-hint" data-testid="exam-attempts-left">
                  Сегодня: {attemptsRu(state.attemptsLeft)} из {state.attemptsPerDay}. Попытка тратится, когда нажмёшь «Начать».
                </div>
                {failed && <div className="text-center font-sans text-[13px] font-bold text-ruby">Не получилось начать. Проверь соединение и нажми ещё раз.</div>}
              </>
            )}
          </>
        )}
        {devPanel}
      </div>
    </Page>
  )
}

/** Сколько заданий в попытке — для карточек входа, которым незачем грузить весь экзамен. */
export const EXAM_SIZE = EXAM_TASKS
