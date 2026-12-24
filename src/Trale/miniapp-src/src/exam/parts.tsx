import React, { useEffect, useRef, useState } from 'react'
import LoaderLetter from '../components/LoaderLetter'
import GeorgianKeyboard from '../components/GeorgianKeyboard'
import { haptic, isMuted, onMuteChange, playClipToEnd, setMuted, stopClips, unlockAudio } from '../alphabet/games/fx'
import { stopPlay } from '../lessonkit/player'
import { progressFromDto } from '../progress'
import type { ProgressState } from '../types'
import { OVERLAY, useOverlay } from '../verbs/ui/overlayStack'
import { clearParty, examApiFor, leaveParty, type ExamByPartsDto, type ExamCode, type ExamDevAction, type ExamOpenDto, type ExamStateDto } from './api'
import { LISTEN_PLAYS, partOver, type LetterResult } from './partsCore'
import type { Answer, FixTask } from './core'

// Общее для рубежей, которые сдают четырьмя частями по 15 заданий (B1 — ExamB1Screen.tsx, B2 — ExamB2Screen.tsx):
// ход попытки (usePartsExam), звук задания, счёт по частям, выход, «не отправилось». Задания и сюжет — у каждого свои.

const QUERY = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()
export const TEST = QUERY.get('playwright') === '1'
const TEST_SECONDS = TEST && QUERY.get('examseconds') ? Number(QUERY.get('examseconds')) : null

export const dateRu = (iso: string) => new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
export const timeRu = (iso: string) => new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
export function whenRu(iso: string): string {
  const at = new Date(iso), now = new Date()
  return `${at.toDateString() === now.toDateString() ? 'сегодня' : 'завтра'} в ${timeRu(iso)}`
}
export const plural = (n: number, one: string, few: string, many: string) =>
  n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many
export const times = (n: number) => `${n} ${plural(n, 'раз', 'раза', 'раз')}`
export const attemptsRu = (n: number) => (n === 1 ? 'одна попытка' : n === 2 ? 'две попытки' : `попыток: ${n}`)

