import React, { useEffect, useMemo, useRef, useState } from 'react'
import LoaderLetter from '../components/LoaderLetter'
import GeorgianKeyboard from '../components/GeorgianKeyboard'
import { haptic, isMuted, onMuteChange, playClipToEnd, setMuted, stopClips, unlockAudio } from '../alphabet/games/fx'
import { progressFromDto } from '../progress'
import type { ProgressState, Screen } from '../types'
import { OVERLAY, useOverlay } from '../verbs/ui/overlayStack'
import { clearParty, examApiFor, leaveParty, type ExamByPartsDto, type ExamDevAction, type ExamOpenDto, type ExamStateDto } from './api'
import { A2_KIND_TITLES, A2_PARTS, LISTEN_PLAYS, buildA2Part, modulesToReview, partOver, type A2Part, type A2PartDef, type A2Task } from './a2'
import { CAN_DO_A2, MODULE_TITLES } from './a2.content'
import { isRight, type Answer } from './core'
import './a2.css'

// Экзамен «Рубеж A2». Четыре части-умения по 14 заданий: «Слушаю», «Читаю», «Пишу», «Говорю»; у каждой свой порог.
// Карточка экзамена → перед каждой частью строка сюжета («один день в Тбилиси») → задания → итог части → итог экзамена.
// Ответы сохраняются на сервере после каждого задания: попытку можно бросить и продолжить с того же места.
// Экран задания не прокручивается: шапка (часть, сколько осталось, сколько ошибок ещё можно) и кнопка всегда на месте.
// Правила (пороги, попытки, сроки) приходят с сервера; задания строятся из сида человека и номера попытки (a2.ts).

interface Props {
  setProgress: (p: ProgressState) => void
  navigate: (s: Screen) => void
  /** «Повторить» — к урокам модуля. */
  onReview: (moduleId: string) => void
  /** Есть ли модуль в каталоге: кнопки «повторить» ведут только к тому, что уже можно открыть. */
  hasModule: (moduleId: string) => boolean
}

interface PartRun { def: A2PartDef; tasks: A2Task[]; marks: boolean[]; done: boolean }
interface Session { attemptId: string; parts: PartRun[] }
type Phase = 'intro' | 'part' | 'task' | 'between' | 'final' | 'unsaved'

const api = examApiFor('A2')
const QUERY = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()
/** Открыто тестом (?playwright=1): экран отдаёт наружу текущее задание, чтобы сценарий знал верный ответ. */
const TEST = QUERY.get('playwright') === '1'
/** Только в тесте: сколько секунд на ответ в «Говорю» (чтобы проверить, что время выходит). */
const TEST_SECONDS = TEST && QUERY.get('examseconds') ? Number(QUERY.get('examseconds')) : null

const dateRu = (iso: string) => new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
const timeRu = (iso: string) => new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
function whenRu(iso: string): string {
  const at = new Date(iso), now = new Date()
  return `${at.toDateString() === now.toDateString() ? 'сегодня' : 'завтра'} в ${timeRu(iso)}`
}
const plural = (n: number, one: string, few: string, many: string) =>
  n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many
const times = (n: number) => `${n} ${plural(n, 'раз', 'раза', 'раз')}`
const tasksLeft = (n: number) => `осталось ${n} ${plural(n, 'задание', 'задания', 'заданий')}`
const attemptsRu = (n: number) => (n === 1 ? 'одна попытка' : n === 2 ? 'две попытки' : `попыток: ${n}`)
const partTitle = (id: string) => A2_PARTS.find((p) => p.id === id)?.title ?? id
const titles = (ids: readonly string[]) => ids.map((id) => `«${partTitle(id)}»`).join(', ')

/** Попытка с сервера. withTasks: false — только счёт (для карточки экзамена), задания не строятся. */
function sessionOf(open: ExamOpenDto, withTasks = true): Session {
  return {
    attemptId: open.attemptId,
    parts: open.parts.flatMap((p) => {
      const def = A2_PARTS.find((d) => d.id === p.id)
      return def ? [{ def, tasks: withTasks ? buildA2Part(def.id, open.seed, open.round) : [], marks: [...p.marks], done: p.done }] : []
    }),
  }
}

// ───────────────────────── Картинки ─────────────────────────

