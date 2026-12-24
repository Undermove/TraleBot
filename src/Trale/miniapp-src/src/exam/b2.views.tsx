import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import GeorgianKeyboard from '../components/GeorgianKeyboard'
import { haptic, playClipToEnd, reducedMotion, stopClips, unlockAudio } from '../alphabet/games/fx'
import { play as playRec, stopPlay } from '../lessonkit/player'
import { whoIcon } from '../lessonkit/story'
import { createNoise, type Noise } from '../b2/real-news/noise'
import { windowSvg } from '../b2/real-which/scene'
import { FL, VH, VW, drawAct } from '../b2/say-turns-out/acts'
import { paintRoom } from '../b2/say-turns-out/rooms'
import { drawSprite, preload } from '../b2/say-turns-out/sprites'
import { DAYS, SPRITES as REEL_SPRITES, VH as RH, VW as RW, paintBg } from '../b2/mind-should/reels'
import { preload as preloadReel } from '../b2/mind-should/sprites'
import {
  COURT_STEPS, FACE_RU, NOTE_CHECKS, PLACES, WHO_RU, clockRu, placeRu, towerScore,
  type BluffTask, type ChainTask, type EvidenceTask, type FoldTask, type LineupTask, type MapTask, type NoteTask, type PencilTask, type RadioTask, type SawCell,
  type SawTask, type SayTask, type StreetTask, type TornTask, type TowerTask, type WordTask,
} from './b2'
import { LISTEN_PLAYS } from './partsCore'
import { DOG_FACE, HOUSE, RAIL, SPOTS, bakerySvg, dollSvg, evidenceSvg, figureSvg, foldSvg, gooseSvg, passThing, photoSvg, pigeonSvg } from './b2.art'
import { EarIcon, ListenBig, times, timingOf, recUrl, type Sound, type Timing } from './parts'
import type { Answer } from './core'

// Задания «Рубежа B2»: двадцать видов. Каждый — маленькая игра со своей реакцией на верно и неверно (план, раздел 6).
// Правила — в b2.ts, здесь только показ. До ответа в «Слушаю» нет ни строчки грузинского: только голоса.

export interface ViewProps<T> { task: T; answer: Answer; setAnswer: (a: Answer) => void; checked: boolean; right: boolean; got: boolean[]; sound: Sound }

const Svg = ({ svg, className }: { svg: string; className?: string }) => <span className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
const ICON: Record<string, string> = { bomb: 'bombora', gran: 'old', grand: 'grand', luka: 'kid', nino: 'nino', cat: 'cat' }
export const Face = ({ who }: { who: string }) => <Svg className="xb-face" svg={who === 'dog' ? DOG_FACE : whoIcon(ICON[who] ?? 'bombora')} />
const cap = (x: string) => x[0].toUpperCase() + x.slice(1)
const nums = (a: Answer): number[] => (Array.isArray(a) ? (a as number[]) : [])
const mark = (i: number, answer: Answer, truth: number, checked: boolean) => (checked ? (i === truth ? 'right' : answer === i ? 'wrong' : 'dim') : answer === i ? 'picked' : '')

/** Несколько голосов на экране: каждый можно включить два раза. */
function useVoices(checked: boolean, limit = LISTEN_PLAYS) {
  const [used, setUsed] = useState<Record<number, number>>({})
  const [on, setOn] = useState(-1)
  const token = useRef(0)
  useEffect(() => () => { token.current++ }, [])
  useEffect(() => { if (checked) { token.current++; setOn(-1) } }, [checked])
  const left = (i: number) => (checked ? 9 : Math.max(0, limit - (used[i] ?? 0)))
  const say = async (i: number, url: string) => {
    if (left(i) <= 0 || on === i) return
    const my = ++token.current
    void unlockAudio(); stopClips(); stopPlay()
    setUsed((u) => ({ ...u, [i]: (u[i] ?? 0) + 1 })); setOn(i)
    await playClipToEnd(url, 9000)
    if (token.current === my) setOn(-1)
  }
  return { on, left, say, heard: Object.keys(used).length }
}
const Dots = ({ left }: { left: number }) => <i className="xc-dots" aria-label={`ещё ${times(left)}`}>{[0, 1].map((k) => <u key={k} className={k < left ? 'on' : ''} />)}</i>

// ───────────────────────── «Слушаю» ─────────────────────────

/** «Испорченный телефон»: первый сказал — четверо пересказали по проводу. Нажал на лицо — слышишь и держишь его за провод. */
export function ChainView({ task, answer, setAnswer, checked, right, sound }: ViewProps<ChainTask>) {
  const v = useVoices(checked)
  return (
    <>
      <button type="button" className={`xc-first ${sound.on ? 'on' : ''}`} data-testid="exam-listen" disabled={sound.on || sound.left <= 0} onClick={() => { void unlockAudio(); void sound.play() }}>
        <Face who={task.who} /><span><b>{cap(FACE_RU[task.who as 'gran'] ?? WHO_RU[task.who])}: как было</b><small>{sound.on ? 'слушай' : sound.left > 0 ? 'нажми и послушай ещё раз' : 'больше послушать нельзя'}</small></span><i className="xc-ear"><EarIcon /></i>
      </button>
      <div className={`xc-chain ${checked ? (right ? 'zap' : 'miss') : ''}`}>
        <svg className="xc-wire" viewBox="0 0 320 200" preserveAspectRatio="none" aria-hidden="true"><path d="M130 50 H190 M130 150 H190 M160 50 V150" /></svg>
        {task.says.map((s, i) => (
          <button key={i} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i} className={`xc-talker ${mark(i, answer, task.answer, checked)} ${v.on === i ? 'on' : ''}`}
            onClick={() => { haptic('tap'); setAnswer(i); void v.say(i, s.audio) }}>
            <Face who={s.face} /><b>{cap(FACE_RU[s.face])}</b><Dots left={v.left(i)} />
          </button>
        ))}
      </div>
      <div className="xa-hint" style={{ textAlign: 'center' }}>{answer === null ? 'нажимай на лица: каждый пересказывает по-своему' : 'врёт тот, кто обведён? Проверяй'}</div>
    </>
  )
}

