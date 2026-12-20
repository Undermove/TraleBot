import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import LoaderLetter from '../components/LoaderLetter'
import GeorgianKeyboard from '../components/GeorgianKeyboard'
import { haptic, isMuted, onMuteChange, playClipToEnd, setMuted, stopClips, unlockAudio } from '../alphabet/games/fx'
import { play as playRec, stopPlay } from '../lessonkit/player'
import { voiceMsg, type VoiceApi } from '../lessonkit/voice'
import { puppet, whoIcon, VOICE_NAME } from '../lessonkit/story'
import { bomboraRig } from '../myday/puppets'
import { progressFromDto } from '../progress'
import type { ProgressState, Screen } from '../types'
import { OVERLAY, useOverlay } from '../verbs/ui/overlayStack'
import { clearParty, examApiFor, leaveParty, type ExamByPartsDto, type ExamDevAction, type ExamOpenDto, type ExamStateDto } from './api'
import {
  B1_KIND_TITLES, B1_PARTS, LETTER_CHECKS, LISTEN_PLAYS, buildB1Part, checkLetter, comicFrame, isRight, modulesToReview, partOver, scoreByModule,
  type B1Part, type B1PartDef, type B1Task, type LetterResult, type Pic, type Rec,
} from './b1'
import { CAN_DO_B1, MODULE_TITLES } from './b1.content'
import type { Answer } from './core'
import './a2.css'
import './b1.css'

// Экзамен «Рубеж B1». Неделя у Нино в деревне: четыре части по 15 заданий («Слушаю», «Читаю», «Пишу», «Говорю»),
// у каждой свой порог (11 из 15) и общий — 48 из 60. Устроен как «Рубеж A2» (ExamA2Screen.tsx): карточка экзамена →
// строка сюжета перед частью → задания → итог части → итог экзамена; ответы уходят на сервер после каждого задания.
// После ответа — короткая реакция «верно / не так», без разбора (план B1, раздел 14.6). Экран задания не прокручивается.
// Новое против A2: голосовые и разговоры (lessonkit/voice.ts, player.ts), абзацы по порядку, письмо другу с проверкой
// правилами (одно поле — четыре задания), пересказ по картинкам истории модуля, «Наберу сам» вместо плиток.

interface Props {
  setProgress: (p: ProgressState) => void
  navigate: (s: Screen) => void
  onReview: (moduleId: string) => void
  hasModule: (moduleId: string) => boolean
}

interface PartRun { def: B1PartDef; tasks: B1Task[]; marks: boolean[]; done: boolean }
interface Session { attemptId: string; parts: PartRun[] }
type Phase = 'intro' | 'part' | 'task' | 'between' | 'final' | 'unsaved'

const api = examApiFor('B1')
const QUERY = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()
const TEST = QUERY.get('playwright') === '1'
const TEST_SECONDS = TEST && QUERY.get('examseconds') ? Number(QUERY.get('examseconds')) : null
/** Письмо другу живёт только на устройстве: на сервер уходят лишь отметки 0/1 по пунктам. */
const LETTER_KEY = 'exam-b1-letter'

const dateRu = (iso: string) => new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
const timeRu = (iso: string) => new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
function whenRu(iso: string): string {
  const at = new Date(iso), now = new Date()
  return `${at.toDateString() === now.toDateString() ? 'сегодня' : 'завтра'} в ${timeRu(iso)}`
}
const plural = (n: number, one: string, few: string, many: string) =>
  n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many
const times = (n: number) => `${n} ${plural(n, 'раз', 'раза', 'раз')}`
const attemptsRu = (n: number) => (n === 1 ? 'одна попытка' : n === 2 ? 'две попытки' : `попыток: ${n}`)
const partTitle = (id: string) => B1_PARTS.find((p) => p.id === id)?.title ?? id
const titles = (ids: readonly string[]) => ids.map((id) => `«${partTitle(id)}»`).join(', ')

function sessionOf(open: ExamOpenDto, withTasks = true): Session {
  return {
    attemptId: open.attemptId,
    parts: open.parts.flatMap((p) => {
      const def = B1_PARTS.find((d) => d.id === p.id)
      return def ? [{ def, tasks: withTasks ? buildB1Part(def.id, open.seed, open.round) : [], marks: [...p.marks], done: p.done }] : []
    }),
  }
}

/** Сколько заданий закрывает один ответ: письмо другу — все свои пункты сразу, остальное — одно. */
const groupLen = (tasks: readonly B1Task[], i: number) => {
  const t = tasks[i]
  if (!t || t.type !== 'letter') return 1
  let n = 1
  while (tasks[i + n]?.type === 'letter' && (tasks[i + n] as Extract<B1Task, { type: 'letter' }>).group === t.group) n++
  return n
}

// ───────────────────────── Картинки ─────────────────────────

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
      <text x="66" y="22" textAnchor="middle" fontSize="9" fontWeight="800" fill={passed ? '#15100A' : '#FBF6EC'} fontFamily="Manrope, sans-serif">B1</text>
      {passed && <path d="M57 56l7 7 12-14" fill="none" stroke="#E01A3C" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}