/** Колоннада-арка — тот же рубеж, что стоит на карте курса. */
function Arch({ size = 124, passed = false }: { size?: number; passed?: boolean }) {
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
      <path d="M12 29 L66 6 L120 29 Z" fill={passed ? '#F5B820' : '#E01A3C'} stroke="#15100A" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="10" y="23" width="112" height="7" rx="1.5" fill="#FBF6EC" stroke="#15100A" strokeWidth="1.5" />
      {[24, 52, 80, 108].map(col)}
      <rect x="8" y="83" width="116" height="6" rx="1.5" fill="#FBF6EC" stroke="#15100A" strokeWidth="1.5" />
      <text x="66" y="22" textAnchor="middle" fontSize="9" fontWeight="800" fill={passed ? '#15100A' : '#FBF6EC'} fontFamily="Manrope, sans-serif">A2</text>
      {passed && <path d="M57 56l7 7 12-14" fill="none" stroke="#E01A3C" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}

const SKY: Record<A2PartDef['time'], { top: string; low: string; hill: string; town: string; orb: string; x: number; y: number; lit: boolean }> = {
  'утро': { top: '#FCD76D', low: '#FBF6EC', hill: '#3A7FCC', town: '#0E3F7D', orb: '#F5B820', x: 66, y: 78, lit: false },
  'день': { top: '#8FBDE8', low: '#EAF2FB', hill: '#1B5FB0', town: '#0E3F7D', orb: '#F5B820', x: 180, y: 30, lit: false },
  'вечер': { top: '#F0506C', low: '#FCD76D', hill: '#A61026', town: '#15100A', orb: '#E01A3C', x: 292, y: 76, lit: true },
  'ночь': { top: '#0B2F5E', low: '#1B5FB0', hill: '#0E3F7D', town: '#15100A', orb: '#FBF6EC', x: 286, y: 30, lit: true },
}

/** Тбилиси в своё время суток: холм с крепостью, дома с балконами, телебашня. Часть экзамена — время дня. */
function DayScene({ time }: { time: A2PartDef['time'] }) {
  const s = SKY[time], id = `xa-sky-${time}`, win = s.lit ? '#F5B820' : '#C9DBF0'
  const house = (x: number, w: number, h: number, key: number) => (
    <g key={key}>
      <rect x={x} y={132 - h} width={w} height={h} fill={s.town} />
      <path d={`M${x - 3} ${132 - h} L${x + w / 2} ${132 - h - 9} L${x + w + 3} ${132 - h} Z`} fill={s.town} />
      {Array.from({ length: Math.floor(h / 15) }, (_, r) => Array.from({ length: Math.floor(w / 11) }, (_, c) => (
        <rect key={`${r}-${c}`} x={x + 4 + c * 11} y={132 - h + 5 + r * 15} width={5} height={7} rx={1} fill={win} opacity={(r + c + key) % 3 === 0 && !s.lit ? 0.5 : 0.95} />
      )))}
      <rect x={x - 2} y={132 - h + 13} width={w + 4} height={2.2} fill={s.lit ? '#F5B820' : '#FBF6EC'} opacity=".7" />
    </g>
  )
  return (
    <svg className="xa-scene" viewBox="0 0 360 132" preserveAspectRatio="xMidYMax slice" role="img" aria-label={`Тбилиси, ${time}`} data-testid="exam-scene" data-time={time}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.top} /><stop offset="1" stopColor={s.low} /></linearGradient></defs>
      <rect width="360" height="132" fill={`url(#${id})`} />
      {time === 'ночь' && [[40, 22], [92, 40], [150, 16], [214, 34], [330, 58], [20, 62], [248, 14]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="#FBF6EC" />)}
      <circle cx={s.x} cy={s.y} r="17" fill={s.orb} stroke="#15100A" strokeWidth="1.5" />
      {time === 'ночь' && <circle cx={s.x + 7} cy={s.y - 4} r="14" fill={s.top} />}
      <path d="M0 104 Q60 52 128 76 T250 62 T360 84 V132 H0 Z" fill={s.hill} />
      {/* крепость на холме */}
      <path d="M150 70 h8 v-5 h4 v5 h10 v-9 h7 v9 h12 v-5 h4 v5 h9 v8 h-54 z" fill={s.town} />
      {/* телебашня */}
      <path d="M318 84 L322 30 L326 84 Z M319.5 52 h5 M320 40 h4" stroke={s.town} strokeWidth="1.6" fill={s.town} />
      {s.lit && <circle cx="322" cy="29" r="2.2" fill="#E01A3C" />}
      {[[-4, 44, 42], [44, 34, 58], [82, 40, 36], [126, 30, 50], [160, 46, 30], [210, 34, 54], [248, 42, 40], [294, 32, 48], [330, 40, 34]].map(([x, w, h], i) => house(x, w, h, i))}
      <rect y="126" width="360" height="6" fill="#15100A" opacity=".85" />
    </svg>
  )
}

const BackIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M10 3 L4 8 L10 13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
)
const EarIcon = ({ size = 24 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
)
const Tick = () => (
  <svg style={{ flex: 'none', marginTop: 3 }} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.2" fill="#F5B820" stroke="#15100A" strokeWidth="1.3" /><path d="M4.6 8.2l2.3 2.3 4.4-5" fill="none" stroke="#15100A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

// ───────────────────────── Задания ─────────────────────────

interface ViewProps<T> { task: T; answer: Answer; setAnswer: (a: Answer) => void; checked: boolean }
type Of<K extends A2Task['type']> = Extract<A2Task, { type: K }>

/** Что слышно: одна запись или разговор из нескольких реплик подряд. */
function useSound(task: A2Task | undefined, limited: boolean, checked: boolean) {
  const urls = useMemo(() => (task ? task.audios ?? (task.audio ? [task.audio] : []) : []), [task?.id])
  const [plays, setPlays] = useState(0)
  const [line, setLine] = useState(-1)
  const token = useRef(0)
  const play = async () => {
    if (urls.length === 0) return
    const my = ++token.current
    stopClips()
    setPlays((n) => n + 1)
    for (let i = 0; i < urls.length; i++) {
      if (token.current !== my) return
      setLine(i)
      await playClipToEnd(urls[i], 9000)
      if (i + 1 < urls.length) await new Promise((r) => setTimeout(r, 420))
    }
    if (token.current === my) setLine(-1)
  }
  // Запись звучит сама, когда задание появилось.
  useEffect(() => {
    setPlays(0); setLine(-1); token.current++
    if (urls.length === 0) return
    const t = setTimeout(() => void play(), 380)
    return () => { clearTimeout(t); token.current++; stopClips() }
  }, [urls])
  const left = limited && !checked ? Math.max(0, LISTEN_PLAYS - plays) : Infinity
  return { urls, plays, line, play, left, has: urls.length > 0 }
}
type Sound = ReturnType<typeof useSound>

function Muted({ sound }: { sound: Sound }) {
  const [muted, setMutedState] = useState(isMuted())
  useEffect(() => onMuteChange(setMutedState), [])
  if (!muted) return null
  return <button type="button" className="xa-veil" style={{ color: '#E01A3C' }} onClick={() => { setMuted(false); void sound.play() }}>Звук выключен — включить</button>
}

/** Большая кнопка «Слушаю»: запись звучит сама и ещё один раз по кнопке — как на настоящем экзамене. */
function ListenBig({ sound }: { sound: Sound }) {
  const out = sound.left <= 0
  return (
    <div className="xa-listen">
      <button type="button" className={`xa-ear ${sound.line >= 0 ? 'playing' : ''}`} data-testid="exam-listen" disabled={out || sound.line >= 0}
        onClick={() => { void unlockAudio(); void sound.play() }} aria-label="Послушать ещё раз"><EarIcon size={28} /></button>
      {sound.urls.length > 1 && <div className="xa-talk" aria-hidden="true">{sound.urls.map((_, i) => <i key={i} className={i === sound.line ? 'on' : ''} />)}</div>}
      <span className="xa-hint" data-testid="exam-plays">
        {sound.line >= 0 ? (sound.urls.length > 1 ? `реплика ${sound.line + 1} из ${sound.urls.length}` : 'слушай') : out ? 'больше послушать нельзя' : Number.isFinite(sound.left) ? `можно послушать ещё ${times(sound.left)}` : 'нажми, чтобы послушать ещё раз'}
      </span>
      <Muted sound={sound} />
    </div>
  )
}

function ChoiceView({ task, answer, setAnswer, checked, sound }: ViewProps<Of<'choice'>> & { sound: Sound }) {
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [task.id])
  const veiled = !!task.veil && !open && !checked
  return (
    <>
      {task.text && (
        <div className="xa-card" data-testid="exam-text">
          {task.title && <div className="xa-text-title">{task.title}</div>}
          {/* строки текста — как в материале; строке без знака в конце ставится точка */}
          <p className="xa-text" lang="ka">{task.text.map((l) => (/[.!?]$/.test(l) ? l : `${l}.`)).join(' ')}</p>
        </div>
      )}
      {task.veil ? (
        <div className="xa-say" data-testid="exam-ask">
          <div className="xa-ava" aria-hidden="true">Н</div>
          <div className="xa-bubble">
            <div className="who">Нино</div>
            {veiled
              ? <button type="button" className="xa-veil" data-testid="exam-reveal" onClick={() => setOpen(true)}>показать текстом</button>
              : <div className="ka" lang="ka">{task.stem!.text}</div>}
          </div>
          <button type="button" className={`xa-ear sm ${sound.line >= 0 ? 'playing' : ''}`} data-testid="exam-listen" onClick={() => { void unlockAudio(); void sound.play() }} aria-label="Послушать ещё раз"><EarIcon /></button>
        </div>
      ) : task.stem ? (
        task.text
          ? <div className="xa-claim" data-testid="exam-stem">{task.stem.text}</div>
          : <div className="xa-card xa-stem" data-testid="exam-stem" lang={task.stem.geo ? 'ka' : undefined}>{task.stem.text}</div>
      ) : sound.has && <ListenBig sound={sound} />}
      <div className={`xa-opts ${task.row ? 'row' : ''}`}>
        {task.options.map((o, i) => {
          const state = !checked ? (answer === i ? 'picked' : '') : i === task.answer ? 'right' : answer === i ? 'wrong' : 'dim'
          return (
            <button key={i} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i} lang={o.geo ? 'ka' : undefined}
              onClick={() => { haptic('tap'); setAnswer(i) }} className={`xa-opt ${state}`}>{o.text}</button>
          )
        })}
      </div>
    </>
  )
}