const FREQ = ['88', '92', '97', '101', '106']
/** «Поймай волну»: ручка, шум и пять станций. Где стрелка — тот и ответ. */
export function RadioView({ task, answer, setAnswer, checked, right }: ViewProps<RadioTask>) {
  const [pos, setPos] = useState<number>(typeof answer === 'number' ? answer : -0.5)
  const [on, setOn] = useState(false)
  const noise = useRef<Noise | null>(null)
  const drag = useRef<{ x: number; y: number; at: number } | null>(null)
  const token = useRef(0)
  useEffect(() => () => { token.current++; noise.current?.stop() }, [])
  useEffect(() => { if (checked) { token.current++; setOn(false); noise.current?.level(0) } }, [checked])
  const hiss = (k: number) => { noise.current ??= createNoise(); noise.current.level(k) }
  const tune = (i: number) => {
    const my = ++token.current
    void unlockAudio(); stopClips(); setPos(i); setAnswer(i); haptic('snap'); hiss(0.12); setOn(true)
    void playClipToEnd(task.stations[i].audio, 9000).then(() => { if (token.current === my) { setOn(false); noise.current?.level(0) } })
  }
  const move = (p: number) => {
    const x = Math.max(-0.5, Math.min(4.4, p))
    token.current++; stopClips(); setOn(false); setPos(x); hiss(Math.min(1, Math.abs(x - Math.round(x)) * 2 + 0.2))
  }
  const release = () => { if (!drag.current) return; drag.current = null; tune(Math.max(0, Math.min(4, Math.round(pos)))) }
  return (
    <div className={`xc-radio ${on ? 'live' : ''} ${checked ? (right ? 'dance' : 'broke') : ''}`} data-testid="exam-radio">
      <Svg className="xc-dancer" svg={dollSvg(checked ? (right ? 'b_cheer' : 'b_sad') : 'b_happy')} />
      <div className="xc-set">
        <svg className="xc-antenna" viewBox="0 0 60 40" aria-hidden="true"><path d="M8 40 L48 6" /><circle cx="50" cy="5" r="4" /></svg>
        <div className="xc-scale">
          {FREQ.map((f, i) => (
            <button key={f} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i} className={mark(i, answer, task.answer, checked)} style={{ left: `${10 + i * 20}%` }} onClick={() => tune(i)} aria-label={`станция ${i + 1}`}><i /><span>{f}</span></button>
          ))}
          <u className="xc-needle" style={{ left: `${10 + pos * 20}%` }} />
        </div>
        <div className="xc-panel">
          <span className="xc-grille" aria-hidden="true" />
          <button type="button" className="xc-knob" data-testid="exam-knob" disabled={checked} aria-label="Крутить ручку" style={{ transform: `rotate(${pos * 58 - 116}deg)` }}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, at: pos } }}
            onPointerMove={(e) => { const d = drag.current; if (d) move(d.at + (e.clientX - d.x - (e.clientY - d.y)) / 46) }} onPointerUp={release} onPointerCancel={release}
            onKeyDown={(e) => { const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) tune(Math.max(0, Math.min(4, Math.round(pos + k * 0.51)))) }}><i /></button>
        </div>
        {checked && !right && <svg className="xc-spring" viewBox="0 0 40 80" aria-hidden="true"><path d="M20 80 q-18 -6 0 -12 t0 -12 t0 -12 t0 -12 t0 -12" /><circle cx="20" cy="16" r="8" /></svg>}
      </div>
      <div className="xa-hint">{answer === null ? 'крути ручку или нажимай на деления' : on ? 'слушай' : `станция ${FREQ[answer as number]}. Она?`}</div>
    </div>
  )
}