const WEATHER: Record<string, { top: string; low: string; hill: string; far: string; sun: boolean; rain: boolean; clouds: number; dusk: boolean }> = {
  'дождь': { top: '#9FB3C8', low: '#E3E9EF', hill: '#4E8A4A', far: '#7FA8C9', sun: false, rain: true, clouds: 3, dusk: false },
  'солнце': { top: '#8FBDE8', low: '#EAF2FB', hill: '#5AA052', far: '#3A7FCC', sun: true, rain: false, clouds: 1, dusk: false },
  'облачно': { top: '#C7D3DE', low: '#F3EFE6', hill: '#4F9147', far: '#6F98BE', sun: false, rain: false, clouds: 3, dusk: false },
  'ясно': { top: '#F0506C', low: '#FCD76D', hill: '#2F6B3A', far: '#A61026', sun: true, rain: false, clouds: 0, dusk: true },
}
/** Деревня Нино в свой день недели: холмы, дома с красными крышами, виноградник, погода. */
function VillageScene({ weather }: { weather: string }) {
  const w = WEATHER[weather] ?? WEATHER['солнце'], id = `xb-sky-${weather}`
  const house = (x: number, s: number, key: number) => (
    <g key={key} transform={`translate(${x} ${106 - 30 * s}) scale(${s})`}>
      <rect x="0" y="12" width="36" height="24" fill="#FBF6EC" stroke="#15100A" strokeWidth="1.6" />
      <path d="M-4 13 L18 -4 L40 13 Z" fill="#E01A3C" stroke="#15100A" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="6" y="19" width="8" height="8" fill={w.dusk ? '#F5B820' : '#C9DBF0'} stroke="#15100A" strokeWidth="1.2" />
      <rect x="22" y="21" width="8" height="15" fill="#8A5A2B" stroke="#15100A" strokeWidth="1.2" />
    </g>
  )
  const tree = (x: number, y: number, r: number, key: number) => (
    <g key={key}><rect x={x - 1.5} y={y} width="3" height={r} fill="#6B4A2B" /><circle cx={x} cy={y} r={r} fill="#3F7F3A" stroke="#15100A" strokeWidth="1.3" /></g>
  )
  return (
    <svg className="xa-scene" viewBox="0 0 360 132" preserveAspectRatio="xMidYMax slice" role="img" aria-label={`Деревня, ${weather}`} data-testid="exam-scene" data-weather={weather}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={w.top} /><stop offset="1" stopColor={w.low} /></linearGradient></defs>
      <rect width="360" height="132" fill={`url(#${id})`} />
      {w.sun && <circle cx={w.dusk ? 290 : 70} cy={w.dusk ? 74 : 30} r="16" fill={w.dusk ? '#F5B820' : '#FCD76D'} stroke="#15100A" strokeWidth="1.5" />}
      {Array.from({ length: w.clouds }, (_, i) => (
        <g key={i} transform={`translate(${40 + i * 110} ${18 + (i % 2) * 14})`} fill="#FBF6EC" stroke="#15100A" strokeWidth="1.4">
          <path d="M0 18 Q0 6 12 8 Q18 -2 30 4 Q44 0 46 14 Q56 16 52 24 H4 Q-4 24 0 18 Z" />
        </g>
      ))}
      <path d="M0 86 Q70 50 150 70 T300 58 T360 66 V132 H0 Z" fill={w.far} opacity=".55" />
      <path d="M0 104 Q80 74 170 92 T360 88 V132 H0 Z" fill={w.hill} />
      {/* виноградник рядами */}
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${210 + i * 18} 126 L${226 + i * 14} 98`} stroke="#2F5E2B" strokeWidth="3" strokeLinecap="round" />)}
      {house(26, 1, 0)}{house(96, 0.8, 1)}{house(150, 0.95, 2)}
      {tree(78, 88, 9, 0)}{tree(200, 84, 11, 1)}{tree(338, 86, 9, 2)}
      {w.rain && Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${(i * 37) % 360} ${30 + (i * 23) % 70} l-4 9`} stroke="#1B5FB0" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />)}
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
const Tick = ({ on = true }: { on?: boolean }) => (
  <svg style={{ flex: 'none', marginTop: 3 }} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.2" fill={on ? '#F5B820' : '#FBF6EC'} stroke="#15100A" strokeWidth="1.3" />{on && <path d="M4.6 8.2l2.3 2.3 4.4-5" fill="none" stroke="#15100A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />}</svg>
)

/** Картинка-время (С3): одна и та же сцена (дом и солнце) — сепией «подолгу тогда», вспышкой «один раз», цветом «сейчас», в облачке «если бы». */
function WhenPic({ when }: { when: string }) {
  const sepia = when === 'then', flash = when === 'once', dream = when === 'if'
  const sky = sepia ? '#E9D6B0' : dream ? '#FBF6EC' : '#BFE3FF', ground = sepia ? '#B89868' : '#7DBE6A', roof = sepia ? '#9A6B45' : '#E01A3C'
  const scene = (
    <g>
      <rect x="0" y="0" width="80" height="60" fill={sky} />
      <circle cx="64" cy="14" r="7" fill={sepia ? '#D8B26A' : '#F5B820'} stroke="#15100A" strokeWidth="1.2" />
      <rect x="0" y="44" width="80" height="16" fill={ground} />
      <rect x="20" y="30" width="24" height="16" fill={sepia ? '#F2E4C6' : '#FBF6EC'} stroke="#15100A" strokeWidth="1.3" />
      <path d="M16 31 L32 18 L48 31 Z" fill={roof} stroke="#15100A" strokeWidth="1.3" strokeLinejoin="round" />
    </g>
  )
  return (
    <svg viewBox="0 0 80 60" className="xb-pic" aria-hidden="true">
      {dream ? (
        <>
          <rect width="80" height="60" fill="#EAF2FB" />
          <clipPath id="xb-cloud"><path d="M14 44 Q4 44 6 34 Q2 22 16 20 Q20 8 36 10 Q48 2 58 12 Q74 12 72 26 Q80 36 68 42 Q64 50 50 46 Q40 54 28 46 Q20 50 14 44 Z" /></clipPath>
          <g clipPath="url(#xb-cloud)">{scene}</g>
          <path d="M14 44 Q4 44 6 34 Q2 22 16 20 Q20 8 36 10 Q48 2 58 12 Q74 12 72 26 Q80 36 68 42 Q64 50 50 46 Q40 54 28 46 Q20 50 14 44 Z" fill="none" stroke="#15100A" strokeWidth="1.6" />
          <circle cx="12" cy="52" r="3" fill="#FBF6EC" stroke="#15100A" strokeWidth="1.2" /><circle cx="5" cy="57" r="2" fill="#FBF6EC" stroke="#15100A" strokeWidth="1.2" />
        </>
      ) : scene}
      {sepia && <><rect x="1.5" y="1.5" width="77" height="57" fill="none" stroke="#7A5A33" strokeWidth="3" /><path d="M2 2h10L2 12zM78 2h-10l10 10zM2 58h10L2 48zM78 58h-10l10-10z" fill="#7A5A33" /></>}
      {flash && <path d="M60 6 l4 9 9-4-5 9 9 4-10 2 3 10-8-6-6 8-1-10-10 1 7-7-6-8 10 3z" fill="#FCD76D" stroke="#15100A" strokeWidth="1.3" strokeLinejoin="round" />}
      {when === 'now' && <rect x="1" y="1" width="78" height="58" fill="none" stroke="#1B5FB0" strokeWidth="2" />}
    </svg>
  )
}