function TypeView({ task, answer, setAnswer, checked, sound }: ViewProps<Of<'type'>> & { sound: Sound }) {
  const value = typeof answer === 'string' ? answer : ''
  return (
    <>
      {task.from && (
        <div className="xa-card xa-shift" data-testid="exam-from">
          <span className="from" lang="ka">{task.from.text}</span>
          <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true"><path d="M1 6h18M14 1l5 5-5 5" fill="none" stroke="#15100A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span className="to">{task.arrow}</span>
        </div>
      )}
      {task.ask && (
        <div className="xa-say" data-testid="exam-ask">
          <div className="xa-ava" aria-hidden="true">Н</div>
          <div className="xa-bubble"><div className="who">Нино</div><div className="ka" lang="ka">{task.ask.text}</div></div>
        </div>
      )}
      {sound.has && <ListenBig sound={sound} />}
      {!sound.has && <div className="xa-ru" data-testid="exam-type-ru">{task.from ? `нужно: «${task.ru}»` : `«${task.ru}»`}</div>}
      <div className="xa-field" data-testid="exam-type-value" lang="ka">
        {task.before?.map((w, i) => <span key={i} className="w">{w}</span>)}
        <span className={`xa-slot ${checked ? '' : 'xa-caret'}`}>{value}</span>
        {task.after?.map((w, i) => <span key={`a${i}`} className="w">{w}</span>)}
      </div>
      <div className="xa-grow" />
      <div className="xa-kbd"><GeorgianKeyboard value={value} onChange={setAnswer} disabled={checked} /></div>
    </>
  )
}

function DigitsView({ task, answer, setAnswer, checked, sound }: ViewProps<Of<'digits'>> & { sound: Sound }) {
  const value = typeof answer === 'string' ? answer : ''
  const press = (d: string) => { if (value.length < 2) { haptic('tap'); setAnswer(value + d) } }
  return (
    <>
      <ListenBig sound={sound} />
      <div className="xa-field" style={{ width: 170, margin: '0 auto' }} data-testid="exam-digits-value">
        <span style={{ fontSize: 30, fontWeight: 800 }}>{value || '—'}</span><span style={{ color: '#5A4735' }}>{task.unit ?? '₾'}</span>
      </div>
      <div className="xa-digits">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => <button key={d} type="button" disabled={checked} data-testid={`exam-digit-${d}`} onClick={() => press(d)}>{d}</button>)}
        <span />
        <button type="button" disabled={checked} data-testid="exam-digit-0" onClick={() => press('0')}>0</button>
        <button type="button" disabled={checked} aria-label="Стереть" data-testid="exam-digit-del" onClick={() => { haptic('tap'); setAnswer(value.slice(0, -1)) }}>
          <svg style={{ margin: '0 auto' }} width="20" height="16" viewBox="0 0 18 14" fill="none"><path d="M7 1H16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7L1 7z" stroke="#15100A" strokeWidth="1.5" strokeLinejoin="round" /><path d="M9 5l4 4M13 5l-4 4" stroke="#15100A" strokeWidth="1.5" strokeLinecap="round" /></svg>
        </button>
      </div>
    </>
  )
}

function BuildView({ task, answer, setAnswer, checked, sound }: ViewProps<Of<'build'>> & { sound: Sound }) {
  const words = Array.isArray(answer) ? (answer as string[]) : []
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [task.id])
  return (
    <>
      {task.ask ? (
        // Нино спрашивает вслух: текст вопроса открывается по просьбе — как в разговоре, где сначала слышишь.
        <div className="xa-say" data-testid="exam-ask">
          <div className="xa-ava" aria-hidden="true">Н</div>
          <div className="xa-bubble">
            <div className="who">Нино</div>
            {task.hidden && !open && !checked
              ? <button type="button" className="xa-veil" data-testid="exam-reveal" onClick={() => setOpen(true)}>показать текстом</button>
              : <div className="ka" lang="ka">{task.ask.geo}</div>}
          </div>
          <button type="button" className={`xa-ear sm ${sound.line >= 0 ? 'playing' : ''}`} data-testid="exam-listen" onClick={() => { void unlockAudio(); void sound.play() }} aria-label="Послушать вопрос ещё раз"><EarIcon /></button>
        </div>
      ) : null}
      <div className="xa-card xa-ru" data-testid="exam-build-ru">{task.ask ? `ответь: «${task.ru}»` : `«${task.ru}»`}</div>
      <div className="xa-answer" data-testid="exam-build-answer">
        {words.length === 0 && <span className="xa-hint">нажимай плитки — слова встанут сюда</span>}
        {words.map((w, i) => (
          <button key={`${w}-${i}`} type="button" disabled={checked} data-testid="exam-build-picked" lang="ka" className="xa-tile put"
            onClick={() => { haptic('tap'); setAnswer(words.filter((_, j) => j !== i)) }}>{w}</button>
        ))}
      </div>
      <div className="xa-tray" data-testid="exam-build-tray">
        {task.tiles.map((w) => {
          const used = words.includes(w)
          return (
            <button key={w} type="button" disabled={checked || used} data-testid="exam-tile" data-word={w} lang="ka" className={`xa-tile ${used ? 'used' : ''}`}
              onClick={() => { haptic('tap'); setAnswer([...words, w]) }}>{w}</button>
          )
        })}
      </div>
    </>
  )
}