const AFTER: Record<string, string> = { break: 'shards', open: 'winopen', hide: 'fishtail', eat: 'khachgone', drink: 'milkgone' }
const TRACE: Record<SawCell['who'], string> = { cat: 'paws', bomb: 'scarf', nino: 'bow', gran: 'yarn' }
const THING: Record<string, string | undefined> = { cup: 'cup', win: 'window', fish: 'fish', khach: 'khach', milk: 'milk' }
/** Экран сторожа: либо всё происходит на глазах, либо пустая комната со следами. */
function Cam({ act, thing, cell, still }: { act: string; thing: string; cell: SawCell; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')
    if (!g) return
    const k = Math.min(2, window.devicePixelRatio || 1) * 0.62
    c.width = VW * k; c.height = VH * k
    const after = AFTER[act] ?? (act === 'come' ? 'shoes' : 'dooropen'), tr = TRACE[cell.who]
    preload(['t_' + after, 't_' + tr, 'c_look', 'b_happy'])
    let raf = 0, last = 0, dead = false
    const t0 = performance.now()
    const draw = (now: number) => {
      const time = still ? 1.6 : (now - t0) / 1000
      g.setTransform(k, 0, 0, k, 0, 0)
      paintRoom(g, act === 'go' || act === 'come' ? 'hall' : 'kitchen')
      if (cell.seen) drawAct(g, { who: cell.who, act, thing: THING[thing], u: still ? 0.62 : (time / 3.2) % 1, time, solo: true })
      else {
        const win = after === 'winopen', door = after === 'dooropen'
        if (win) drawSprite(g, 't_winopen', 42, 72, 78, { mid: true }); else if (door) drawSprite(g, 't_dooropen', 252, FL - 2, 116); else drawSprite(g, 't_' + after, 118, FL + 4, 84)
        if (tr === 'paws') for (let i = 0; i < 3; i++) drawSprite(g, 't_paws', (door ? 92 : 176) + i * 38, FL - 2 + (i % 2) * 8, 34, { rot: 1.2 }); else drawSprite(g, 't_' + tr, door ? 160 : 216, FL + 4, 62)
      }
    }
    const loop = (now: number) => { if (dead) return; if (now - last > 40) { last = now; draw(now) } raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { dead = true; cancelAnimationFrame(raf) }
  }, [act, thing, cell.who, cell.seen, still])
  return <canvas ref={ref} aria-hidden="true" />
}
/** «Видел или догадался»: четыре экрана — двое героев, на глазах или по следам. */
export function SawView({ task, answer, setAnswer, checked, right, sound }: ViewProps<SawTask>) {
  const still = reducedMotion()
  return (
    <>
      <div className="xc-guard">
        <Svg className={`xc-guardcat ${checked ? (right ? 'tea' : 'rub') : ''}`} svg={dollSvg('d_' + (checked ? (right ? 'cheer' : 'think') : 'happy'))} />
        <ListenBig sound={sound} />
      </div>
      <div className="xc-cams">
        {task.cells.map((c, i) => (
          <button key={i} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i} aria-label={`экран ${i + 1}`} className={`xc-cam ${mark(i, answer, task.answer, checked)}`} onClick={() => { haptic('tap'); setAnswer(i) }}>
            <Cam act={task.act} thing={task.thing} cell={c} still={still} /><b>{i + 1}</b>
          </button>
        ))}
      </div>
    </>
  )
}

/** «Хвастуны»: трое хвастаются, над каждым — страница альбома. */
export function BluffView({ task, answer, setAnswer, checked }: ViewProps<BluffTask>) {
  const v = useVoices(checked)
  return (
    <>
      <div className="xc-album">
        {task.says.map((x, i) => (
          <button key={i} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i} className={`xc-brag ${mark(i, answer, task.answer, checked)} ${v.on === i ? 'on' : ''}`}
            onClick={() => { haptic('tap'); setAnswer(i); void v.say(i, x.audio) }}>
            <span className="xc-photo" style={{ rotate: `${[-2, 1.5, -1][i]}deg` }}><Svg svg={photoSvg(x.photo.art, x.who)} /><em>{x.photo.cap}</em></span>
            <span className="xc-brag-who"><Face who={x.who} /><b>{cap(WHO_RU[x.who])}</b><i className="xc-ear"><EarIcon size={18} /></i><Dots left={v.left(i)} /></span>
          </button>
        ))}
      </div>
      <div className="xa-hint" style={{ textAlign: 'center' }}>{v.heard < 3 && answer === null ? 'нажми на каждого и послушай' : 'чей снимок не сходится со словами?'}</div>
    </>
  )
}