/** Мама и «мне» — своими рисунками: у остальных героев лица из историй (whoIcon). */
const MOM = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#FCE3C2"/><path d="M14 44q-3-30 18-30 21 0 18 30-4-3-4-14-14 2-24-6-3 9-4 20z" fill="#8A4B22"/><circle cx="32" cy="13" r="7" fill="#8A4B22"/><ellipse cx="32" cy="37" rx="13" ry="14" fill="#F6CBA8" stroke="#2A1F18" stroke-width="2.2"/><circle cx="26" cy="35" r="2.4" fill="#2A1F18"/><circle cx="38" cy="35" r="2.4" fill="#2A1F18"/><path d="M27 43q5 4 10 0" fill="none" stroke="#2A1F18" stroke-width="2.2" stroke-linecap="round"/><path d="M22 58q10-6 20 0" fill="none" stroke="#1B5FB0" stroke-width="5" stroke-linecap="round"/></svg>`
const ME = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#F9EAC1"/><circle cx="32" cy="24" r="10" fill="#FBF6EC" stroke="#2A1F18" stroke-width="2.2"/><path d="M14 56q2-18 18-18t18 18" fill="#FBF6EC" stroke="#2A1F18" stroke-width="2.2"/><path d="M52 10 L38 36" stroke="#E01A3C" stroke-width="4" stroke-linecap="round"/><path d="M36 28 L37 38 L45 33" fill="none" stroke="#E01A3C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
function WhomPic({ whom }: { whom: string }) {
  const svg = whom === 'mom' ? MOM : whom === 'me' ? ME : whoIcon(whom)
  return <span className="xb-face" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
}
const PicOf = ({ pic }: { pic: Pic }) => ('when' in pic ? <WhenPic when={pic.when} /> : <WhomPic whom={pic.whom} />)

// ───────────────────────── Звук ─────────────────────────

interface ViewProps<T> { task: T; answer: Answer; setAnswer: (a: Answer) => void; checked: boolean }
type Of<K extends B1Task['type']> = Extract<B1Task, { type: K }>

/** Короткая запись задания (фраза, вопрос Нино): звучит сама, в «Слушаю» — ещё раз по кнопке. */
function useSound(task: B1Task | undefined, limited: boolean, checked: boolean) {
  const url = task && !task.rec ? task.audio ?? null : null
  const [plays, setPlays] = useState(0)
  const [on, setOn] = useState(false)
  const token = useRef(0)
  const play = async (u: string | null = url) => {
    if (!u) return
    const my = ++token.current
    stopClips(); stopPlay()
    if (u === url) setPlays((n) => n + 1)
    setOn(true)
    await playClipToEnd(u, 9000)
    if (token.current === my) setOn(false)
  }
  useEffect(() => {
    setPlays(0); setOn(false); token.current++
    if (!url) return
    const t = setTimeout(() => void play(), 380)
    return () => { clearTimeout(t); token.current++; stopClips() }
  }, [url, task?.id])
  const left = limited && !checked ? Math.max(0, LISTEN_PLAYS - plays) : Infinity
  return { url, plays, on, play, left, has: !!url }
}
type Sound = ReturnType<typeof useSound>

function Muted({ onOn }: { onOn: () => void }) {
  const [muted, setMutedState] = useState(isMuted())
  useEffect(() => onMuteChange(setMutedState), [])
  if (!muted) return null
  return <button type="button" className="xa-veil" style={{ color: '#E01A3C' }} onClick={() => { setMuted(false); onOn() }}>Звук выключен — включить</button>
}

function ListenBig({ sound }: { sound: Sound }) {
  const out = sound.left <= 0
  return (
    <div className="xa-listen">
      <button type="button" className={`xa-ear ${sound.on ? 'playing' : ''}`} data-testid="exam-listen" disabled={out || sound.on}
        onClick={() => { void unlockAudio(); void sound.play() }} aria-label="Послушать ещё раз"><EarIcon size={28} /></button>
      <span className="xa-hint" data-testid="exam-plays">
        {sound.on ? 'слушай' : out ? 'больше послушать нельзя' : Number.isFinite(sound.left) ? `можно послушать ещё ${times(sound.left)}` : 'нажми, чтобы послушать ещё раз'}
      </span>
      <Muted onOn={() => void sound.play()} />
    </div>
  )
}