function MatchView({ task, answer, setAnswer, checked }: ViewProps<Of<'match'>>) {
  const picks = Array.isArray(answer) && answer.length === task.left.length ? (answer as number[]) : task.left.map(() => -1)
  const [at, setAt] = useState(0)
  useEffect(() => setAt(0), [task.id])
  const assign = (option: number) => {
    haptic('tap')
    const next = picks.map((p) => (p === option ? -1 : p))
    next[at] = option
    setAnswer(next)
    const empty = next.findIndex((p) => p < 0)
    if (empty >= 0) setAt(empty)
  }
  return (
    <>
      <div className="xa-match">
        {task.left.map((ka, i) => (
          <button key={ka} type="button" disabled={checked} data-testid={`exam-match-left-${i}`} aria-pressed={at === i}
            className={`xa-pair ${checked ? (picks[i] === task.answer[i] ? 'right' : 'wrong') : at === i ? 'on' : ''}`} onClick={() => setAt(i)}>
            <span className="ka" lang="ka">{ka}</span>
            <span className={`ru ${picks[i] < 0 ? 'none' : ''}`}>{picks[i] < 0 ? (at === i ? 'выбери перевод ниже' : '…') : task.options[picks[i]]}</span>
          </button>
        ))}
      </div>
      <div className="xa-chips">
        {task.options.map((ru, i) => (
          <button key={ru} type="button" disabled={checked} data-testid={`exam-match-option-${i}`} className={`xa-chip ${picks.includes(i) ? 'used' : ''}`} onClick={() => assign(i)}>{ru}</button>
        ))}
      </div>
    </>
  )
}

function FixView({ task, answer, setAnswer, checked }: ViewProps<Of<'fix'>>) {
  const picked = answer && typeof answer === 'object' && !Array.isArray(answer) ? answer : null
  return (
    <>
      <div className="xa-ru" data-testid="exam-fix-ru">должно значить: «{task.ru}»</div>
      <div className="xa-words" data-testid="exam-fix-words">
        {task.words.map((w, i) => {
          const on = picked?.at === i
          return (
            <button key={i} type="button" disabled={checked} data-testid={`exam-fix-word-${i}`} aria-pressed={on} lang="ka" className={`xa-word ${on ? 'on' : ''}`}
              onClick={() => { haptic('tap'); setAnswer({ at: i, text: '' }) }}>
              {on ? <><span className="old">{w}</span><span className={`xa-slot ${checked ? '' : 'xa-caret'}`} style={{ minWidth: 46, minHeight: 26, borderBottomWidth: 2 }}>{picked!.text}</span></> : w}
            </button>
          )
        })}
      </div>
      <div className="xa-hint" style={{ textAlign: 'center' }}>{picked ? 'набери правильное слово' : 'нажми на слово с ошибкой'}</div>
      <div className="xa-grow" />
      <div className="xa-kbd"><GeorgianKeyboard value={picked?.text ?? ''} onChange={(text) => picked && setAnswer({ at: picked.at, text })} disabled={checked || !picked} /></div>
    </>
  )
}

const isReady = (task: A2Task, a: Answer): boolean => {
  if (a === null) return false
  if (task.type === 'choice') return typeof a === 'number'
  if (task.type === 'match') return Array.isArray(a) && a.length === task.left.length && (a as number[]).every((x) => x >= 0)
  if (task.type === 'fix') return typeof a === 'object' && !Array.isArray(a) && a.text.trim().length > 0
  return (typeof a === 'string' || Array.isArray(a)) && a.length > 0
}

// ───────────────────────── Счёт по умениям ─────────────────────────

function Skills({ by, session, tags }: { by: ExamByPartsDto; session?: Session | null; tags?: Record<string, string> }) {
  return (
    <div className="xa-skills" data-testid="exam-skills">
      {A2_PARTS.map((p) => {
        const s = by.parts.find((x) => x.id === p.id)
        const run = session?.parts.find((x) => x.def.id === p.id)
        const none = !s || s.best === null
        const tag = tags?.[p.id] ?? (none ? (run && !run.done ? (run.marks.length ? 'идёт' : 'впереди') : 'ещё не сдавал') : s!.passed ? 'часть сдана' : `не сдана: нужно ${by.minPerPart} из ${by.partTasks}`)
        return (
          <div key={p.id} className={`xa-skill ${none ? 'none' : s!.passed ? 'ok' : 'no'}`} data-testid={`exam-skill-${p.id}`} data-passed={none ? '' : s!.passed ? '1' : '0'}>
            <div className="name">{p.title}<small>{p.about}</small></div>
            <div className="num">{none ? '—' : `${s!.best} из ${by.partTasks}`}</div>
            <div className="bar"><i style={{ width: `${none ? 0 : (s!.best! / by.partTasks) * 100}%` }} /><u style={{ left: `${(by.minPerPart / by.partTasks) * 100}%` }} /></div>
            <div className="tag">{tag}</div>
          </div>
        )
      })}
    </div>
  )
}

function CanDo() {
  return (
    <div className="xa-card xa-cando" data-testid="exam-can-do">
      <div className="xa-text-title">что я умею на A2</div>
      <ul>
        {CAN_DO_A2.map((c) => <li key={c.title}><Tick /><span><b>{c.title}</b> — {c.text}</span></li>)}
      </ul>
    </div>
  )
}

function Hero({ onBack, children }: { onBack?: () => void; children: React.ReactNode }) {
  return (
    <div className="xa-hero">
      <div className="mn-kilim" />
      {onBack && <button type="button" className="xa-x xa-back" onClick={onBack} aria-label="Назад" data-testid="exam-back"><BackIcon /></button>}
      <div className="xa-hero-in">{children}</div>
      <div className="mn-kilim" />
    </div>
  )
}

// ───────────────────────── Экран ─────────────────────────