const plays = new Map<string, number>()
/** Запись свидетеля: два раза, без текста. */
function Witness({ task, checked }: { task: MapTask; checked: boolean }) {
  const rec = { dir: 'exam-b2', story: task.def.id }, key = task.id
  const [t, setT] = useState<Timing | null>(null)
  const [ms, setMs] = useState(-1)
  const [used, setUsed] = useState(plays.get(key) ?? 0)
  const run = useRef(0)
  function start(tm: Timing | null = t) {
    if ((plays.get(key) ?? 0) >= LISTEN_PLAYS) return
    plays.set(key, (plays.get(key) ?? 0) + 1); setUsed(plays.get(key)!)
    const my = ++run.current
    setMs(0)
    void playRec(recUrl(rec, tm), { dur: tm?.dur ?? 30000, onTick: (x) => { if (run.current === my) setMs(x) } }).then(() => { if (run.current === my) setMs(-1) })
  }
  useEffect(() => {
    let dead = false
    void timingOf(rec).then((x) => { if (dead) return; setT(x); if (!plays.get(key)) setTimeout(() => { if (!dead) start(x) }, 500) })
    return () => { dead = true; run.current++; stopPlay() }
  }, [key])
  useEffect(() => { if (checked) { run.current++; stopPlay(); setMs(-1) } }, [checked])
  const left = Math.max(0, LISTEN_PLAYS - used), who = { teller: 'luka', old: 'gran', nino: 'nino', grand: 'grand' }[task.def.voice]
  return (
    <div className="xc-witness">
      <Face who={who} />
      <div><b>{task.def.title}</b><div className="xb-talk-bar"><i style={{ width: `${ms >= 0 ? Math.min(100, (ms / (t?.dur ?? 30000)) * 100) : 0}%` }} /></div>
        <small data-testid="exam-plays">{ms >= 0 ? 'слушай и расставляй' : left > 0 ? `можно послушать ещё ${times(left)}` : 'больше послушать нельзя'}</small></div>
      <button type="button" className={`xa-ear sm ${ms >= 0 ? 'playing' : ''}`} data-testid="exam-listen" disabled={ms >= 0 || left <= 0} onClick={() => { void unlockAudio(); start() }} aria-label="Послушать ещё раз"><EarIcon /></button>
    </div>
  )
}
/** «Кто где был»: кукольный дом. Фигурку тянут пальцем или нажимают её, а потом место. */
export function MapView({ task, answer, setAnswer, checked, got }: ViewProps<MapTask>) {
  const figs = task.def.figs, at = figs.map((_, i) => nums(answer)[i] ?? -1)
  const [sel, setSel] = useState(-1)
  const [ghost, setGhost] = useState<{ i: number; x: number; y: number } | null>(null)
  const down = useRef<{ i: number; x: number; y: number; far: boolean } | null>(null)
  const put = (i: number, place: number) => { haptic('snap'); setAnswer(at.map((p, k) => (k === i ? place : p === place ? -1 : p))); setSel(-1) }
  const tapPlace = (p: number) => {
    if (checked) return
    const who = at.indexOf(p)
    if (sel >= 0 && sel !== who) put(sel, p)
    else { haptic('tap'); setSel(sel === who ? -1 : who) }
  }
  const hold = (i: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => { if (checked) return; e.currentTarget.setPointerCapture(e.pointerId); down.current = { i, x: e.clientX, y: e.clientY, far: false } },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => { const d = down.current; if (!d) return; if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) d.far = true; if (d.far) setGhost({ i, x: e.clientX, y: e.clientY }) },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      const d = down.current
      down.current = null; setGhost(null)
      if (!d?.far) return
      const spot = document.elementsFromPoint(e.clientX, e.clientY).map((x) => (x as HTMLElement).dataset?.place).find((x) => x !== undefined)
      if (spot !== undefined) put(i, Number(spot))
    },
    onPointerCancel: () => { down.current = null; setGhost(null) },
  })
  return (
    <>
      <Witness task={task} checked={checked} />
      <div className="xc-housebox"><div className="xc-house" data-testid="exam-house">
        <Svg className="xc-bg" svg={HOUSE} />
        {PLACES.map((p, k) => {
          const [x, y, w, h] = SPOTS[p].box
          return <button key={p} type="button" data-place={k} data-testid={`exam-place-${p}`} disabled={checked} aria-label={placeRu(p)} className={`xc-place ${sel >= 0 ? 'wait' : ''}`} style={{ left: `${x / 3.2}%`, top: `${y / 2.5}%`, width: `${w / 3.2}%`, height: `${h / 2.5}%` }} onClick={() => tapPlace(k)}><span>{placeRu(p)}</span></button>
        })}
        {figs.map((f, i) => {
          const p = checked ? PLACES.indexOf(f.place) : at[i]
          if (p < 0) return null
          const s = SPOTS[PLACES[p]]
          return <button key={f.who} type="button" disabled={checked} data-testid={`exam-fig-${f.who}`} data-at={PLACES[p]} {...hold(i)} onClick={() => tapPlace(p)} aria-label={WHO_RU[f.who]}
            className={`xc-fig ${sel === i ? 'sel' : ''} ${checked ? (got[i] ? 'ok' : 'walk') : ''} ${ghost?.i === i ? 'gone' : ''}`} style={{ left: `${s.x / 3.2}%`, top: `${s.y / 2.5}%` }}><Svg svg={figureSvg(f.who, checked ? (got[i] ? 'cheer' : 'sad') : 'happy')} /></button>
        })}
        <Svg className="xc-bg xc-rail" svg={RAIL} />
      </div></div>
      <div className="xc-shelf">
        {figs.map((f, i) => (at[i] >= 0 || checked ? <span key={f.who} className="xc-hole" /> : (
          <button key={f.who} type="button" data-testid={`exam-fig-${f.who}`} data-at="" {...hold(i)} onClick={() => { haptic('tap'); setSel(sel === i ? -1 : i) }} className={`${sel === i ? 'sel' : ''} ${ghost?.i === i ? 'gone' : ''}`}><Svg svg={figureSvg(f.who)} /><small>{WHO_RU[f.who]}</small></button>
        )))}
      </div>
      {ghost && <div className="xc-ghost" style={{ left: ghost.x, top: ghost.y }}><Svg svg={figureSvg(figs[ghost.i].who)} /></div>}
    </>
  )
}

// ───────────────────────── «Читаю» ─────────────────────────

/** «Красный карандаш»: статья кота против афиши и радио. */
export function PencilView({ task, answer, setAnswer, checked, right }: ViewProps<PencilTask>) {
  const [tab, setTab] = useState(0)
  const cut = nums(answer), docs = task.def.docs
  const tap = (i: number) => { haptic('tap'); setAnswer(cut.includes(i) ? cut.filter((x) => x !== i) : cut.length < 4 ? [...cut, i] : cut) }
  return (
    <>
      <div className="xc-tabs" role="tablist">{['газета', ...docs.map((d) => d.title)].map((t, i) => <button key={t} type="button" role="tab" aria-selected={tab === i} data-testid={`exam-tab-${i}`} onClick={() => { haptic('tap'); setTab(i) }}>{cap(t)}</button>)}</div>
      {tab === 0 ? (
        <div className={`xc-paper ${checked ? (right ? 'ok' : 'miss') : ''}`} data-testid="exam-paper">
          <div className="xc-mast"><b>{task.def.title}</b><span>{checked ? '' : `вычеркнуто ${cut.length} из 4`}</span></div>
          <div className="xc-lines">
            {task.order.map((i) => {
              const l = task.def.lines[i], on = cut.includes(i)
              return <button key={i} type="button" lang="ka" disabled={checked} aria-pressed={on} data-testid={`exam-line-${i}`} className={`${on ? 'cut' : ''} ${checked ? (l.lie ? (on ? 'caught' : 'lied') : on ? 'pity' : '') : ''}`} onClick={() => tap(i)}><span>{l.ka}</span></button>
            })}
          </div>
        </div>
      ) : (
        <div className={`xc-paper doc d${tab}`} data-testid="exam-doc">
          <div className="xc-mast"><b>{cap(docs[tab - 1].title)}</b><span>{docs[tab - 1].title === 'радио' ? 'записано с эфира' : 'висит на столбе'}</span></div>
          <div className="xc-lines">{docs[tab - 1].lines.map((l, i) => <p key={i} lang="ka">{l.ka}</p>)}</div>
        </div>
      )}
    </>
  )
}