interface Timing { dur: number; lines: [number, number][]; bed?: boolean }
const timings = new Map<string, Promise<Timing | null>>()
function timingOf(rec: Rec): Promise<Timing | null> {
  const key = `${rec.dir}/${rec.story}`
  if (!timings.has(key)) timings.set(key, fetch(`/audio/${rec.dir}/story-${rec.story}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null))
  return timings.get(key)!
}
const recUrl = (rec: Rec, t: Timing | null) => `/audio/${rec.dir}/story-${rec.story}${t?.bed ? '-bed' : ''}.m4a`

/** Сколько раз включали запись (общая на все вопросы о ней): живёт, пока открыт экран. */
const recPlays = new Map<string, number>()

/** Голосовое Нино (С1): пузырь как в Telegram, волна, «ещё N». Текста нет. Звучит само на первом вопросе о нём. */
function VoiceRec({ rec, checked }: { rec: Rec; checked: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const apiRef = useRef<VoiceApi | null>(null)
  useLayoutEffect(() => {
    let dead = false
    const box = host.current!
    box.replaceChildren()
    void timingOf(rec).then((t) => {
      if (dead) return
      const used = recPlays.get(rec.group) ?? 0
      const who = rec.voices[0] ?? 'nino'
      const v = voiceMsg(box, {
        url: recUrl(rec, t), dur: t?.dur ?? 30000, who: VOICE_NAME[who as keyof typeof VOICE_NAME] ?? 'Нино', ava: whoIcon(who),
        plays: Math.max(1, LISTEN_PLAYS - used), typing: rec.first && used === 0 ? 700 : 0,
        later: (fn, ms) => { setTimeout(() => { if (!dead) fn() }, ms) },
        onEnd: () => { recPlays.set(rec.group, (recPlays.get(rec.group) ?? 0) + 1) },
        tick: () => haptic('tap'),
      })
      apiRef.current = v
      if (used >= LISTEN_PLAYS) v.el.classList.add('spent')
      if (rec.first && used === 0) setTimeout(() => { if (!dead) void v.play() }, 900)
    })
    return () => { dead = true; stopPlay() }
  }, [rec.group, rec.first])
  useEffect(() => { if (checked) stopPlay() }, [checked])
  return <div className="md xb-voice" ref={host} data-testid="exam-voice" />
}

/** Разговор за столом (С2): кружки говорящих, кто говорит — тот подсвечен. Текста нет. */
function TalkRec({ rec, checked }: { rec: Rec; checked: boolean }) {
  const [timing, setTiming] = useState<Timing | null>(null)
  const [ms, setMs] = useState(-1)
  const [used, setUsed] = useState(recPlays.get(rec.group) ?? 0)
  const story = useRef(0)
  useEffect(() => {
    let dead = false
    setUsed(recPlays.get(rec.group) ?? 0); setMs(-1)
    void timingOf(rec).then((t) => {
      if (dead) return
      setTiming(t)
      if (rec.first && (recPlays.get(rec.group) ?? 0) === 0) setTimeout(() => { if (!dead) start(t) }, 500)
    })
    return () => { dead = true; story.current++; stopPlay() }
  }, [rec.group, rec.first])
  useEffect(() => { if (checked) stopPlay() }, [checked])
  function start(t: Timing | null = timing) {
    if ((recPlays.get(rec.group) ?? 0) >= LISTEN_PLAYS) return
    const n = (recPlays.get(rec.group) ?? 0) + 1
    recPlays.set(rec.group, n); setUsed(n)
    const my = ++story.current
    setMs(0)
    void playRec(recUrl(rec, t), { dur: t?.dur ?? 30000, onTick: (x) => { if (story.current === my) setMs(x) } }).then(() => { if (story.current === my) setMs(-1) })
  }
  const lineAt = timing && ms >= 0 ? timing.lines.findIndex(([a, b]) => ms >= a - 120 && ms <= b + 250) : -1
  // кто сейчас говорит: голос реплики по порядку из истории
  const speaking = lineAt >= 0 ? rec.voicesByLine?.[lineAt] ?? null : null
  const left = Math.max(0, LISTEN_PLAYS - used)
  return (
    <div className="xb-talk" data-testid="exam-talk">
      <div className="xb-talk-row">
        {rec.voices.map((w) => (
          <div key={w} className={`xb-talker ${speaking === w ? 'on' : ''}`}>
            <span className="xb-face" dangerouslySetInnerHTML={{ __html: whoIcon(w) }} />
            <small>{VOICE_NAME[w as keyof typeof VOICE_NAME] ?? w}</small>
          </div>
        ))}
      </div>
      <div className="xb-talk-bar"><i style={{ width: `${timing && ms >= 0 ? Math.min(100, (ms / timing.dur) * 100) : 0}%` }} /></div>
      <button type="button" className={`xa-ear sm ${ms >= 0 ? 'playing' : ''}`} data-testid="exam-listen" disabled={ms >= 0 || left <= 0} onClick={() => { void unlockAudio(); start() }} aria-label="Послушать разговор"><EarIcon /></button>
      <span className="xa-hint" data-testid="exam-plays">{ms >= 0 ? 'слушай' : left > 0 ? `можно послушать ещё ${times(left)}` : 'больше послушать нельзя'}</span>
    </div>
  )
}

// ───────────────────────── Задания ─────────────────────────

function ChoiceView({ task, answer, setAnswer, checked, sound }: ViewProps<Of<'choice'>> & { sound: Sound }) {
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [task.id])
  const veiled = !!task.veil && !open && !checked
  const pics = task.pics
  return (
    <>
      {task.rec && (task.rec.who === 'voice' ? <VoiceRec rec={task.rec} checked={checked} /> : <TalkRec rec={task.rec} checked={checked} />)}
      {task.text && (
        <div className="xa-card xb-letter-card" data-testid="exam-text">
          {task.title && <div className="xa-text-title">{task.title}</div>}
          <div className="xb-letter-text" lang="ka">{task.text.map((p, i) => <p key={i}>{p}</p>)}</div>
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
          <button type="button" className={`xa-ear sm ${sound.on ? 'playing' : ''}`} data-testid="exam-listen" onClick={() => { void unlockAudio(); void sound.play() }} aria-label="Послушать ещё раз"><EarIcon /></button>
        </div>
      ) : task.stem ? (
        <div className={`xa-card xa-stem ${task.title ? 'xb-note' : ''}`} data-testid="exam-stem" lang={task.stem.geo ? 'ka' : undefined}>
          {task.title && <div className="xb-pin" aria-hidden="true" />}{task.stem.text}
        </div>
      ) : sound.has && <ListenBig sound={sound} />}
      {task.text && <div className="xa-claim" data-testid="exam-claim">{task.prompt}</div>}
      {pics ? (
        <div className={`xb-pics n${task.options.length}`}>
          {task.options.map((o, i) => (
            <button key={i} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i}
              onClick={() => { haptic('tap'); setAnswer(i) }} className={`xb-picopt ${answer === i ? 'picked' : ''}`}>
              <PicOf pic={pics[i]} /><span>{o.text}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className={`xa-opts ${task.row ? 'row' : ''}`}>
          {task.options.map((o, i) => (
            <button key={i} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i} lang={o.geo ? 'ka' : undefined}
              onClick={() => { haptic('tap'); setAnswer(i); if (task.optAudio?.[i]) void sound.play(task.optAudio[i]) }} className={`xa-opt ${answer === i ? 'picked' : ''}`}>{o.text}</button>
          ))}
        </div>
      )}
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
      {sound.has && <ListenBig sound={sound} />}
      <div className="xa-field" data-testid="exam-type-value" lang="ka"><span className={`xa-slot ${checked ? '' : 'xa-caret'}`}>{value}</span></div>
      <div className="xa-grow" />
      <div className="xa-kbd"><GeorgianKeyboard value={value} onChange={setAnswer} disabled={checked} /></div>
    </>
  )
}

/** Кадр истории модуля для пересказа: фон, кукла Бомборы, передний план. «Подолгу» — волнистая рамка, разовое — вспышка. */
function ComicView({ task }: { task: Of<'build'> }) {
  const c = task.comic!
  const f = useMemo(() => comicFrame(c), [c.src, c.story, c.at])
  const pup = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!f?.css || document.querySelector(`style[data-exam-story="${c.src}"]`)) return
    const s = document.createElement('style'); s.dataset.examStory = c.src; s.textContent = f.css; document.head.append(s)
  }, [f?.css])
  useLayoutEffect(() => {
    const svg = pup.current?.querySelector('svg')
    if (svg && f?.frame.pup) { try { bomboraRig(svg).pose(f.frame.pup.pose) } catch { /* без позы */ } }
  }, [task.id])
  if (!f) return null
  const fr = f.frame
  return (
    <div className="xb-comic" data-testid="exam-comic" data-frame={c.at}>
      <div className={`md xb-frame ${c.long ? 'long' : 'once'}`} role="img" aria-label={`картинка ${c.n + 1} из ${c.of}`}>
        <div className="ss">
          <div className="ss-layer" dangerouslySetInnerHTML={{ __html: fr.art }} />
          {fr.pup && <div ref={pup} className="ss-pup" style={{ left: `${fr.pup.left}%`, bottom: `${fr.pup.bottom}%`, height: `${fr.pup.h}%` }} dangerouslySetInnerHTML={{ __html: puppet(fr.pup.mood, fr.pup.extra) }} />}
          {fr.fg && <div className="ss-layer" dangerouslySetInnerHTML={{ __html: fr.fg }} />}
        </div>
        {c.long
          ? <svg className="xb-wave" viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true"><path d="M4 4 q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 V86 q-6 3 -12 0 t-12 0 t-12 0 t-12 0 t-12 0 t-12 0 t-12 0 t-12 0 t-12 0 t-12 0 t-12 0 t-12 0 t-12 0 Z" fill="none" stroke="#1B5FB0" strokeWidth="3" vectorEffect="non-scaling-stroke" /></svg>
          : <svg className="xb-flash" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1 l4 11 11-4-6 10 10 6-12 2 3 12-10-7-8 9-1-12-11 0 9-8-7-9 11 3z" fill="#FCD76D" stroke="#15100A" strokeWidth="1.5" strokeLinejoin="round" /></svg>}
      </div>
      <div className="xb-strip" aria-hidden="true">{Array.from({ length: c.of }, (_, i) => <i key={i} className={i < c.n ? 'done' : i === c.n ? 'now' : ''} />)}</div>
    </div>
  )
}

function BuildView({ task, answer, setAnswer, checked, sound }: ViewProps<Of<'build'>> & { sound: Sound }) {
  const typing = typeof answer === 'string'
  const words = Array.isArray(answer) ? (answer as string[]) : []
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [task.id])
  return (
    <>
      {task.comic && <ComicView task={task} />}
      {task.ask && (
        <div className="xa-say" data-testid="exam-ask">
          <div className="xa-ava" aria-hidden="true">Н</div>
          <div className="xa-bubble">
            <div className="who">Нино</div>
            {task.hidden && !open && !checked
              ? <button type="button" className="xa-veil" data-testid="exam-reveal" onClick={() => setOpen(true)}>показать текстом</button>
              : <div className="ka" lang="ka">{task.ask.geo}</div>}
          </div>
          <button type="button" className={`xa-ear sm ${sound.on ? 'playing' : ''}`} data-testid="exam-listen" onClick={() => { void unlockAudio(); void sound.play() }} aria-label="Послушать вопрос ещё раз"><EarIcon /></button>
        </div>
      )}
      {!task.ask && !task.comic && <div className="xa-card xa-ru" data-testid="exam-build-ru">{task.ru}</div>}
      {typing ? (
        <>
          <div className="xa-field" data-testid="exam-type-value" lang="ka"><span className={`xa-slot ${checked ? '' : 'xa-caret'}`}>{answer as string}</span></div>
          {!checked && <button type="button" className="xb-switch" data-testid="exam-tiles-mode" onClick={() => setAnswer([])}>Собрать из плиток</button>}
          <div className="xa-grow" />
          <div className="xa-kbd"><GeorgianKeyboard value={answer as string} onChange={setAnswer} disabled={checked} /></div>
        </>
      ) : (
        <>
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
          {!checked && <button type="button" className="xb-switch" data-testid="exam-type-mode" onClick={() => setAnswer('')}>Наберу сам</button>}
        </>
      )}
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

/** Абзацы по порядку (Ч2): нажимаешь по очереди — абзац получает номер; нажал ещё раз — номер снят. */
function OrderView({ task, answer, setAnswer, checked }: ViewProps<Of<'order'>>) {
  const order = Array.isArray(answer) ? (answer as number[]) : []
  const tap = (i: number) => {
    haptic('tap')
    setAnswer(order.includes(i) ? order.filter((x) => x !== i) : [...order, i])
  }
  return (
    <>
      <div className="xa-text-title" style={{ marginBottom: -4 }}>{task.title}</div>
      <div className="xb-paras" data-testid="exam-paras">
        {task.paras.map((p, i) => {
          const at = order.indexOf(i)
          return (
            <button key={i} type="button" disabled={checked} data-testid={`exam-para-${i}`} data-at={at} className={`xb-para ${at >= 0 ? 'on' : ''}`} onClick={() => tap(i)}>
              <b className="xb-num">{at >= 0 ? at + 1 : ''}</b><span lang="ka">{p.join(' ')}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}

/** Письмо другу (П4): предложение за предложением на грузинской клавиатуре. Проверяют правила, не ИИ. */
function LetterView({ task, answer, setAnswer, checked }: ViewProps<Of<'letter'>>) {
  const list = Array.isArray(answer) ? (answer as string[]) : ['']
  const done = list.slice(0, -1), cur = list[list.length - 1] ?? ''
  const max = 5
  const sheet = useRef<HTMLDivElement>(null)
  useEffect(() => { sheet.current?.scrollTo({ top: 1e5 }) }, [done.length])
  const add = () => { if (cur.trim() && done.length < max) { haptic('tap'); setAnswer([...done, cur.trim(), '']) } }
  return (
    <>
      <div className="xb-checks" aria-label="Что должно быть в письме">{LETTER_CHECKS.map((c) => <span key={c.label}>{c.label}</span>)}</div>
      <div className="xb-sheet" ref={sheet} data-testid="exam-letter-sheet">
        {done.length === 0 && <div className="xa-hint">Напиши 4–5 предложений. Каждое — отдельной строкой: набрал — нажми стрелку.</div>}
        {done.map((s, i) => (
          <div key={i} className="xb-sent" lang="ka">
            <span>{s}</span>
            {!checked && <button type="button" aria-label="Убрать предложение" onClick={() => setAnswer([...done.filter((_, j) => j !== i), cur])}>×</button>}
          </div>
        ))}
      </div>
      <div className="xb-line">
        <div className="xa-field" data-testid="exam-letter-field" lang="ka"><span className={`xa-slot ${checked ? '' : 'xa-caret'}`}>{cur}</span></div>
        <button type="button" className="xb-send" data-testid="exam-letter-add" disabled={checked || !cur.trim() || done.length >= max} onClick={add} aria-label="Добавить предложение">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 12l15-7-6 15-2-6z" fill="currentColor" /></svg>
        </button>
      </div>
      <div className="xb-count" data-testid="exam-letter-count">{done.length} из 4–5 предложений</div>
      <div className="xa-grow" />
      <div className="xa-kbd"><GeorgianKeyboard value={cur} onChange={(v) => setAnswer([...done, v])} disabled={checked || done.length >= max} /></div>
    </>
  )
}
const letterOf = (a: Answer): string[] => (Array.isArray(a) ? (a as string[]).map((s) => s.trim()).filter(Boolean) : [])

/** Письмо с подсветкой: найденная форма — зелёная, узнанная ошибка — оранжевая с подсказкой, незнакомое — серое. */
function LetterShown({ result, compact = false }: { result: LetterResult; compact?: boolean }) {
  return (
    <div className={`xb-letter-shown ${compact ? 'compact' : ''}`} data-testid="exam-letter-result">
      {result.sentences.map((s, i) => (
        <p key={i} lang="ka">{s.map((w, j) => <span key={j} className={`w ${w.state}`} title={w.hint}>{w.w}</span>)}</p>
      ))}
      {!compact && result.sentences.some((s) => s.some((w) => w.state === 'bad')) && (
        <ul className="xb-hints">{result.sentences.flat().filter((w) => w.state === 'bad').map((w, i) => <li key={i}><b lang="ka">{w.w}</b> — {w.hint}</li>)}</ul>
      )}
      <div className="xb-legend"><span className="ok">нашлось</span><span className="bad">похоже на ошибку</span><span className="unknown">не проверял</span></div>
    </div>
  )
}

const isReady = (task: B1Task, a: Answer): boolean => {
  if (a === null) return false
  if (task.type === 'choice') return typeof a === 'number'
  if (task.type === 'fix') return typeof a === 'object' && !Array.isArray(a) && a.text.trim().length > 0
  if (task.type === 'order') return Array.isArray(a) && a.length === task.paras.length
  if (task.type === 'letter') return letterOf(a).length > 0
  if (task.type === 'build' && typeof a === 'string') return a.trim().length > 0
  return (typeof a === 'string' || Array.isArray(a)) && a.length > 0
}

// ───────────────────────── Счёт ─────────────────────────

function Skills({ by, session, tags }: { by: ExamByPartsDto; session?: Session | null; tags?: Record<string, string> }) {
  return (
    <div className="xa-skills" data-testid="exam-skills">
      {B1_PARTS.map((p) => {
        const s = by.parts.find((x) => x.id === p.id)
        const run = session?.parts.find((x) => x.def.id === p.id)
        const none = !s || s.best === null
        const short = none ? 0 : by.minPerPart - s!.best!
        const tag = tags?.[p.id] ?? (none ? (run && !run.done ? (run.marks.length ? 'идёт' : 'впереди') : 'ещё не сдавал') : s!.passed ? 'часть сдана' : `не хватило ${short}`)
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

/** «Что я умею на B1»: девять строк, по модулю. lit — какие строки горят (решено ≥ 70%); без счёта — горят все. */
function CanDo({ lit }: { lit?: Set<string> }) {
  return (
    <div className="xa-card xa-cando" data-testid="exam-can-do">
      <div className="xa-text-title">что я умею на B1</div>
      <ul>
        {CAN_DO_B1.map((c) => {
          const on = !lit || lit.has(c.mod)
          return <li key={c.mod} data-on={on ? '1' : '0'} style={on ? undefined : { color: '#7A6B52' }}><Tick on={on} /><span>{c.text}</span></li>
        })}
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

function savedLetter(): LetterResult | null {
  try { const s = JSON.parse(localStorage.getItem(LETTER_KEY) ?? 'null'); return Array.isArray(s) && s.length ? checkLetter(s) : null } catch { return null }
}

// ───────────────────────── Экран ─────────────────────────

export default function ExamB1Screen({ setProgress, navigate, onReview, hasModule }: Props) {
  const [state, setState] = useState<ExamStateDto | null>(null)
  const [dev, setDev] = useState(false)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [phase, setPhase] = useState<Phase>('intro')
  const [session, setSession] = useState<Session | null>(null)
  const [partAt, setPartAt] = useState(0)
  const [answer, setAnswer] = useState<Answer>(null)
  const [checked, setChecked] = useState<boolean | null>(null)
  /** Сколько заданий закрыл последний ответ (письмо — четыре). */
  const [lastLen, setLastLen] = useState(1)
  const [letter, setLetter] = useState<LetterResult | null>(null)
  const [timeUp, setTimeUp] = useState(false)
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [confirmExit, setConfirmExit] = useState(false)
  const [outcome, setOutcome] = useState<{ passed: boolean; xpEarned: number } | null>(null)

  const by = state?.byParts ?? null
  const run = session?.parts[partAt]
  const index = run ? (checked === null ? run.marks.length : run.marks.length - lastLen) : 0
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
  useEffect(() => () => { stopClips(); stopPlay() }, [])

  useOverlay(() => setConfirmExit(true), OVERLAY.screen, inAttempt && !confirmExit)
  useOverlay(() => setConfirmExit(false), OVERLAY.help, confirmExit)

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
    ;(window as any).__exam = { phase, part: run?.def.id ?? null, task: task ?? null, index, total: run?.tasks.length ?? 0, mistakes, checked, group: run && task ? groupLen(run.tasks, index) : 1 }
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
    recPlays.clear()
    setSession(s); setPartAt(at); setAnswer(null); setChecked(null); setTimeUp(false); setOutcome(null); setLetter(null)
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

  async function closePart(s: Session) {
    setBusy(true)
    try {
      const r = await api.save(s.attemptId, marksOf(s))
      setState(r.state)
      setProgress(progressFromDto(r.progress))
      if (r.finished) {
        if (r.passed) leaveParty('B1')
        setOutcome({ passed: r.passed, xpEarned: r.xpEarned })
        setPhase('final')
      } else setPhase('between')
    } catch { setPhase('unsaved') } finally { setBusy(false) }
  }

  function check(late = false) {
    if (!task || !run || !session || checked !== null) return
    if (!late && !isReady(task, answer)) return
    let got: boolean[]
    if (task.type === 'letter') {
      const sentences = letterOf(answer)
      const res = checkLetter(sentences)
      setLetter(res)
      try { localStorage.setItem(LETTER_KEY, JSON.stringify(sentences)) } catch { /* без сохранения */ }
      const len = groupLen(run.tasks, index)
      got = Array.from({ length: len }, (_, k) => res.marks[(run.tasks[index + k] as Of<'letter'>).n] ?? false)
    } else got = [isReady(task, answer) && isRight(task, answer)]
    const right = got.every(Boolean)
    haptic(right ? 'good' : 'bad')
    stopClips(); stopPlay()
    // часть может закончиться и посреди письма (пятая ошибка): лишние отметки не пишутся
    const marks = [...run.marks]
    for (const g of got) { if (partOver(marks, by?.partTasks, by?.minPerPart)) break; marks.push(g) }
    const next: Session = { ...session, parts: session.parts.map((p, i) => (i === partAt ? { ...p, marks, done: partOver(marks, by?.partTasks, by?.minPerPart) } : p)) }
    setLastLen(marks.length - run.marks.length)
    setSession(next); setChecked(right); setTimeUp(late)
    if (!next.parts[partAt].done) void api.save(next.attemptId, marksOf(next)).catch(() => {})
  }
  checkRef.current = check

  function next() {
    if (checked === null || !run || !session) return
    stopClips(); stopPlay()
    if (run.done) { void closePart(session); return }
    setAnswer(null); setChecked(null); setTimeUp(false); setLetter(null); setLastLen(1)
  }

  function nextPart() {
    if (!session) return
    const at = session.parts.findIndex((p) => !p.done)
    if (at < 0) return
    setPartAt(at); setAnswer(null); setChecked(null); setLastLen(1); setLetter(null); setPhase('part')
  }

  function leave() {
    setConfirmExit(false)
    if (session) void api.save(session.attemptId, marksOf(session)).catch(() => {})
    stopClips(); stopPlay()
    toCourse()
  }

  async function devAct(action: ExamDevAction) {
    try {
      const r = await api.dev(action)
      setState(r.state)
      setProgress(progressFromDto(r.progress))
      setSession(null); setOutcome(null); setPhase('intro')
      if (r.state.passedAtUtc) leaveParty('B1'); else clearParty()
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
    const tasksAll = session?.parts.flatMap((p) => p.tasks) ?? []
    const marksAll = session?.parts.flatMap((p) => p.tasks.map((_, i) => p.marks[i])) ?? []
    const own = savedLetter()
    if (outcome.passed) {
      const scored = by.parts.filter((p) => p.best !== null)
      const top = Math.max(...scored.map((p) => p.best!)), low = Math.min(...scored.map((p) => p.best!))
      const tags: Record<string, string> = {}
      for (const p of scored) tags[p.id] = p.best === top ? 'сильная сторона' : p.best === low ? 'стоит подтянуть' : 'уверенно'
      const byMod = scoreByModule(tasksAll, marksAll)
      // строка горит, если задания её модуля решены хотя бы на 70%; модуль без заданий в этой попытке (сдан раньше) — горит
      const lit = new Set(CAN_DO_B1.map((c) => c.mod).filter((m) => { const s = byMod.get(m); return !s || s[0] / s[1] >= 0.7 }))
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
            <h1 data-testid="exam-passed-title">У тебя B1</h1>
            <p data-testid="exam-passed-date">Рубеж B1 сдан {state.passedAtUtc ? dateRu(state.passedAtUtc) : 'сегодня'}</p>
          </Hero>
          <div className="xa-page">
            <div className="xa-two">
              <div style={{ background: '#F5B820' }}><b data-testid="exam-score">{by.total} из {state.tasks}</b><span>верных ответов</span></div>
              {outcome.xpEarned > 0 && <div><b style={{ color: '#1B5FB0' }} data-testid="exam-xp">+{outcome.xpEarned}</b><span>опыта</span></div>}
            </div>
            <Skills by={by} tags={tags} />
            {own && <div className="xa-card"><div className="xa-text-title">твоё письмо другу</div><LetterShown result={own} compact /></div>}
            <CanDo lit={lit} />
            <div className="xa-note" data-testid="exam-b2-soon">Дальше — B2. Его модули скоро появятся на карте курса.</div>
            <button type="button" className="xa-btn" data-testid="exam-to-course" onClick={toCourse}>К курсу</button>
          </div>
        </div>
      )
    }
    const done = by.parts.filter((p) => p.passed).map((p) => p.id)
    const todo = by.next
    const onlyTotal = by.parts.every((p) => p.passed)
    const review = modulesToReview(tasksAll, marksAll).filter(hasModule).slice(0, 4)
    return (
      <div className="xa xa-scroll" data-testid="exam-failed">
        <Hero>
          <Arch size={96} />
          <div className="xa-eyebrow">рубеж b1</div>
          <h1 style={{ fontSize: 26 }} data-testid="exam-failed-title">{done.length > 0 ? 'Часть рубежа сдана' : 'В этот раз не хватило'}</h1>
          <p data-testid="exam-failed-text">
            {onlyTotal
              ? `Все четыре части сданы, но в сумме ${by.total} из ${state.tasks}, а нужно ${by.minTotal}. Пересдай части послабее — засчитается лучший результат.`
              : done.length > 0
                ? `Сдано: ${titles(done)}. Осталось: ${titles(todo)}.`
                : `Ни одна часть пока не набрала ${by.minPerPart} из ${by.partTasks}. Рубеж B1 трудный — это нормально.`}
          </p>
        </Hero>
        <div className="xa-page">
          <Skills by={by} />
          {done.length > 0 && <div className="xa-note" data-testid="exam-kept-note">Сданные части хранятся {by.keepDays} дней: пересдавать нужно только несданное. Задания будут другие.</div>}
          {own && <div className="xa-card"><div className="xa-text-title">твоё письмо другу</div><LetterShown result={own} compact /></div>}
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

  // ───────── Перед частью ─────────
  if (phase === 'part' && run && session) {
    const n = B1_PARTS.findIndex((p) => p.id === run.def.id) + 1
    const resumed = run.marks.length > 0
    return (
      <div className="xa xa-fit" data-testid="exam-part-intro" data-part={run.def.id}>
        <div style={{ background: '#0E3F7D', paddingTop: 'var(--safe-t)' }}><div className="mn-kilim" /></div>
        <VillageScene weather={run.def.weather} />
        <div className="xa-mid">
          <div className="xa-eyebrow" style={{ color: '#E01A3C' }}>часть {n} из {B1_PARTS.length} · {run.def.day.toLowerCase()}</div>
          <div className="xa-title" data-testid="exam-part-title">{run.def.title}</div>
          <div className="xa-lead">{run.def.story}</div>
          <div className="xa-facts">
            <div><b>{resumed ? `Продолжаем с задания ${run.marks.length + 1} из ${run.tasks.length}` : `${run.tasks.length} заданий`}</b><span>чтобы сдать часть, нужно {by.minPerPart} верных</span></div>
            <div><b>Можно ошибиться {times(Math.max(0, allowed - mistakes))}</b><span>{run.def.id === 'listen' ? 'каждую запись можно включить два раза' : run.def.id === 'speak' ? 'собери из плиток или набери сам — минута на ответ' : run.def.id === 'write' ? 'набираешь сам, на грузинской клавиатуре' : 'без звука и без подсказок'}</span></div>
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
    const ring = Math.min(1, score / by.partTasks)
    return (
      <div className="xa xa-fit" data-testid="exam-part-end" data-part={justDone.def.id} data-passed={ok ? '1' : '0'}>
        <div style={{ background: '#0E3F7D', paddingTop: 'var(--safe-t)' }}><div className="mn-kilim" /></div>
        <div className="xa-mid">
          <div className="xb-ring-row">
            <svg viewBox="0 0 60 60" width="64" height="64" aria-hidden="true">
              <circle cx="30" cy="30" r="25" fill="none" stroke="rgba(21,16,10,.12)" strokeWidth="7" />
              <circle cx="30" cy="30" r="25" fill="none" stroke={ok ? '#F5B820' : '#E01A3C'} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${ring * 157} 157`} transform="rotate(-90 30 30)" />
            </svg>
            <div>
              <div className="xa-eyebrow" style={{ color: '#E01A3C' }}>«{justDone.def.title}» · {ok ? 'сдано' : 'не сдано'}</div>
              <div className="xa-title" data-testid="exam-part-score">{score} из {by.partTasks}</div>
            </div>
          </div>
          <div className="xa-lead" data-testid="exam-part-verdict">
            {ok ? 'Часть сдана. Результат сохранён — даже если прерваться сейчас.' : `Не хватило до ${by.minPerPart}. Остальные части можно сдать сейчас, а эту — пересдать отдельно.`}
          </div>
          <Skills by={by} session={session} />
        </div>
        <div className="xa-foot">
          <button type="button" className="xa-btn" data-testid="exam-part-next" onClick={nextPart}>Дальше: «{upcoming?.def.title}»</button>
          <button type="button" className="xa-link" data-testid="exam-exit" onClick={() => setConfirmExit(true)}>Продолжить позже</button>
        </div>
        {exitSheet}
      </div>
    )
  }

  // ───────── Идёт задание ─────────
  if (phase === 'task' && task && run) {
    const left = Math.max(0, allowed - mistakes)
    const view = { answer, setAnswer, checked: checked !== null, sound }
    const len = groupLen(run.tasks, index)
    return (
      <div className="xa xa-fit xb-run" data-testid="exam-run" data-part={task.part} data-kind={task.kind} data-type={task.type} data-index={index}>
        <div className="xa-head">
          <div className="mn-kilim" />
          <div className="xa-head-in">
            <div className="xa-head-row">
              <button type="button" className="xa-x" onClick={() => setConfirmExit(true)} aria-label="Выйти из экзамена" data-testid="exam-exit">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
              </button>
              <div style={{ minWidth: 0 }}>
                <div className="xa-eyebrow" data-testid="exam-part-label">{run.def.day} · {run.def.weather}</div>
                <div className="xa-part" data-testid="exam-part-title">{run.def.title}</div>
              </div>
              <div className="xa-count" data-testid="exam-counter">
                <b>{len > 1 ? `${index + 1}–${index + len}` : index + 1} из {run.tasks.length}</b>
                <span data-testid="exam-mistakes" data-left={left}>{mistakes > allowed ? 'часть не сдана' : left > 0 ? `можно ещё ${left} ${plural(left, 'ошибку', 'ошибки', 'ошибок')}` : 'больше без ошибок'}</span>
              </div>
            </div>
            <div className="xa-segs" aria-hidden="true">
              {run.tasks.map((_, i) => <i key={i} className={i < run.marks.length ? (run.marks[i] ? 'ok' : 'no') : i >= index && i < index + len ? 'now' : ''} />)}
            </div>
          </div>
        </div>

        <div className={`xa-body xb-body k-${task.kind}`} key={task.id} data-testid="exam-body">
          <div className="xa-kind" data-testid="exam-kind">{B1_KIND_TITLES[task.kind]}{len > 1 ? ` · ${len} задания` : ''}</div>
          {!(task.type === 'choice' && task.text) && <h2 className="xa-prompt" data-testid="exam-prompt">{task.prompt}</h2>}
          {timeLeft !== null && seconds !== null && (
            <div className="xa-timer-row" data-testid="exam-timer" data-left={Math.ceil(timeLeft / 1000)}>
              <div className={`xa-timer ${timeLeft < 10000 ? 'low' : ''}`}><i style={{ width: `${(timeLeft / (seconds * 1000)) * 100}%` }} /></div>
              <span>{Math.ceil(timeLeft / 1000)} с</span>
            </div>
          )}
          {task.type === 'choice' && <ChoiceView task={task} {...view} />}
          {task.type === 'type' && <TypeView task={task} {...view} />}
          {task.type === 'build' && <BuildView task={task} {...view} />}
          {task.type === 'fix' && <FixView task={task} {...view} />}
          {task.type === 'order' && <OrderView task={task} {...view} />}
          {task.type === 'letter' && <LetterView task={task} {...view} />}
        </div>

        <div className="xa-foot">
          <button type="button" className="xa-btn" disabled={!isReady(task, answer) || checked !== null} data-testid="exam-check" onClick={() => check()}>{task.type === 'letter' ? 'Письмо готово' : 'Проверить'}</button>
        </div>

        {checked !== null && (
          <div className={`xa-fb ${checked ? '' : 'bad'} ${letter ? 'xb-fb-letter' : ''}`} data-testid="exam-feedback" data-right={checked ? '1' : '0'} role="status">
            {letter ? (
              <>
                <h3 data-testid="exam-letter-score">Письмо: {letter.marks.filter(Boolean).length} из {letter.marks.length}</h3>
                <LetterShown result={letter} />
              </>
            ) : <h3>{checked ? 'Верно' : timeUp ? 'Время вышло' : 'Не так'}</h3>}
            {!checked && mistakes > allowed && <div className="end" data-testid="exam-part-lost">Ошибок больше четырёх: часть «{run.def.title}» не сдана. Экзамен идёт дальше.</div>}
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
        <h1>Рубеж B1</h1>
        <p>{passed ? <span data-testid="exam-passed-date">Сдан {dateRu(state.passedAtUtc!)}</span> : 'Неделя в гостях у Нино в деревне: в понедельник слушаешь, в среду читаешь, в пятницу пишешь, в воскресенье за ужином говоришь.'}</p>
      </Hero>
      <div className="xa-page">
        {passed ? (
          <>
            <CanDo />
            <div className="xa-note" data-testid="exam-b2-soon">Дальше — B2. Его модули скоро появятся на карте курса.</div>
            <button type="button" className="xa-btn" data-testid="exam-to-course" onClick={toCourse}>К курсу</button>
          </>
        ) : (
          <>
            {kept || open ? <Skills by={by} session={open ? sessionOf(open, false) : null} /> : (
              <div className="xa-facts" data-testid="exam-rules">
                <div><b>{state.tasks} заданий · около 35 минут · можно с перерывами</b><span>«Слушаю», «Читаю», «Пишу», «Говорю» — по 15 заданий</span></div>
                <div><b>В каждой части — {by.minPerPart} из {by.partTasks}</b><span>и {by.minTotal} из {state.tasks} всего: сильная часть слабую не вытянет</span></div>
                <div><b>{state.attemptsPerDay === 2 ? 'Две попытки' : `Попыток: ${state.attemptsPerDay}`} в сутки</b><span>сданная часть хранится {by.keepDays} дней — пересдаёшь только несданное</span></div>
                <div><b>Нужен звук, микрофон — нет</b><span>«Слушаю» — голосовые и разговоры; «Говорю» — собираешь ответ или набираешь</span></div>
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