export const BackIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M10 3 L4 8 L10 13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
)
export const EarIcon = ({ size = 24 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
)
export const Tick = ({ on = true }: { on?: boolean }) => (
  <svg style={{ flex: 'none', marginTop: 3 }} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.2" fill={on ? '#F5B820' : '#FBF6EC'} stroke="#15100A" strokeWidth="1.3" />{on && <path d="M4.6 8.2l2.3 2.3 4.4-5" fill="none" stroke="#15100A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />}</svg>
)

// ───────────────────────── Звук ─────────────────────────

/** Короткая запись задания (фраза, вопрос Нино): звучит сама, в «Слушаю» — ещё раз по кнопке. */
export function useSound(task: { id: string; audio?: string; rec?: unknown } | undefined, limited: boolean, checked: boolean) {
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
export type Sound = ReturnType<typeof useSound>

export function Muted({ onOn }: { onOn: () => void }) {
  const [muted, setMutedState] = useState(isMuted())
  useEffect(() => onMuteChange(setMutedState), [])
  if (!muted) return null
  return <button type="button" className="xa-veil" style={{ color: '#E01A3C' }} onClick={() => { setMuted(false); onOn() }}>Звук выключен — включить</button>
}

export function ListenBig({ sound }: { sound: Sound }) {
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

export interface Timing { dur: number; lines: [number, number][]; bed?: boolean }
const timings = new Map<string, Promise<Timing | null>>()
export function timingOf(rec: { dir: string; story: string }): Promise<Timing | null> {
  const key = `${rec.dir}/${rec.story}`
  if (!timings.has(key)) timings.set(key, fetch(`/audio/${rec.dir}/story-${rec.story}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null))
  return timings.get(key)!
}
export const recUrl = (rec: { dir: string; story: string }, t: Timing | null) => `/audio/${rec.dir}/story-${rec.story}${t?.bed ? '-bed' : ''}.m4a`
/** Сколько раз включали запись (общая на все вопросы о ней): живёт, пока открыт экран. */
export const recPlays = new Map<string, number>()

// ───────────────────────── Набор ─────────────────────────

/** Одно слово неверное: нажать на него и набрать верное. */
export function FixView({ task, answer, setAnswer, checked }: { task: Pick<FixTask, 'words' | 'ru'>; answer: Answer; setAnswer: (a: Answer) => void; checked: boolean }) {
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

/** Письмо с подсветкой: найденная форма — зелёная, узнанная ошибка — оранжевая с подсказкой, незнакомое — серое. */
export function LetterShown({ result, compact = false }: { result: LetterResult; compact?: boolean }) {
  return (
    <div className={`xb-letter-shown ${compact ? 'compact' : ''}`} data-testid="exam-letter-result">
      {result.sentences.map((s, i) => (
        <p key={i} lang="ka">{s.map((w, j) => <React.Fragment key={j}>{j > 0 && ' '}<span className={`w ${w.state}`} title={w.hint}>{w.w}</span></React.Fragment>)}</p>
      ))}
      {!compact && result.sentences.some((s) => s.some((w) => w.state === 'bad')) && (
        <ul className="xb-hints">{result.sentences.flat().filter((w) => w.state === 'bad').map((w, i) => <li key={i}><b lang="ka">{w.w}</b> — {w.hint}</li>)}</ul>
      )}
      <div className="xb-legend"><span className="ok">нашлось</span><span className="bad">похоже на ошибку</span><span className="unknown">не проверял</span></div>
    </div>
  )
}

// ───────────────────────── Счёт ─────────────────────────

export function Skills({ defs, by, session, tags }: { defs: readonly { id: string; title: string; about: string }[]; by: ExamByPartsDto; session?: { parts: { def: { id: string }; marks: boolean[]; done: boolean }[] } | null; tags?: Record<string, string> }) {
  return (
    <div className="xa-skills" data-testid="exam-skills">
      {defs.map((p) => {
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

export function Hero({ onBack, children }: { onBack?: () => void; children: React.ReactNode }) {
  return (
    <div className="xa-hero">
      <div className="mn-kilim" />
      {onBack && <button type="button" className="xa-x xa-back" onClick={onBack} aria-label="Назад" data-testid="exam-back"><BackIcon /></button>}
      <div className="xa-hero-in">{children}</div>
      <div className="mn-kilim" />
    </div>
  )
}

// ───────────────────────── Ход попытки ─────────────────────────

export interface PartRun<T, D> { def: D; tasks: T[]; marks: boolean[]; done: boolean }
export interface Session<T, D> { attemptId: string; parts: PartRun<T, D>[] }
export type Phase = 'intro' | 'part' | 'task' | 'between' | 'final' | 'unsaved'
export interface PartsConfig<T extends { id: string; part: string }, D extends { id: string; title: string }> {
  code: ExamCode
  defs: readonly D[]
  /** Задания части: из сида и номера попытки, которые прислал сервер. */
  build: (part: D['id'], seed: number, round: number) => T[]
  /** Сколько отметок закрывает один ответ: большие задания — несколько сразу. */
  groupLen: (tasks: readonly T[], i: number) => number
  /** Секунд на ответ; null — без часов. */
  seconds: (t: T) => number | null
  ready: (t: T, a: Answer) => boolean
  /** Запись можно включить только два раза; по умолчанию — вся часть «Слушаю». */
  limited?: (t: T) => boolean
  /** Отметки за ответ: столько, сколько отметок закрывает задание. ready=false — время вышло, а ответ не собран. */
  grade: (t: T, a: Answer, ready: boolean, len: number) => boolean[]
  setProgress: (p: ProgressState) => void
}

/** Попытка: состояние с сервера, части, ответ, проверка, сохранение после каждого задания. */
export function usePartsExam<T extends { id: string; part: string; audio?: string; rec?: unknown }, D extends { id: string; title: string }>(cfg: PartsConfig<T, D>) {
  const { code, defs, setProgress } = cfg
  const api = useRef(examApiFor(code)).current
  const [state, setState] = useState<ExamStateDto | null>(null)
  const [dev, setDev] = useState(false)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [phase, setPhase] = useState<Phase>('intro')
  const [session, setSession] = useState<Session<T, D> | null>(null)
  const [partAt, setPartAt] = useState(0)
  const [answer, setAnswer] = useState<Answer>(null)
  const [checked, setChecked] = useState<boolean | null>(null)
  /** Отметки за последний ответ — все, даже если часть кончилась посреди большого задания. */
  const [got, setGot] = useState<boolean[]>([])
  /** Сколько отметок закрыл последний ответ. */
  const [lastLen, setLastLen] = useState(1)
  const [timeUp, setTimeUp] = useState(false)
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [confirmExit, setConfirmExit] = useState(false)
  const [outcome, setOutcome] = useState<{ passed: boolean; xpEarned: number } | null>(null)

  const by = state?.byParts ?? null
  const run = session?.parts[partAt]
  const index = run ? (checked === null ? run.marks.length : run.marks.length - lastLen) : 0
  const task = phase === 'task' && run ? run.tasks[index] : undefined
  const len = task && run ? cfg.groupLen(run.tasks, index) : 1
  const allowed = state?.mistakesAllowed ?? 4
  const mistakes = run ? run.marks.filter((m) => !m).length : 0
  const inAttempt = phase === 'part' || phase === 'task' || phase === 'between'
  const sound = useSound(task, !!task && (cfg.limited ? cfg.limited(task) : task.part === 'listen'), checked !== null)

  const sessionOf = (open: ExamOpenDto, withTasks = true): Session<T, D> => ({
    attemptId: open.attemptId,
    parts: open.parts.flatMap((p) => {
      const def = defs.find((d) => d.id === p.id)
      return def ? [{ def, tasks: withTasks ? cfg.build(def.id, open.seed, open.round) : [], marks: [...p.marks], done: p.done }] : []
    }),
  })

  const load = () => {
    setFailed(false)
    api.state().then((r) => { setState(r.state); setDev(r.dev) }).catch(() => setFailed(true))
  }
  useEffect(load, [])
  useEffect(() => () => { stopClips(); stopPlay() }, [])

  useOverlay(() => setConfirmExit(true), OVERLAY.screen, inAttempt && !confirmExit)
  useOverlay(() => setConfirmExit(false), OVERLAY.help, confirmExit)

  const limit = task ? cfg.seconds(task) : null
  const seconds = limit === null ? null : TEST_SECONDS ?? limit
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
    ;(window as any).__exam = { phase, part: run?.def.id ?? null, task: task ?? null, index, total: run?.tasks.length ?? 0, mistakes, checked, group: len }
    return () => { delete (window as any).__exam }
  }, [phase, run, task, index, mistakes, checked])

  const marksOf = (s: Session<T, D>) => s.parts.map((p) => ({ id: p.def.id, marks: p.marks }))
  const clear = () => { setAnswer(null); setChecked(null); setTimeUp(false); setGot([]); setLastLen(1) }

  function enter(next: ExamStateDto) {
    const open = next.byParts?.open
    if (!open) return false
    const s = sessionOf(open)
    const at = s.parts.findIndex((p) => !p.done)
    if (at < 0) return false
    recPlays.clear()
    setSession(s); setPartAt(at); clear(); setOutcome(null)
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

  async function closePart(s: Session<T, D>) {
    setBusy(true)
    try {
      const r = await api.save(s.attemptId, marksOf(s))
      setState(r.state)
      setProgress(progressFromDto(r.progress))
      if (r.finished) {
        if (r.passed) leaveParty(code)
        setOutcome({ passed: r.passed, xpEarned: r.xpEarned })
        setPhase('final')
      } else setPhase('between')
    } catch { setPhase('unsaved') } finally { setBusy(false) }
  }

  function check(late = false) {
    if (!task || !run || !session || checked !== null) return
    const isReady = cfg.ready(task, answer)
    if (!late && !isReady) return
    const res = cfg.grade(task, answer, isReady, len)
    const right = res.every(Boolean)
    haptic(right ? 'good' : 'bad')
    stopClips(); stopPlay()
    // часть может закончиться и посреди большого задания (пятая ошибка): лишние отметки не пишутся
    const marks = [...run.marks]
    for (const g of res) { if (partOver(marks, by?.partTasks, by?.minPerPart)) break; marks.push(g) }
    const next: Session<T, D> = { ...session, parts: session.parts.map((p, i) => (i === partAt ? { ...p, marks, done: partOver(marks, by?.partTasks, by?.minPerPart) } : p)) }
    setGot(res); setLastLen(marks.length - run.marks.length)
    setSession(next); setChecked(right); setTimeUp(late)
    if (!next.parts[partAt].done) void api.save(next.attemptId, marksOf(next)).catch(() => {})
  }
  checkRef.current = check

  function next() {
    if (checked === null || !run || !session) return
    stopClips(); stopPlay()
    if (run.done) { void closePart(session); return }
    clear()
  }

  function nextPart() {
    if (!session) return
    const at = session.parts.findIndex((p) => !p.done)
    if (at < 0) return
    setPartAt(at); clear(); setPhase('part')
  }

  /** Сохранить и выйти. */
  function leave(then: () => void) {
    setConfirmExit(false)
    if (session) void api.save(session.attemptId, marksOf(session)).catch(() => {})
    stopClips(); stopPlay()
    then()
  }

  async function devAct(action: ExamDevAction) {
    try {
      const r = await api.dev(action)
      setState(r.state)
      setProgress(progressFromDto(r.progress))
      setSession(null); setOutcome(null); setPhase('intro')
      if (r.state.passedAtUtc) leaveParty(code); else clearParty()
    } catch { /* стенд */ }
  }

  return {
    state, by, dev, failed, busy, phase, setPhase, session, partAt, run, index, task, len, answer, setAnswer, checked, got, timeUp, timeLeft, seconds,
    allowed, mistakes, sound, confirmExit, setConfirmExit, outcome, sessionOf, load, begin, closePart, check, next, nextPart, leave, devAct,
  }
}

// ───────────────────────── Общие экраны ─────────────────────────

const dayOf = (iso: string) => (new Date(iso).toDateString() === new Date().toDateString() ? 'сегодня' : 'завтра')
/** «до 14:20 завтра» — до какого времени ждёт начатая попытка. */
export const untilRu = (iso: string) => `до ${timeRu(iso)} ${dayOf(iso)}`

export function ExitSheet({ open, onStay, onLeave }: { open: ExamOpenDto | null | undefined; onStay: () => void; onLeave: () => void }) {
  return (
    <div className="xa-sheet" role="dialog" aria-modal="true" aria-label="Выйти из экзамена" data-testid="exam-exit-sheet" onClick={onStay}>
      <div onClick={(e) => e.stopPropagation()}>
        <h2>Выйти из экзамена?</h2>
        <p data-testid="exam-exit-text">
          Ответы сохранены. Продолжить с этого же места можно {open ? untilRu(open.resumeUntilUtc) : 'в течение суток'} — новая попытка не потратится.
        </p>
        <button type="button" className="xa-btn" data-testid="exam-exit-stay" onClick={onStay}>Продолжить экзамен</button>
        <button type="button" className="xa-link" style={{ color: '#E01A3C' }} data-testid="exam-exit-leave" onClick={onLeave}>Выйти</button>
      </div>
    </div>
  )
}

export function ExamLoading({ failed, onRetry, onCourse }: { failed: boolean; onRetry: () => void; onCourse: () => void }) {
  return (
    <div className="xa xa-fit" data-testid="exam-loading">
      <div className="xa-mid" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        {failed ? (
          <>
            <div className="xa-prompt">Экзамен не загрузился. Проверь соединение.</div>
            <button type="button" className="xa-btn" onClick={onRetry}>Попробовать ещё раз</button>
            <button type="button" className="xa-link" onClick={onCourse}>К курсу</button>
          </>
        ) : <LoaderLetter />}
      </div>
    </div>
  )
}

export function Unsaved({ busy, onResend }: { busy: boolean; onResend: () => void }) {
  return (
    <div className="xa xa-fit" data-testid="exam-unsaved">
      <div className="xa-mid" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div className="xa-title" style={{ fontSize: 20 }}>Ответы не отправились</div>
        <div className="xa-lead">Они на месте. Проверь соединение и отправь ещё раз.</div>
        <button type="button" className="xa-btn" disabled={busy} data-testid="exam-resend" onClick={onResend}>{busy ? 'Отправляю…' : 'Отправить ещё раз'}</button>
      </div>
    </div>
  )
}

/** Шапка задания: выход, подпись части, счётчик, полоска ответов. */
export function RunHead({ label, title, index, len, marks, total, allowed, mistakes, onExit, calm = false }: { label: string; title: string; index: number; len: number; marks: boolean[]; total: number; allowed: number; mistakes: number; onExit: () => void; /** Не считать ошибки вслух. */ calm?: boolean }) {
  const left = Math.max(0, allowed - mistakes)
  return (
    <div className="xa-head">
      <div className="mn-kilim" />
      <div className="xa-head-in">
        <div className="xa-head-row">
          <button type="button" className="xa-x" onClick={onExit} aria-label="Выйти из экзамена" data-testid="exam-exit">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
          </button>
          <div style={{ minWidth: 0 }}>
            <div className="xa-eyebrow" data-testid="exam-part-label">{label}</div>
            <div className="xa-part" data-testid="exam-part-title">{title}</div>
          </div>
          <div className="xa-count" data-testid="exam-counter">
            <b>{len > 1 ? `${index + 1}–${index + len}` : index + 1} из {total}</b>
            {!calm && <span data-testid="exam-mistakes" data-left={left}>{mistakes > allowed ? 'часть не сдана' : left > 0 ? `можно ещё ${left} ${plural(left, 'ошибку', 'ошибки', 'ошибок')}` : 'больше без ошибок'}</span>}
          </div>
        </div>
        <div className="xa-segs" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => <i key={i} className={i < marks.length ? (marks[i] ? 'ok' : 'no') : i >= index && i < index + len ? 'now' : ''} />)}
        </div>
      </div>
    </div>
  )
}

export function Timer({ left, seconds }: { left: number; seconds: number }) {
  return (
    <div className="xa-timer-row" data-testid="exam-timer" data-left={Math.ceil(left / 1000)}>
      <div className={`xa-timer ${left < 10000 ? 'low' : ''}`}><i style={{ width: `${(left / (seconds * 1000)) * 100}%` }} /></div>
      <span>{Math.ceil(left / 1000)} с</span>
    </div>
  )
}

export function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 36 }).map((_, i) => (
        <div key={i} className="confetti absolute top-0 h-4 w-2.5"
          style={{ left: `${(i * 2.9) % 100}%`, background: ['#1B5FB0', '#E01A3C', '#F5B820', '#FBF6EC'][i % 4], border: '1px solid #15100A', transform: `rotate(${(i * 23) % 360}deg)`, animationDelay: `${(i % 12) * 80}ms` }} />
      ))}
    </div>
  )
}

/** Кольцо счёта части. */
export function Ring({ score, total, ok }: { score: number; total: number; ok: boolean }) {
  return (
    <svg viewBox="0 0 60 60" width="64" height="64" aria-hidden="true">
      <circle cx="30" cy="30" r="25" fill="none" stroke="rgba(21,16,10,.12)" strokeWidth="7" />
      <circle cx="30" cy="30" r="25" fill="none" stroke={ok ? '#F5B820' : '#E01A3C'} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${Math.min(1, score / total) * 157} 157`} transform="rotate(-90 30 30)" />
    </svg>
  )
}

/** Служебные кнопки: только на локальном стенде. */
export function DevRow({ onAct }: { onAct: (a: ExamDevAction) => void }) {
  return (
    <div className="xa-dev" data-testid="exam-dev">
      <div className="xa-kind" style={{ margin: 0 }}>стенд</div>
      {([['reset-attempts', 'сбросить попытки'], ['pass-part', 'сдать часть'], ['pass', 'сдать рубеж'], ['reset-pass', 'сбросить сдачу']] as [ExamDevAction, string][]).map(([a, label]) => (
        <button key={a} type="button" data-testid={`exam-dev-${a}`} onClick={() => onAct(a)}>{label}</button>
      ))}
    </div>
  )
}

/** Метки к частям сданного рубежа: где сильнее, где слабее. */
export function partTags(by: ExamByPartsDto): Record<string, string> {
  const scored = by.parts.filter((p) => p.best !== null)
  const top = Math.max(...scored.map((p) => p.best!)), low = Math.min(...scored.map((p) => p.best!))
  return Object.fromEntries(scored.map((p) => [p.id, p.best === top ? 'сильная сторона' : p.best === low ? 'стоит подтянуть' : 'уверенно']))
}