/** «Который из них»: двенадцать окон и три улики. */
export function LineupView({ task, answer, setAnswer, checked, right }: ViewProps<LineupTask>) {
  const pics = useMemo(() => task.people.map((p) => windowSvg(p, 0.92, 0)), [task.id])
  return (
    <>
      <ul className="xc-clues">{task.clues.map((c) => <li key={c.ka} lang="ka">{c.ka}</li>)}</ul>
      <div className="xc-facade">
        {pics.map((svg, i) => (
          <button key={i} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i} aria-label={`окно ${i + 1}`} className={`xc-win ${mark(i, answer, task.answer, checked)} ${checked && i === task.answer && right ? 'wave' : ''}`} onClick={() => { haptic('tap'); setAnswer(i) }}>
            <Svg svg={svg} />{checked && answer === i && !right && <i className="xc-curtain" />}
          </button>
        ))}
      </div>
    </>
  )
}

const DOOR_C = ['#1B5FB0', '#8E6FC4', '#3E8E41', '#C9703A', '#B0304A']
/** «Успеть до закрытия»: пять дверей, табличка крупно по нажатию, вторым нажатием — войти. */
export function StreetView({ task, answer, setAnswer, checked, right }: ViewProps<StreetTask>) {
  const [near, setNear] = useState(-1)
  const d = near >= 0 ? task.doors[near] : null
  return (
    <>
      <div className="xc-need">
        <Svg className="xc-needer" svg={dollSvg(checked ? (right ? 'b_cheer' : 'b_sad') : 'b_think')} />
        <div className="xa-bubble"><div className="who">Бомбора</div><div className="ka" lang="ka">{task.need.ka}</div></div>
        <div className="xc-clock"><svg viewBox="-24 -24 48 48" aria-hidden="true"><circle r="21" /><path d={`M0 0L${10 * Math.sin((task.h % 12 + task.m / 60) * Math.PI / 6)} ${-10 * Math.cos((task.h % 12 + task.m / 60) * Math.PI / 6)}`} /><path className="m" d={`M0 0L${16 * Math.sin(task.m * Math.PI / 30)} ${-16 * Math.cos(task.m * Math.PI / 30)}`} /></svg><b>{clockRu(task.h, task.m)}</b></div>
      </div>
      <div className="xc-plate" data-testid="exam-plate">{d ? <><b lang="ka">{d.sign}</b><span lang="ka">{d.note}</span></> : <small>подойди к двери: нажми на неё, и табличка станет крупной</small>}</div>
      <div className="xc-street">
        {task.doors.map((x, i) => (
          <button key={i} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i} className={`xc-door ${mark(i, answer, task.answer, checked)} ${near === i ? 'near' : ''} ${checked && answer === i ? (right ? 'enter' : 'bonk') : ''}`}
            onClick={() => { haptic('tap'); if (near === i) setAnswer(i); else { setNear(i); if (answer !== i) setAnswer(null) } }}>
            <em lang="ka">{x.sign}</em><i style={{ background: DOOR_C[i] }}><u><s /><s /></u>{answer === i && <Svg svg={dollSvg(checked && right ? 'b_cheer' : 'b_happy')} />}</i>
          </button>
        ))}
      </div>
      <div className="xa-hint" style={{ textAlign: 'center' }}>{near < 0 ? 'пять дверей, пускают в одну' : answer === null ? 'сюда? Нажми на эту дверь ещё раз' : 'Бомбора у двери. Проверяй'}</div>
    </>
  )
}

/** «Кто кого»: четыре сцены на одну фразу. */
export function FoldView({ task, answer, setAnswer, checked }: ViewProps<FoldTask>) {
  const pics = useMemo(() => task.pics.map((p) => foldSvg(p.scene, p.sub)), [task.id])
  return (
    <>
      <div className="xa-card xa-stem xc-foldline" lang="ka" data-testid="exam-stem">{task.line.ka}</div>
      <div className="xc-scenes">{pics.map((svg, i) => <button key={i} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i} aria-label={`сцена ${i + 1}`} className={`xc-scene ${mark(i, answer, task.answer, checked)} ${checked && i === task.answer ? 'live' : ''}`} onClick={() => { haptic('tap'); setAnswer(i) }}><Svg svg={svg} /></button>)}</div>
    </>
  )
}

/** «Порванное письмо»: клочки со стола — по порядку в письмо; лишний клочок возвращается нажатием. */
export function TornView({ task, answer, setAnswer, checked, right }: ViewProps<TornTask>) {
  const put = nums(answer), rest = task.order.filter((i) => !put.includes(i))
  const good = (k: number) => put[k + 1] === put[k] + 1
  return (
    <>
      <div className={`xc-letter ${checked ? (right ? 'glued' : 'shown') : ''}`} data-testid="exam-letter">
        <div className="xa-text-title">{task.def.title}</div>
        {put.length === 0 && <div className="xa-hint">Нажимай на клочки по порядку: они встанут сюда.</div>}
        {put.map((i, k) => <button key={i} type="button" lang="ka" disabled={checked} data-testid="exam-torn-put" className={`xc-scrap t${i % 3} ${checked && (good(k) || (k > 0 && good(k - 1))) ? 'fits' : ''}`} onClick={() => { haptic('tap'); setAnswer(put.filter((x) => x !== i)) }}><span>{task.def.lines[i].ka}</span></button>)}
      </div>
      <div className="xc-pile">{rest.map((i) => <button key={i} type="button" lang="ka" data-testid={`exam-scrap-${i}`} className={`xc-scrap t${i % 3}`} style={{ rotate: `${[-1.6, 1.2, -0.7, 1.7, -1.1, 0.8][i]}deg` }} onClick={() => { haptic('pop'); setAnswer([...put, i]) }}><span>{task.def.lines[i].ka}</span></button>)}</div>
    </>
  )
}