export default function ExamA2Screen({ setProgress, navigate, onReview, hasModule }: Props) {
  const [state, setState] = useState<ExamStateDto | null>(null)
  const [dev, setDev] = useState(false)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [phase, setPhase] = useState<Phase>('intro')
  const [session, setSession] = useState<Session | null>(null)
  const [partAt, setPartAt] = useState(0)
  const [answer, setAnswer] = useState<Answer>(null)
  const [checked, setChecked] = useState<boolean | null>(null)
  const [timeUp, setTimeUp] = useState(false)
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [confirmExit, setConfirmExit] = useState(false)
  const [outcome, setOutcome] = useState<{ passed: boolean; xpEarned: number } | null>(null)

  const by = state?.byParts ?? null
  const run = session?.parts[partAt]
  // пока ответ не проверен, задание — следующее без ответа; после проверки — то, на которое только что ответили
  const index = run ? (checked === null ? run.marks.length : run.marks.length - 1) : 0
  const task = phase === 'task' && run ? run.tasks[index] : undefined
  const allowed = state?.mistakesAllowed ?? 4
  const mistakes = run ? run.marks.filter((m) => !m).length : 0
  const inAttempt = phase === 'part' || phase === 'task' || phase === 'between'
  const sound = useSound(task, task?.part === 'listen', checked !== null)

  const load = () => {
    setFailed(false)
    api.state().then((r) => { setState(r.state); setDev(r.dev) }).catch(() => setFailed(true))
  }
  useEffect(load, [])
  useEffect(() => () => stopClips(), [])

  // «Назад» в Telegram во время попытки не уводит с экрана молча: сначала спрашиваем.
  useOverlay(() => setConfirmExit(true), OVERLAY.screen, inAttempt && !confirmExit)
  useOverlay(() => setConfirmExit(false), OVERLAY.help, confirmExit)

  // «Говорю»: на ответ есть время. Вышло — проверяется то, что собрано.
  const seconds = task?.type === 'build' && task.seconds ? TEST_SECONDS ?? task.seconds : null
  const checkRef = useRef<(late?: boolean) => void>(() => {})
  useEffect(() => {
    if (!task || seconds === null) { setTimeLeft(null); return }
    const end = Date.now() + seconds * 1000
    setTimeLeft(seconds * 1000)
    const t = setInterval(() => {
      const left = end - Date.now()
      setTimeLeft(Math.max(0, left))
      if (left <= 0) { clearInterval(t); checkRef.current(true) }
    }, 200)
    return () => clearInterval(t)
  }, [task?.id, seconds])

  useEffect(() => {
    if (!TEST) return
    ;(window as any).__exam = { phase, part: run?.def.id ?? null, task: task ?? null, index, total: run?.tasks.length ?? 0, mistakes, checked }
    return () => { delete (window as any).__exam }
  }, [phase, run, task, index, mistakes, checked])

  const toCourse = () => navigate({ kind: 'course' })
  const marksOf = (s: Session) => s.parts.map((p) => ({ id: p.def.id, marks: p.marks }))

  function enter(next: ExamStateDto) {
    const open = next.byParts?.open
    if (!open) return false
    const s = sessionOf(open)
    const at = s.parts.findIndex((p) => !p.done)
    if (at < 0) return false
    setSession(s); setPartAt(at); setAnswer(null); setChecked(null); setTimeUp(false); setOutcome(null)
    setPhase('part')
    return true
  }

  async function begin() {
    if (busy) return
    setBusy(true); setFailed(false)
    void unlockAudio()
    try {
      const r = await api.start()
      setState(r.state)
      if (r.ok) enter(r.state)
    } catch { setFailed(true) } finally { setBusy(false) }
  }

  /** Часть закончена: ответы уходят на сервер, он говорит, закончен ли экзамен. */
  async function closePart(s: Session) {
    setBusy(true)
    try {
      const r = await api.save(s.attemptId, marksOf(s))
      setState(r.state)
      setProgress(progressFromDto(r.progress))
      if (r.finished) {
        if (r.passed) leaveParty('A2')
        setOutcome({ passed: r.passed, xpEarned: r.xpEarned })
        setPhase('final')
      } else setPhase('between')
    } catch { setPhase('unsaved') } finally { setBusy(false) }
  }

  function check(late = false) {
    if (!task || !run || !session || checked !== null) return
    if (!late && !isReady(task, answer)) return
    const right = isReady(task, answer) && isRight(task, answer)
    haptic(right ? 'good' : 'bad')
    stopClips()
    const marks = [...run.marks, right]
    const next: Session = { ...session, parts: session.parts.map((p, i) => (i === partAt ? { ...p, marks, done: partOver(marks, by?.partTasks, by?.minPerPart) } : p)) }
    setSession(next); setChecked(right); setTimeUp(late)
    // ответ сохраняется сразу: выйти из экзамена можно в любой момент
    if (!next.parts[partAt].done) void api.save(next.attemptId, marksOf(next)).catch(() => {})
  }
  checkRef.current = check

  function next() {
    if (checked === null || !run || !session) return
    stopClips()
    // последний ответ части: разбор остаётся на экране, пока сервер считает итог части
    if (run.done) { void closePart(session); return }
    setAnswer(null); setChecked(null); setTimeUp(false)
  }

  function nextPart() {
    if (!session) return
    const at = session.parts.findIndex((p) => !p.done)
    if (at < 0) return
    setPartAt(at); setAnswer(null); setChecked(null); setPhase('part')
  }

  function leave() {
    setConfirmExit(false)
    if (session) void api.save(session.attemptId, marksOf(session)).catch(() => {})
    stopClips()
    toCourse()
  }

  async function devAct(action: ExamDevAction) {
    try {
      const r = await api.dev(action)
      setState(r.state)
      setProgress(progressFromDto(r.progress))
      setSession(null); setOutcome(null); setPhase('intro')
      if (r.state.passedAtUtc) leaveParty('A2'); else clearParty()
    } catch { /* стенд */ }
  }

  const exitSheet = confirmExit && state && (
    <div className="xa-sheet" role="dialog" aria-modal="true" aria-label="Выйти из экзамена" data-testid="exam-exit-sheet" onClick={() => setConfirmExit(false)}>
      <div onClick={(e) => e.stopPropagation()}>
        <h2>Выйти из экзамена?</h2>
        <p data-testid="exam-exit-text">
          Ответы сохранены. Продолжить с этого же места можно {by?.open ? `до ${timeRu(by.open.resumeUntilUtc)} ${new Date(by.open.resumeUntilUtc).toDateString() === new Date().toDateString() ? 'сегодня' : 'завтра'}` : 'в течение суток'} — новая попытка не потратится.
        </p>
        <button type="button" className="xa-btn" data-testid="exam-exit-stay" onClick={() => setConfirmExit(false)}>Продолжить экзамен</button>
        <button type="button" className="xa-link" style={{ color: '#E01A3C' }} data-testid="exam-exit-leave" onClick={leave}>Выйти</button>
      </div>
    </div>
  )

  if (!state || !by) {
    return (
      <div className="xa xa-fit" data-testid="exam-loading">
        <div className="xa-mid" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          {failed ? (
            <>
              <div className="xa-prompt">Экзамен не загрузился. Проверь соединение.</div>
              <button type="button" className="xa-btn" onClick={load}>Попробовать ещё раз</button>
              <button type="button" className="xa-link" onClick={toCourse}>К курсу</button>
            </>
          ) : <LoaderLetter />}
        </div>
      </div>
    )
  }

  // ───────── Ответы части не дошли до сервера ─────────
  if (phase === 'unsaved' && session) {
    return (
      <div className="xa xa-fit" data-testid="exam-unsaved">
        <div className="xa-mid" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div className="xa-title" style={{ fontSize: 20 }}>Ответы не отправились</div>
          <div className="xa-lead">Они на месте. Проверь соединение и отправь ещё раз.</div>
          <button type="button" className="xa-btn" disabled={busy} data-testid="exam-resend" onClick={() => void closePart(session)}>{busy ? 'Отправляю…' : 'Отправить ещё раз'}</button>
        </div>
      </div>
    )
  }

  // ───────── Итог экзамена ─────────
  if (phase === 'final' && outcome) {
    const scored = by.parts.filter((p) => p.best !== null)
    const top = Math.max(...scored.map((p) => p.best!)), low = Math.min(...scored.map((p) => p.best!))
    if (outcome.passed) {
      const tags: Record<string, string> = {}
      for (const p of scored) tags[p.id] = p.best === top ? 'сильная сторона' : p.best === low ? 'стоит подтянуть' : 'уверенно'
      return (
        <div className="xa xa-scroll" data-testid="exam-passed">
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
            {Array.from({ length: 36 }).map((_, i) => (
              <div key={i} className="confetti absolute top-0 h-4 w-2.5"
                style={{ left: `${(i * 2.9) % 100}%`, background: ['#1B5FB0', '#E01A3C', '#F5B820', '#FBF6EC'][i % 4], border: '1px solid #15100A', transform: `rotate(${(i * 23) % 360}deg)`, animationDelay: `${(i % 12) * 80}ms` }} />
            ))}
          </div>
          <Hero>
            <div className="mn-reveal"><Arch passed /></div>
            <div className="xa-eyebrow">экзамен сдан</div>
            <h1 data-testid="exam-passed-title">У тебя A2</h1>
            <p data-testid="exam-passed-date">Рубеж A2 сдан {state.passedAtUtc ? dateRu(state.passedAtUtc) : 'сегодня'}</p>
          </Hero>
          <div className="xa-page">
            <div className="xa-two">
              <div style={{ background: '#F5B820' }}><b data-testid="exam-score">{by.total} из {state.tasks}</b><span>верных ответов</span></div>
              {outcome.xpEarned > 0 && <div><b style={{ color: '#1B5FB0' }} data-testid="exam-xp">+{outcome.xpEarned}</b><span>опыта</span></div>}
            </div>
            <Skills by={by} tags={tags} />
            <CanDo />
            <p className="xa-hint" style={{ fontSize: 14 }}>Станции до арки A2 теперь отмечены пройденными. Уроки остались на месте — к ним можно вернуться, когда захочешь.</p>
            <button type="button" className="xa-btn" data-testid="exam-to-course" onClick={toCourse}>К курсу</button>
          </div>
        </div>
      )
    }
    const done = by.parts.filter((p) => p.passed).map((p) => p.id)
    const todo = by.next
    const onlyTotal = by.parts.every((p) => p.passed)
    const tasksAll = session?.parts.flatMap((p) => p.tasks) ?? []
    const marksAll = session?.parts.flatMap((p) => p.tasks.map((_, i) => p.marks[i])) ?? []
    const review = modulesToReview(tasksAll, marksAll).filter(hasModule).slice(0, 4)
    return (
      <div className="xa xa-scroll" data-testid="exam-failed">
        <Hero>
          <Arch size={96} />
          <div className="xa-eyebrow">рубеж a2</div>
          <h1 style={{ fontSize: 26 }} data-testid="exam-failed-title">{done.length > 0 ? 'Часть рубежа сдана' : 'В этот раз не хватило'}</h1>
          <p data-testid="exam-failed-text">
            {onlyTotal
              ? `Все четыре части сданы, но в сумме ${by.total} из ${state.tasks}, а нужно ${by.minTotal}. Пересдай части послабее — засчитается лучший результат.`
              : done.length > 0
                ? `Получилось: ${titles(done)}. Осталось пересдать: ${titles(todo)}.`
                : `Ни одна часть пока не набрала ${by.minPerPart} из ${by.partTasks}. Экзамен сделан трудным — это нормально.`}
          </p>
        </Hero>
        <div className="xa-page">
          <Skills by={by} />
          {done.length > 0 && <div className="xa-note" data-testid="exam-kept-note">Сданные части хранятся {by.keepDays} дней: пересдавать нужно только несданное. Задания будут другие.</div>}
          {review.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} data-testid="exam-review">
              <div className="mn-eyebrow">что повторить</div>
              {review.map((id) => (
                <button key={id} type="button" className="xa-review" data-testid={`exam-review-${id}`} onClick={() => onReview(id)}>«{MODULE_TITLES[id] ?? id}»<span>к урокам</span></button>
              ))}
            </div>
          )}
          {state.attemptsLeft > 0 ? (
            <>
              <button type="button" className="xa-btn ruby" data-testid="exam-retry" disabled={busy} onClick={() => void begin()}>Пересдать: {todo.map(partTitle).join(', ')}</button>
              <div className="xa-hint" style={{ textAlign: 'center', marginTop: -6 }} data-testid="exam-attempts-note">Сегодня осталась {attemptsRu(state.attemptsLeft)}.</div>
            </>
          ) : <div className="xa-note" data-testid="exam-attempts-note">На сегодня попытки закончились. Следующая откроется {whenRu(state.nextAttemptAtUtc)}.</div>}
          <button type="button" className="xa-link" data-testid="exam-to-course" onClick={toCourse}>К курсу</button>
        </div>
      </div>
    )
  }

  // ───────── Перед частью: строка сюжета ─────────
  if (phase === 'part' && run && session) {
    const n = A2_PARTS.findIndex((p) => p.id === run.def.id) + 1
    const resumed = run.marks.length > 0
    return (
      <div className="xa xa-fit" data-testid="exam-part-intro" data-part={run.def.id}>
        <div style={{ background: '#0E3F7D', paddingTop: 'var(--safe-t)' }}><div className="mn-kilim" /></div>
        <DayScene time={run.def.time} />
        <div className="xa-mid">
          <div className="xa-eyebrow" style={{ color: '#E01A3C' }}>часть {n} из {A2_PARTS.length} · {run.def.time}</div>
          <div className="xa-title" data-testid="exam-part-title">{run.def.title}</div>
          <div className="xa-lead">{run.def.story}</div>
          <div className="xa-facts">
            <div><b>{resumed ? `Продолжаем с задания ${run.marks.length + 1} из ${run.tasks.length}` : `${run.tasks.length} заданий`}</b><span>чтобы сдать часть, нужно {by.minPerPart} верных</span></div>
            <div><b>Можно ошибиться {times(Math.max(0, allowed - mistakes))}</b><span>{run.def.id === 'listen' ? 'запись звучит сама и ещё один раз по кнопке' : run.def.id === 'speak' ? 'на каждый ответ — время, как в разговоре' : run.def.id === 'write' ? 'набираешь сам, на грузинской клавиатуре' : 'без звука и без подсказок'}</span></div>
          </div>
        </div>
        <div className="xa-foot">
          <button type="button" className="xa-btn ruby" data-testid="exam-part-go" onClick={() => { void unlockAudio(); setPhase('task') }}>{resumed ? 'Продолжить' : 'Начать часть'}</button>
          <button type="button" className="xa-link" data-testid="exam-exit" onClick={() => setConfirmExit(true)}>Прерваться</button>
        </div>
        {exitSheet}
      </div>
    )
  }

  // ───────── Между частями ─────────
  if (phase === 'between' && session) {
    const justDone = session.parts[partAt]
    const score = justDone.marks.filter(Boolean).length
    const ok = score >= by.minPerPart
    const upcoming = session.parts.find((p) => !p.done)
    return (
      <div className="xa xa-fit" data-testid="exam-part-end" data-part={justDone.def.id} data-passed={ok ? '1' : '0'}>
        <div style={{ background: '#0E3F7D', paddingTop: 'var(--safe-t)' }}><div className="mn-kilim" /></div>
        <div className="xa-mid">
          <div className="xa-eyebrow" style={{ color: '#E01A3C' }}>часть «{justDone.def.title}» закончена</div>
          <div className="xa-title" data-testid="exam-part-score">{score} из {by.partTasks}</div>
          <div className="xa-lead" data-testid="exam-part-verdict">
            {ok
              ? 'Часть сдана. Результат сохранён — даже если прерваться сейчас.'
              : `Не хватило до ${by.minPerPart}. Экзамен идёт дальше: остальные части можно сдать сейчас, а эту — пересдать отдельно.`}
          </div>
          <Skills by={by} session={session} />
        </div>
        <div className="xa-foot">
          <button type="button" className="xa-btn" data-testid="exam-part-next" onClick={nextPart}>Дальше: «{upcoming?.def.title}»</button>
          <button type="button" className="xa-link" data-testid="exam-exit" onClick={() => setConfirmExit(true)}>Прерваться</button>
        </div>
        {exitSheet}
      </div>
    )
  }

  // ───────── Идёт задание ─────────
  if (phase === 'task' && task && run) {
    const n = A2_PARTS.findIndex((p) => p.id === run.def.id) + 1
    const left = Math.max(0, allowed - mistakes)
    const remain = run.tasks.length - run.marks.length
    const view = { answer, setAnswer, checked: checked !== null, sound }
    const listen = task.part === 'listen'
    return (
      <div className="xa xa-fit" data-testid="exam-run" data-part={task.part} data-kind={task.kind} data-type={task.type} data-index={index}>
        <div className="xa-head">
          <div className="mn-kilim" />
          <div className="xa-head-in">
            <div className="xa-head-row">
              <button type="button" className="xa-x" onClick={() => setConfirmExit(true)} aria-label="Выйти из экзамена" data-testid="exam-exit">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
              </button>
              <div style={{ minWidth: 0 }}>
                <div className="xa-eyebrow" data-testid="exam-part-label">часть {n} из {A2_PARTS.length}</div>
                <div className="xa-part" data-testid="exam-part-title">{run.def.title}</div>
              </div>
              <div className="xa-count" data-testid="exam-counter"><b>{index + 1} / {run.tasks.length}</b><span data-testid="exam-remaining" data-left={remain}>{remain > 0 ? tasksLeft(remain) : 'последнее задание'}</span></div>
            </div>
            <div className="xa-segs" aria-hidden="true">
              {run.tasks.map((_, i) => <i key={i} className={i < run.marks.length ? (run.marks[i] ? 'ok' : 'no') : i === index ? 'now' : ''} />)}
            </div>
            <div className="xa-left" data-testid="exam-mistakes" data-left={left} aria-label={`В этой части можно ошибиться ещё ${times(left)}`}>
              <span className="xa-dots" aria-hidden="true">{Array.from({ length: allowed }, (_, i) => <i key={i} className={i < left ? 'on' : ''} />)}</span>
              <span>{mistakes > allowed ? 'часть не сдана' : left > 0 ? `в этой части можно ошибиться ещё ${times(left)}` : 'ошибаться в этой части больше нельзя'}</span>
            </div>
          </div>
        </div>

        <div className="xa-body" key={task.id} data-testid="exam-body">
          <div className="xa-kind" data-testid="exam-kind">{A2_KIND_TITLES[task.kind]}</div>
          <h2 className="xa-prompt" data-testid="exam-prompt">{task.prompt}</h2>
          {timeLeft !== null && seconds !== null && (
            <div className="xa-timer-row" data-testid="exam-timer" data-left={Math.ceil(timeLeft / 1000)}>
              <div className={`xa-timer ${timeLeft < 10000 ? 'low' : ''}`}><i style={{ width: `${(timeLeft / (seconds * 1000)) * 100}%` }} /></div>
              <span>{Math.ceil(timeLeft / 1000)} с</span>
            </div>
          )}
          {task.type === 'choice' && <ChoiceView task={task} {...view} />}
          {task.type === 'type' && <TypeView task={task} {...view} />}
          {task.type === 'digits' && <DigitsView task={task} {...view} />}
          {task.type === 'build' && <BuildView task={task} {...view} />}
          {task.type === 'match' && <MatchView task={task} {...view} />}
          {task.type === 'fix' && <FixView task={task} {...view} />}
        </div>

        <div className="xa-foot">
          <button type="button" className="xa-btn" disabled={!isReady(task, answer) || checked !== null} data-testid="exam-check" onClick={() => check()}>Проверить</button>
        </div>

        {checked !== null && (
          <div className={`xa-fb ${checked ? '' : 'bad'}`} data-testid="exam-feedback" data-right={checked ? '1' : '0'} role="status">
            <h3>{checked ? 'Верно' : timeUp ? 'Время вышло. Верно так:' : 'Ошибка. Верно так:'}</h3>
            {!checked && (task.right.geo
              ? <><div className="ka" lang="ka">{task.right.text}</div>{task.right.tr && task.type !== 'match' && <div className="tr">{task.right.tr}</div>}</>
              : <div className="ka" style={{ fontSize: 16 }}>{task.right.text}</div>)}
            {/* в «Слушаю» грузинского текста нет и после ответа: только смысл по-русски */}
            {!listen && task.right.ru && <div className="ru">{task.right.ru}</div>}
            {!checked && mistakes > allowed && <div className="end" data-testid="exam-part-lost">Это пятая ошибка: часть «{run.def.title}» не сдана. Экзамен идёт дальше.</div>}
            <button type="button" className="xa-btn" disabled={busy} data-testid="exam-next" onClick={next}>{busy ? 'Считаю…' : run.done ? 'К итогу части' : 'Дальше'}</button>
          </div>
        )}
        {exitSheet}
      </div>
    )
  }

  // ───────── Карточка экзамена ─────────
  const passed = state.passedAtUtc !== null
  const open = by.open
  const openPart = open?.parts.find((p) => !p.done)
  const kept = by.parts.some((p) => p.best !== null)
  const retake = !passed && !open && kept
  const noAttempts = !passed && !open && state.attemptsLeft <= 0
  return (
    <div className="xa xa-scroll" data-testid="exam-intro">
      <Hero onBack={toCourse}>
        <Arch passed={passed} />
        <div className="xa-eyebrow">экзамен</div>
        <h1>Рубеж A2</h1>
        <p>{passed ? <span data-testid="exam-passed-date">Сдан {dateRu(state.passedAtUtc!)}</span> : 'Один день в Тбилиси: с утра слушаешь, днём читаешь, вечером пишешь, за ужином говоришь.'}</p>
      </Hero>
      <div className="xa-page">
        {passed ? (
          <>
            <CanDo />
            <p className="xa-hint" style={{ fontSize: 14 }}>Станции до арки A2 отмечены пройденными. Уроки на месте — к ним можно вернуться, когда захочешь.</p>
            <button type="button" className="xa-btn" data-testid="exam-to-course" onClick={toCourse}>К курсу</button>
          </>
        ) : (
          <>
            {kept || open ? <Skills by={by} session={open ? sessionOf(open, false) : null} /> : (
              <div className="xa-facts" data-testid="exam-rules">
                <div><b>{state.tasks} заданий, четыре части</b><span>«Слушаю», «Читаю», «Пишу», «Говорю» — около 25 минут</span></div>
                <div><b>В каждой части — {by.minPerPart} из {by.partTasks}</b><span>и {by.minTotal} из {state.tasks} всего: сильная часть слабую не вытянет</span></div>
                <div><b>Можно прерваться</b><span>ответы сохраняются, продолжить можно в течение суток</span></div>
                <div><b>{state.attemptsPerDay === 2 ? 'Две попытки' : `Попыток: ${state.attemptsPerDay}`} в сутки</b><span>сданная часть хранится {by.keepDays} дней — пересдаёшь только несданное</span></div>
                <div><b>Нужен звук</b><span>первая часть — целиком на слух</span></div>
              </div>
            )}
            {open && openPart ? (
              <>
                <div className="xa-note" data-testid="exam-open-note">
                  Попытка не закончена: часть «{partTitle(openPart.id)}», задание {Math.min(openPart.marks.length + 1, by.partTasks)} из {by.partTasks}. Продолжить можно до {timeRu(open.resumeUntilUtc)} {new Date(open.resumeUntilUtc).toDateString() === new Date().toDateString() ? 'сегодня' : 'завтра'}.
                </div>
                <button type="button" className="xa-btn ruby" data-testid="exam-start" disabled={busy} onClick={() => void begin()}>{busy ? 'Готовлю задания…' : 'Продолжить'}</button>
              </>
            ) : noAttempts ? (
              <>
                <div className="xa-note" data-testid="exam-no-attempts">На сегодня попытки закончились. Следующая откроется {whenRu(state.nextAttemptAtUtc)}.{kept ? ` Осталось пересдать: ${titles(by.next)}.` : ''}</div>
                <button type="button" className="xa-btn" data-testid="exam-to-course" onClick={toCourse}>К курсу</button>
              </>
            ) : (
              <>
                {retake
                  ? <div className="xa-note" data-testid="exam-kept-note">Сданные части хранятся {by.keepDays} дней. Осталось пересдать: {titles(by.next)}.</div>
                  : <p className="xa-hint" style={{ fontSize: 14 }}>Уроки проходить не обязательно: знаешь — сдавай. Сдашь — станции до арки отметятся пройденными.</p>}
                <button type="button" className="xa-btn ruby" data-testid="exam-start" disabled={busy} onClick={() => void begin()}>
                  {busy ? 'Готовлю задания…' : retake ? `Пересдать: ${by.next.map(partTitle).join(', ')}` : 'Начать'}
                </button>
                <div className="xa-hint" style={{ textAlign: 'center', marginTop: -6 }} data-testid="exam-attempts-left">
                  Сегодня: {attemptsRu(state.attemptsLeft)} из {state.attemptsPerDay}. Попытка тратится, когда нажмёшь «{retake ? 'Пересдать' : 'Начать'}».
                </div>
                {failed && <div className="xa-hint" style={{ textAlign: 'center', color: '#E01A3C', fontWeight: 800 }}>Не получилось начать. Проверь соединение и нажми ещё раз.</div>}
              </>
            )}
          </>
        )}
        {dev && (
          <div className="xa-dev" data-testid="exam-dev">
            <div className="xa-kind" style={{ margin: 0 }}>стенд</div>
            {([['reset-attempts', 'сбросить попытки'], ['pass-part', 'сдать часть'], ['pass', 'сдать рубеж'], ['reset-pass', 'сбросить сдачу']] as [ExamDevAction, string][]).map(([a, label]) => (
              <button key={a} type="button" data-testid={`exam-dev-${a}`} onClick={() => void devAct(a)}>{label}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