// ───────────────────────── «Пишу» ─────────────────────────

/** Плёнка вчерашнего дня: беда крутится по кругу; верный ответ отматывает её назад. */
function Film({ reel, hero, end }: { reel: string; hero: string; end: 'good' | 'bad' | null }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const endRef = useRef(end); endRef.current = end
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d'), D = (DAYS as Record<string, (typeof DAYS)[keyof typeof DAYS]>)[reel]
    if (!g) return
    const k = Math.min(2, window.devicePixelRatio || 1), still = reducedMotion()
    c.width = RW * k; c.height = RH * k
    preloadReel(REEL_SPRITES)
    let raf = 0, last = 0, t0 = -1, tEnd = -1
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 32) return
      last = now; if (t0 < 0) t0 = now
      const time = (now - t0) / 1000, d = { g, time, hero, shake: 0 } as never
      g.setTransform(k, 0, 0, k, 0, 0); g.save(); g.beginPath(); g.rect(0, 0, RW, RH); g.clip(); paintBg(g, reel as never)
      if (endRef.current) { if (tEnd < 0) tEnd = now; const u = still ? 0.8 : Math.min(1, (now - tEnd) / 1600); D[endRef.current](d, endRef.current === 'bad' ? Math.min(0.75, u) : u) }
      else D.day(d, still ? 0.95 : Math.min(1, (time % 5.4) / 4))
      g.restore()
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reel, hero])
  return <div className={`xc-film ${end ?? ''}`}><canvas ref={ref} role="img" aria-label="плёнка: что вышло вчера" /></div>
}
/** «Надо было…», «Со слов», «Диктант»: набрать самому. */
export function WordView({ task, answer, setAnswer, checked, right, sound }: ViewProps<WordTask>) {
  const value = typeof answer === 'string' ? answer : ''
  return (
    <>
      {task.film && <Film reel={task.film.reel} hero={task.film.hero} end={checked ? (right ? 'good' : 'bad') : null} />}
      {task.bubble && (
        <div className={`xa-say ${task.who === 'you' ? 'xc-you' : ''}`}>{task.who === 'you' ? <span className="xa-ava" aria-hidden="true">ты</span> : <Face who={task.who!} />}
          <div className="xa-bubble"><div className="who">{task.who === 'you' ? 'ты' : cap(WHO_RU[task.who!])}</div><div className="ka" lang="ka" data-testid="exam-stem">{task.bubble.ka}</div></div></div>
      )}
      {task.kind === 'w-dict' && <div className={`xc-phone ${sound.on ? 'ring' : ''}`}><Svg svg={PHONE} /><ListenBig sound={sound} /></div>}
      <div className={`xa-field xc-proof ${checked ? (right ? 'printed' : 'again') : ''}`} data-testid="exam-type-value" lang="ka">
        {task.start && <span className="w">{task.start}</span>}<span className={`xa-slot ${checked ? '' : 'xa-caret'}`}>{value}</span>
      </div>
      <div className="xa-grow" />
      <div className="xa-kbd"><GeorgianKeyboard value={value} onChange={setAnswer} disabled={checked} /></div>
    </>
  )
}
const PHONE = `<svg viewBox="0 0 80 64"><path d="M14 58 L20 30 H60 L66 58z" fill="#E01A3C" stroke="#2A1F18" stroke-width="3" stroke-linejoin="round"/><circle cx="40" cy="44" r="10" fill="#FFFDF6" stroke="#2A1F18" stroke-width="2.6"/><circle cx="40" cy="44" r="3" fill="#2A1F18"/><path class="h" d="M8 26 q-2 -18 32 -18 t32 18 h-14 q-2 -6 -18 -6 t-18 6z" fill="#B0142F" stroke="#2A1F18" stroke-width="3" stroke-linejoin="round"/></svg>`

/** «Опровержение»: заметка из пяти-шести предложений. Проверяют правила. */
export function NoteView({ task, answer, setAnswer, checked, right }: ViewProps<NoteTask>) {
  const list = Array.isArray(answer) ? (answer as string[]) : [''], done = list.slice(0, -1), cur = list[list.length - 1] ?? '', max = 6
  const sheet = useRef<HTMLDivElement>(null)
  useEffect(() => { sheet.current?.scrollTo({ top: 1e5 }) }, [done.length])
  const add = () => { if (cur.trim() && done.length < max) { haptic('tap'); setAnswer([...done, cur.trim(), '']) } }
  return (
    <>
      <div className="xb-checks" aria-label="Что должно быть в заметке">{NOTE_CHECKS.map((c) => <span key={c}>{c}</span>)}</div>
      <div className="xb-sheet" ref={sheet} data-testid="exam-letter-sheet">
        {done.length === 0 && <div className="xa-hint">5–6 предложений. Набрал одно, нажми стрелку.</div>}
        {done.map((s, i) => <div key={i} className="xb-sent" lang="ka"><span>{s}</span>{!checked && <button type="button" aria-label="Убрать предложение" onClick={() => setAnswer([...done.filter((_, j) => j !== i), cur])}>×</button>}</div>)}
      </div>
      <div className="xb-line">
        <div className="xa-field" data-testid="exam-letter-field" lang="ka"><span className={`xa-slot ${checked ? '' : 'xa-caret'}`}>{cur}</span></div>
        <button type="button" className="xb-send" data-testid="exam-letter-add" disabled={checked || !cur.trim() || done.length >= max} onClick={add} aria-label="Добавить предложение"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 12l15-7-6 15-2-6z" fill="currentColor" /></svg></button>
      </div>
      <div className="xc-notebar"><div className="xb-count" data-testid="exam-letter-count">{done.length} из 5–6 предложений</div><Svg className={`xc-editor ${checked ? (right ? 'under' : 'yawn') : ''}`} svg={dollSvg(checked ? (right ? 'c_sad' : 'c_sleep') : 'c_happy')} /></div>
      <div className="xa-kbd"><GeorgianKeyboard value={cur} onChange={(x) => setAnswer([...done, x])} disabled={checked || done.length >= max} /></div>
    </>
  )
}

// ───────────────────────── «Говорю» ─────────────────────────

/** Канат: дедушка с одной стороны, ты с другой, посередине лужа. */
const Rope = ({ end }: { end: '' | 'ok' | 'no' }) => (
  <div className={`xc-rope ${end}`} aria-hidden="true"><i className="puddle" /><i className="line" /><Svg className="foe" svg={dollSvg(end === 'ok' ? 'd_sad' : end === 'no' ? 'd_cheer' : 'd_happy')} /><Svg className="me" svg={dollSvg(end === 'ok' ? 'b_cheer' : end === 'no' ? 'b_sad' : 'b_happy')} /></div>
)
const Kettle = ({ end }: { end: '' | 'ok' | 'no' }) => (
  <svg className={`xc-kettle ${end}`} viewBox="0 0 90 84" aria-hidden="true"><g className="steam"><path d="M30 20q-8 -8 0 -16M46 18q-8 -8 0 -16M62 20q-8 -8 0 -16" /></g><path className="body" d="M18 74 q-8 -40 28 -44 q36 4 28 44z" /><path className="spout" d="M72 50 l14 -14 3 5 -13 24z" /><path className="hand" d="M20 40 q-16 4 -10 24" /><g className="lid"><path d="M28 32 q18 -14 36 0z" /><circle cx="46" cy="22" r="4" /></g><path className="face" d="M36 52v.1M56 52v.1M41 61q5 4 10 0" /></svg>
)
/** Страница паспорта: место или еда и сколько отметок. */
function Pass({ task, stamped }: { task: SayTask; stamped: boolean }) {
  const p = task.ask!.page
  const food = p.mark === 'plate' || p.mark === 'fork' || p.mark === 'cap'
  return (
    <div className="xc-pass" data-testid="exam-pass">
      <Svg className="what" svg={passThing(p.thing)} />
      <div className="marks">
        {p.n === 0 ? <><span className="none">{p.mark === 'cap' ? 'ни одной крышки' : food ? 'пустая тарелка' : 'ни одного штампа'}</span>{p.want && <span className="want"><svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20 L3 11 q-4 -6 1 -9 q5 -2 8 4 q3 -6 8 -4 q5 3 1 9z" /></svg>хочу!</span>}</>
          : Array.from({ length: p.n }, (_, i) => <i key={i} className={`m-${p.mark}`} style={{ rotate: `${((i * 37) % 30) - 15}deg` }} />)}
      </div>
      {stamped && <b className="yes">ДА</b>}
    </div>
  )
}
/** Двор-суд: гусь, четыре шага, голуби на проводе. Голуби за тебя — сколько шагов уже выиграно. */
export function CourtHead({ task, wins, end, goose }: { task: SayTask | EvidenceTask; wins: number; end: '' | 'ok' | 'no'; goose: boolean }) {
  const step = task.type === 'build' ? task.step! : 1
  return (
    <div className={`xc-court ${end}`}>
      <div className="wire" data-wins={wins}>{Array.from({ length: 6 }, (_, i) => <Svg key={i} className={i < wins * 1.5 ? 'mine' : ''} svg={pigeonSvg(end === 'ok' ? 'pigeon_fly' : 'pigeon')} />)}</div>
      <Svg className="goose" svg={gooseSvg(end === 'no' ? 'goose_talk' : 'goose')} />
      <div className="txt"><b>{task.case!.title}</b>{goose && <span lang="ka">{task.case!.goose.ka}</span>}<ol>{COURT_STEPS.map((s, i) => <li key={s} className={i === step ? 'now' : i < step ? 'done' : ''}>{s}</li>)}</ol></div>
    </div>
  )
}
export function EvidenceView({ task, answer, setAnswer, checked, right, sound, wins }: ViewProps<EvidenceTask> & { wins: number }) {
  return (
    <>
      <CourtHead task={task} wins={wins} end={checked ? (right ? 'ok' : 'no') : ''} goose={false} />
      <ListenBig sound={sound} />
      <div className="xc-scenes ev">{task.pics.map((p, i) => <button key={i} type="button" disabled={checked} data-testid={`exam-option-${i}`} aria-pressed={answer === i} aria-label={p.ru} className={`xc-scene ${mark(i, answer, task.answer, checked)}`} onClick={() => { haptic('tap'); setAnswer(i) }}><Svg svg={evidenceSvg(p.art)} /></button>)}</div>
    </>
  )
}
/** Фраза из плиток или с клавиатуры: канат, чайник, паспорт, суд. */
export function SayView({ task, answer, setAnswer, checked, right, sound, wins }: ViewProps<SayTask> & { wins: number }) {
  const typing = typeof answer === 'string', words = Array.isArray(answer) ? (answer as string[]) : []
  const end = checked ? (right ? 'ok' : 'no') : ''
  // длинной фразе на маленьком окне тесно: ужимаемся по шагу, пока не поместится; назад не растём, чтобы плитки не прыгали
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const body = box.current?.parentElement
    if (!body) return
    const fit = () => { for (let k = Number(body.dataset.fit ?? 0); k < 4 && body.scrollHeight > body.clientHeight + 1; ) body.dataset.fit = String(++k) }
    fit()
    // часы появляются чуть позже задания, шрифт мог догрузиться, окно — стать ниже: перемеряем без нового ответа
    if (typeof ResizeObserver === 'undefined') return
    const kids = new MutationObserver(fit)
    kids.observe(body, { childList: true })
    const seen = new ResizeObserver(fit)
    for (const x of [body, ...body.children]) seen.observe(x)
    return () => { seen.disconnect(); kids.disconnect() }
  }, [words.length, typing, task.id])
  const ear = sound.has && <button type="button" className={`xa-ear sm ${sound.on ? 'playing' : ''}`} data-testid="exam-listen" onClick={() => { void unlockAudio(); void sound.play() }} aria-label="Послушать ещё раз"><EarIcon /></button>
  return (
    <>
      {task.foe && <><Rope end={end} /><div className="xa-say"><Face who="grand" /><div className="xa-bubble"><div className="ka" lang="ka" data-testid="exam-ask">{task.foe.ka}</div></div>{ear}</div></>}
      {task.heat && <div className="xc-heat"><Kettle end={end} /><div><small>{task.heat.case}</small><span className="xc-hot" lang="ka" data-testid="exam-ask">{task.heat.hot.ka}</span></div></div>}
      {task.ask && <><div className="xa-say"><Face who="nino" /><div className="xa-bubble"><div className="ka" lang="ka" data-testid="exam-ask">{task.ask.q.ka}</div></div>{ear}</div><Pass task={task} stamped={checked && right} /></>}
      {task.case && <CourtHead task={task} wins={wins} end={end} goose={task.step === 0} />}
      {task.ru && <div className="xa-ru xc-goal" data-testid="exam-build-ru">{task.ru}</div>}
      {typing ? (
        <>
          <div className="xa-field" data-testid="exam-type-value" lang="ka"><span className={`xa-slot ${checked ? '' : 'xa-caret'}`}>{answer as string}</span></div>
          {!checked && <button type="button" className="xb-switch" data-testid="exam-tiles-mode" onClick={() => setAnswer([])}>Собрать из плиток</button>}
          <div className="xa-grow" />
          <div className="xa-kbd"><GeorgianKeyboard value={answer as string} onChange={setAnswer} disabled={checked} /></div>
        </>
      ) : (
        <>
          <div className="xa-answer" ref={box} data-testid="exam-build-answer">
            {words.length === 0 && <span className="xa-hint">нажимай плитки, слова встанут сюда</span>}
            {words.map((w, i) => <button key={`${w}-${i}`} type="button" disabled={checked} data-testid="exam-build-picked" lang="ka" className="xa-tile put" onClick={() => { haptic('tap'); setAnswer(words.filter((_, j) => j !== i)) }}>{w}</button>)}
          </div>
          <div className="xa-tray" data-testid="exam-build-tray">
            {task.tiles.map((w, i) => {
              const before = task.tiles.slice(0, i).filter((x) => x === w).length, used = words.filter((x) => x === w).length > before
              return <button key={i} type="button" disabled={checked || used} data-testid="exam-tile" data-word={w} lang="ka" className={`xa-tile ${used ? 'used' : ''}`} onClick={() => { haptic('tap'); setAnswer([...words, w]) }}>{w}</button>
            })}
          </div>
          {!checked && <button type="button" className="xb-switch" data-testid="exam-type-mode" onClick={() => setAnswer('')}>Наберу сам</button>}
        </>
      )}
    </>
  )
}

/** «Башня»: довод снизу вверх, кот бьёт по ней лапой. */
export function TowerView({ task, answer, setAnswer, checked, right }: ViewProps<TowerTask>) {
  const put = nums(answer), all = [...task.def.blocks, ...task.def.foreign]
  const solid = checked ? towerScore(put) : 0
  return (
    <>
      <div className="xc-towertask">{task.def.title}</div>
      <div className={`xc-tower ${checked ? (right ? 'stands' : 'falls') : ''}`} data-testid="exam-tower" data-score={solid}>
        {checked && <Svg className="paw" svg={dollSvg('paw')} />}
        {[3, 2, 1, 0].map((k) => {
          const b = put[k]
          return b === undefined ? <span key={k} className="xc-slot">{k === put.length ? (k === 0 ? 'сюда — первый блок' : 'следующий') : ''}</span>
            : <button key={k} type="button" lang="ka" disabled={checked} data-testid="exam-tower-put" className={`xc-block c${k} ${checked && b > 3 ? 'pop' : checked && b !== k ? 'odd' : ''}`} onClick={() => { haptic('tap'); setAnswer(put.filter((x) => x !== b)) }}>{all[b].ka}{checked && b > 3 && <Svg svg={pigeonSvg('pigeon_fly')} />}</button>
        })}
      </div>
      <div className="xc-blocks">{task.order.filter((i) => !put.includes(i)).map((i) => <button key={i} type="button" lang="ka" disabled={checked || put.length >= 4} data-testid={`exam-block-${i}`} className="xc-block" onClick={() => { haptic('pop'); setAnswer([...put, i]) }}>{all[i].ka}</button>)}</div>
    </>
  )
}
export const Bakery = ({ night }: { night?: boolean }) => <Svg className="xc-bakery" svg={bakerySvg(night)} />
