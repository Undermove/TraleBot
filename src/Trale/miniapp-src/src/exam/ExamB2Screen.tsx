import React, { useEffect, useState } from 'react'
import { reducedMotion, unlockAudio } from '../alphabet/games/fx'
import type { ProgressState, Screen } from '../types'
import {
  B2_KIND_TITLES, B2_PARTS, SPEAK_SECONDS, buildB2Part, checkNote, explain, groupLen, isReady, isRight, type B2PartDef, type B2Task,
} from './b2'
import { CAN_DO_B2 } from './b2.content'
import { COVERS } from './b2.art'
import {
  Bakery, BluffView, ChainView, EvidenceView, FoldView, LineupView, MapView, NoteView, PencilView, RadioView, SawView, SayView, StreetView, TornView, TowerView, WordView,
} from './b2.views'
import FinaleDoor from './FinaleDoor'
import { modulesToReview, scoreByModule, type LetterResult } from './partsCore'
import {
  Confetti, DevRow, ExamLoading, ExitSheet, FixView, Hero, LetterShown, Ring, RunHead, Skills, Tick, Timer, Unsaved,
  attemptsRu, dateRu, partTags, untilRu, usePartsExam, whenRu,
} from './parts'
import type { Answer } from './core'
import { MODULE_TITLES } from './b1.content'
import { B2_MODULES } from '../lessonkit/modules'
import './a2.css'
import './b1.css'
import './b2.css'

// Экзамен «Рубеж B2» — «Ключ от пекарни»: один день, четыре части по 15 отметок. Ход попытки, счёт и сохранение — общие
// с «Рубежом B1» (parts.tsx), задания — b2.ts, их вид — b2.views.tsx. После ответа — реакция до 0,9 с, потом верный
// ответ с переводом и строка «почему» именно про ту форму, на которой человек ошибся. После сданного экзамена — FinaleDoor.

interface Props {
  setProgress: (p: ProgressState) => void
  navigate: (s: Screen) => void
  onReview: (moduleId: string) => void
  hasModule: (moduleId: string) => boolean
}

/** Заметка живёт только на устройстве: на сервер уходят лишь отметки 0/1. */
const NOTE_KEY = 'exam-b2-note'
/** Сколько длится реакция на ответ до разбора. */
const REACT_MS = 900

const partTitle = (id: string) => B2_PARTS.find((p) => p.id === id)?.title ?? id
const titles = (ids: readonly string[]) => ids.map((id) => `«${partTitle(id)}»`).join(', ')
const modTitle = (id: string) => MODULE_TITLES[id] ?? B2_MODULES.find((m) => m.id === id)?.title ?? id
const noteOf = (a: Answer): string[] => (Array.isArray(a) ? (a as unknown[]).filter((x): x is string => typeof x === 'string').map((x) => x.trim()).filter(Boolean) : [])

function savedNote(): LetterResult | null {
  try { const s = JSON.parse(localStorage.getItem(NOTE_KEY) ?? 'null'); return Array.isArray(s) && s.length ? checkNote(s) : null } catch { return null }
}
/** Отметки за ответ: большое задание закрывает все свои сразу. */
function grade(task: B2Task, answer: Answer, ready: boolean, len: number): boolean[] {
  if (task.type === 'note') { try { localStorage.setItem(NOTE_KEY, JSON.stringify(noteOf(answer))) } catch { /* без сохранения */ } }
  return Array.from({ length: len }, (_, k) => ready && isRight({ ...task, n: (task.n ?? 0) + k } as B2Task, answer))
}

const Cover = ({ part }: { part: string }) => <div className="xc-cover" data-part={part} dangerouslySetInnerHTML={{ __html: COVERS[part as keyof typeof COVERS] }} />

function CanDo({ lit }: { lit?: Set<string> }) {
  return (
    <div className="xa-card xa-cando" data-testid="exam-can-do">
      <div className="xa-text-title">что я умею на B2</div>
      <ul>{CAN_DO_B2.map((c) => { const on = !lit || lit.has(c.mod); return <li key={c.mod} data-on={on ? '1' : '0'} style={on ? undefined : { color: '#7A6B52' }}><Tick on={on} /><span>{c.text}</span></li> })}</ul>
    </div>
  )
}

/** Разбор: верный ответ с переводом и почему выбранное не подходит. */
function Verdict({ task, answer, right, timeUp, got }: { task: B2Task; answer: Answer; right: boolean; timeUp: boolean; got: boolean[] }) {
  const n = got.filter(Boolean).length
  const why = right ? '' : explain(task, answer)
  const title = got.length > 1 ? `Засчитано ${n} из ${got.length}` : right ? 'Верно' : timeUp ? 'Время вышло' : 'Не так'
  const note = task.type === 'note' ? checkNote(noteOf(answer)) : null
  const list = task.type === 'map' || task.type === 'pencil' ? [] : task.type === 'note' || ((task.type === 'torn' || task.type === 'tower') && right) ? [] : task.kind === 'r-lineup' ? (right ? [] : task.right) : task.right
  return (
    <>
      <h3 data-testid="exam-verdict">{title}</h3>
      <div className="xc-why">
        {note && <LetterShown result={note} />}
        {task.kind === 'l-chain' && <p><small>было</small><b lang="ka">{task.first.ka}</b><span>{task.first.ru}</span></p>}
        {list.map((l, i) => <p key={i} className={list.length > 1 ? 'row' : ''}>{task.kind === 'l-chain' && <small>переврали</small>}<b lang="ka">{l.ka}</b><span>{l.ru}</span></p>)}
        {task.kind === 'l-bluff' && <p><span>А на снимке: {task.says[task.answer].photo.cap}.</span></p>}
        {why && <div className="why" data-testid="exam-why">{why.split('\n').map((x, i) => <div key={i}>{x}</div>)}</div>}
      </div>
    </>
  )
}

export default function ExamB2Screen({ setProgress, navigate, onReview, hasModule }: Props) {
  const x = usePartsExam<B2Task, B2PartDef>({
    code: 'B2', defs: B2_PARTS, build: buildB2Part, groupLen, ready: isReady, grade, setProgress,
    limited: (t) => t.part === 'listen' || t.kind === 'w-dict' || (t.kind === 's-court' && t.type === 'pick'),
    seconds: (t) => (t.type === 'build' ? t.seconds : null),
  })
  const { state, by, busy, phase, session, partAt, run, index, task, len, answer, setAnswer, checked, got, mistakes, allowed, sound, timeLeft, seconds, outcome, failed, begin } = x
  const [shown, setShown] = useState(() => {
    // подсказка клавиатуры «редкие звуки — в сложных уроках» на рубеже не к месту и закрывает буквы
    try { localStorage.setItem('geo_kb_rare_tip_seen', '1') } catch { /* без хранилища подсказка просто мигнёт */ }
    return false
  })
  const [door, setDoor] = useState(true)
  useEffect(() => {
    if (checked === null) { setShown(false); return }
    const t = setTimeout(() => setShown(true), reducedMotion() ? 0 : REACT_MS)
    return () => clearTimeout(t)
  }, [checked, task?.id])
  const toCourse = () => navigate({ kind: 'course' })
  const exit = () => x.setConfirmExit(true)
  const exitSheet = x.confirmExit && state && <ExitSheet open={by?.open} onStay={() => x.setConfirmExit(false)} onLeave={() => x.leave(toCourse)} />

  if (!state || !by) return <ExamLoading failed={failed} onRetry={x.load} onCourse={toCourse} />
  if (phase === 'unsaved' && session) return <Unsaved busy={busy} onResend={() => void x.closePart(session)} />

  // ───────── Итог экзамена ─────────
  if (phase === 'final' && outcome) {
    if (outcome.passed && door) return <FinaleDoor onDone={() => setDoor(false)} />
    const tasksAll = session?.parts.flatMap((p) => p.tasks) ?? [], marksAll = session?.parts.flatMap((p) => p.tasks.map((_, i) => p.marks[i])) ?? []
    const own = savedNote()
    const ownCard = own && <div className="xa-card"><div className="xa-text-title">твоя заметка в номер</div><LetterShown result={own} compact /></div>
    if (outcome.passed) {
      const byMod = scoreByModule(tasksAll, marksAll)
      const lit = new Set(CAN_DO_B2.map((c) => c.mod).filter((m) => { const s = byMod.get(m); return !s || s[0] / s[1] >= 0.7 }))
      return (
        <div className="xa xa-scroll" data-testid="exam-passed">
          <Confetti />
          <Hero>
            <Bakery />
            <div className="xa-eyebrow">экзамен сдан</div>
            <h1 data-testid="exam-passed-title">У тебя B2</h1>
            <p data-testid="exam-passed-date">Рубеж B2 сдан {state.passedAtUtc ? dateRu(state.passedAtUtc) : 'сегодня'}</p>
          </Hero>
          <div className="xa-page">
            <div className="xa-two">
              <div style={{ background: '#F5B820' }}><b data-testid="exam-score">{by.total} из {state.tasks}</b><span>верных ответов</span></div>
              {outcome.xpEarned > 0 && <div><b style={{ color: '#1B5FB0' }} data-testid="exam-xp">+{outcome.xpEarned}</b><span>опыта</span></div>}
            </div>
            <Skills defs={B2_PARTS} by={by} tags={partTags(by)} />
            {ownCard}
            <CanDo lit={lit} />
            <div className="xa-note" data-testid="exam-last">Это последний рубеж курса. Дальше — живые разговоры.</div>
            <button type="button" className="xa-btn" data-testid="exam-to-course" onClick={toCourse}>К курсу</button>
          </div>
        </div>
      )
    }
    const done = by.parts.filter((p) => p.passed).map((p) => p.id), todo = by.next, onlyTotal = by.parts.every((p) => p.passed)
    const review = modulesToReview(tasksAll, marksAll).filter(hasModule).slice(0, 4)
    return (
      <div className="xa xa-scroll" data-testid="exam-failed">
        <Hero>
          <Bakery night />
          <div className="xa-eyebrow">рубеж b2</div>
          <h1 style={{ fontSize: 26 }} data-testid="exam-failed-title">Собрание перенесли</h1>
          <p data-testid="exam-failed-text">
            {onlyTotal ? `Все четыре части сданы, но в сумме ${by.total} из ${state.tasks}, а нужно ${by.minTotal}. Пересдай часть послабее.`
              : done.length > 0 ? `Дверь так никто и не открыл. Сдано: ${titles(done)}. Осталось: ${titles(todo)}.`
                : `Дверь так никто и не открыл. Чтобы сдать часть, нужно ${by.minPerPart} из ${by.partTasks}.`}
          </p>
        </Hero>
        <div className="xa-page">
          <Skills defs={B2_PARTS} by={by} />
          {done.length > 0 && <div className="xa-note" data-testid="exam-kept-note">Сданные части хранятся {by.keepDays} дней. Задания будут другие.</div>}
          {ownCard}
          {review.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} data-testid="exam-review">
              <div className="mn-eyebrow">что повторить</div>
              {review.map((id) => <button key={id} type="button" className="xa-review" data-testid={`exam-review-${id}`} onClick={() => onReview(id)}>«{modTitle(id)}»<span>к урокам</span></button>)}
            </div>
          )}
          {state.attemptsLeft > 0 ? (
            <>
              <button type="button" className="xa-btn ruby" data-testid="exam-retry" disabled={busy} onClick={() => void begin()}>Пересдать: {todo.map(partTitle).join(', ')}</button>
              <div className="xa-hint" style={{ textAlign: 'center', marginTop: -6 }} data-testid="exam-attempts-note">Сегодня осталась {attemptsRu(state.attemptsLeft)}.</div>
            </>
          ) : <div className="xa-note" data-testid="exam-attempts-note">На сегодня попытки кончились. Следующая откроется {whenRu(state.nextAttemptAtUtc)}.</div>}
          <button type="button" className="xa-link" data-testid="exam-to-course" onClick={toCourse}>К курсу</button>
        </div>
      </div>
    )
  }

  // ───────── Перед частью ─────────
  if (phase === 'part' && run && session) {
    const resumed = run.marks.length > 0
    const how = { listen: 'каждый голос можно включить два раза', read: 'без звука и без перевода', write: 'набираешь сам, на грузинской клавиатуре', speak: `собери из плиток или набери сам, ${SPEAK_SECONDS} секунд на фразу` }[run.def.id]
    return (
      <div className="xa xa-fit" data-testid="exam-part-intro" data-part={run.def.id}>
        <div style={{ background: '#0E3F7D', paddingTop: 'var(--safe-t)' }}><div className="mn-kilim" /></div>
        <Cover part={run.def.id} />
        <div className="xa-mid">
          <div className="xa-eyebrow" style={{ color: '#E01A3C' }}>часть {B2_PARTS.findIndex((p) => p.id === run.def.id) + 1} из {B2_PARTS.length} · {run.def.time}, {run.def.place}</div>
          <div className="xa-title" data-testid="exam-part-title">{run.def.title}</div>
          <div className="xa-lead">{run.def.story}</div>
          <div className="xa-facts"><div><b>{resumed ? `Продолжаем с задания ${run.marks.length + 1} из ${run.tasks.length}` : `Нужно ${by.minPerPart} верных из ${run.tasks.length}`}</b><span>{how}</span></div></div>
        </div>
        <div className="xa-foot">
          <button type="button" className="xa-btn ruby" data-testid="exam-part-go" onClick={() => { void unlockAudio(); x.setPhase('task') }}>{resumed ? 'Продолжить' : 'Поехали'}</button>
          <button type="button" className="xa-link" data-testid="exam-exit" onClick={exit}>Прерваться</button>
        </div>
        {exitSheet}
      </div>
    )
  }

  // ───────── Между частями ─────────
  if (phase === 'between' && session) {
    const just = session.parts[partAt], score = just.marks.filter(Boolean).length, ok = score >= by.minPerPart, upcoming = session.parts.find((p) => !p.done)
    return (
      <div className="xa xa-fit" data-testid="exam-part-end" data-part={just.def.id} data-passed={ok ? '1' : '0'}>
        <div style={{ background: '#0E3F7D', paddingTop: 'var(--safe-t)' }}><div className="mn-kilim" /></div>
        {upcoming && <Cover part={upcoming.def.id} />}
        <div className="xa-mid">
          <div className="xb-ring-row">
            <Ring score={score} total={by.partTasks} ok={ok} />
            <div>
              <div className="xa-title" style={{ fontSize: 22 }} data-testid="exam-part-score">{just.def.title}: {score} из {by.partTasks}</div>
              <div className="xa-lead" data-testid="exam-part-verdict">{ok ? 'Часть сдана.' : `Нужно ${by.minPerPart}. Эту часть можно пересдать отдельно.`}</div>
            </div>
          </div>
          <Skills defs={B2_PARTS} by={by} session={session} />
        </div>
        <div className="xa-foot">
          <button type="button" className="xa-btn" data-testid="exam-part-next" onClick={x.nextPart}>Дальше: «{upcoming?.def.title}»</button>
          <button type="button" className="xa-link" data-testid="exam-exit" onClick={exit}>Продолжить позже</button>
        </div>
        {exitSheet}
      </div>
    )
  }

  // ───────── Идёт задание ─────────
  if (phase === 'task' && task && run) {
    const v = { answer, setAnswer, checked: checked !== null, right: checked === true, got, sound }
    // суд идёт четыре задания подряд: голуби за тебя — по выигранным шагам
    const wins = task.kind === 's-court' ? run.marks.slice(run.tasks.findIndex((t) => t.kind === 's-court')).filter(Boolean).length : 0
    return (
      <div className="xa xa-fit xb-run xc-run" data-testid="exam-run" data-part={task.part} data-kind={task.kind} data-type={task.type} data-index={index}>
        <RunHead label={`${run.def.time} · ${run.def.place}`} title={run.def.title} index={index} len={len} marks={run.marks} total={run.tasks.length} allowed={allowed} mistakes={mistakes} onExit={exit} calm />
        <div className={`xa-body xb-body xc-body k-${task.kind}`} key={task.id} data-testid="exam-body">
          <div className="xa-kind" data-testid="exam-kind">{B2_KIND_TITLES[task.kind]}{len > 1 ? ` · ${len} отметки` : ''}</div>
          <h2 className="xa-prompt" data-testid="exam-prompt">{task.prompt}</h2>
          {timeLeft !== null && seconds !== null && <Timer left={timeLeft} seconds={seconds} />}
          {task.kind === 'l-chain' && <ChainView task={task} {...v} />}
          {task.kind === 'l-radio' && <RadioView task={task} {...v} />}
          {task.kind === 'l-saw' && <SawView task={task} {...v} />}
          {task.kind === 'l-bluff' && <BluffView task={task} {...v} />}
          {task.kind === 'l-map' && <MapView task={task} {...v} />}
          {task.kind === 'r-pencil' && <PencilView task={task} {...v} />}
          {task.kind === 'r-lineup' && <LineupView task={task} {...v} />}
          {task.kind === 'r-street' && <StreetView task={task} {...v} />}
          {task.kind === 'r-fold' && <FoldView task={task} {...v} />}
          {task.kind === 'r-torn' && <TornView task={task} {...v} />}
          {task.type === 'type' && <WordView task={task} {...v} />}
          {task.type === 'fix' && <FixView task={task} {...v} />}
          {task.type === 'note' && <NoteView task={task} {...v} />}
          {task.type === 'tower' && <TowerView task={task} {...v} />}
          {task.type === 'build' && <SayView task={task} wins={wins} {...v} />}
          {task.kind === 's-court' && task.type === 'pick' && <EvidenceView task={task} wins={wins} {...v} />}
        </div>
        <div className="xa-foot">
          <button type="button" className="xa-btn" disabled={!isReady(task, answer) || checked !== null} data-testid="exam-check" onClick={() => x.check()}>{task.type === 'note' ? 'В печать' : 'Проверить'}</button>
        </div>
        {checked !== null && shown && (
          <div className={`xa-fb xc-fb ${checked ? '' : 'bad'}`} data-testid="exam-feedback" data-right={checked ? '1' : '0'} role="status">
            <Verdict task={task} answer={answer} right={checked} timeUp={x.timeUp} got={got} />
            {!checked && mistakes > allowed && <div className="end" data-testid="exam-part-lost">Пятая ошибка: часть «{run.def.title}» закончена. Экзамен идёт дальше.</div>}
            <button type="button" className="xa-btn" disabled={busy} data-testid="exam-next" onClick={x.next}>{busy ? 'Считаю…' : run.done ? 'К итогу части' : 'Дальше'}</button>
          </div>
        )}
        {exitSheet}
      </div>
    )
  }

  // ───────── Карточка экзамена ─────────
  const passed = state.passedAtUtc !== null, open = by.open, openPart = open?.parts.find((p) => !p.done)
  const kept = by.parts.some((p) => p.best !== null), retake = !passed && !open && kept, noAttempts = !passed && !open && state.attemptsLeft <= 0
  return (
    <div className="xa xa-scroll" data-testid="exam-intro">
      <Hero onBack={toCourse}>
        <Bakery night={noAttempts} />
        <div className="xa-eyebrow">рубеж b2</div>
        <h1>Ключ от пекарни</h1>
        <p>{passed ? <span data-testid="exam-passed-date">Сдан {dateRu(state.passedAtUtc!)}</span> : 'Сегодня открывается пекарня. Бомбора потерял ключ, и весь город ищет его: один день, от утра до ночи.'}</p>
      </Hero>
      <div className="xa-page">
        {passed ? (
          <>
            <CanDo />
            <div className="xa-note" data-testid="exam-last">Это последний рубеж курса. Дальше — живые разговоры.</div>
            <button type="button" className="xa-btn" data-testid="exam-to-course" onClick={toCourse}>К курсу</button>
          </>
        ) : (
          <>
            {kept || open ? <Skills defs={B2_PARTS} by={by} session={open ? x.sessionOf(open, false) : null} /> : (
              <div className="xa-facts" data-testid="exam-rules">
                {B2_PARTS.map((p) => <div key={p.id} className="xc-when"><b>{p.time}</b><b>{p.title}</b><span>{p.about}</span></div>)}
                <div><b>Четыре части по {by.partTasks} заданий</b><span>в каждой нужно {by.minPerPart} верных, всего {by.minTotal}</span></div>
                <div><b>35–45 минут, нужен звук</b><span>между частями можно уйти: сутки всё хранится</span></div>
              </div>
            )}
            {open && openPart ? (
              <>
                <div className="xa-note" data-testid="exam-open-note">Попытка не закончена: часть «{partTitle(openPart.id)}», задание {Math.min(openPart.marks.length + 1, by.partTasks)} из {by.partTasks}. Продолжить можно {untilRu(open.resumeUntilUtc)}.</div>
                <button type="button" className="xa-btn ruby" data-testid="exam-start" disabled={busy} onClick={() => void begin()}>{busy ? 'Готовлю задания…' : 'Продолжить'}</button>
              </>
            ) : noAttempts ? (
              <>
                <div className="xa-note" data-testid="exam-no-attempts">На сегодня попытки кончились. Следующая откроется {whenRu(state.nextAttemptAtUtc)}.{kept ? ` Осталось пересдать: ${titles(by.next)}.` : ''}</div>
                <button type="button" className="xa-btn" data-testid="exam-to-course" onClick={toCourse}>К курсу</button>
              </>
            ) : (
              <>
                {retake ? <div className="xa-note" data-testid="exam-kept-note">Сданные части хранятся {by.keepDays} дней. Осталось пересдать: {titles(by.next)}.</div>
                  : <p className="xa-hint" style={{ fontSize: 14 }}>Уроки проходить не обязательно: знаешь — сдавай. Сдашь — станции до рубежа отметятся пройденными.</p>}
                <button type="button" className="xa-btn ruby" data-testid="exam-start" disabled={busy} onClick={() => void begin()}>{busy ? 'Готовлю задания…' : retake ? `Пересдать: ${by.next.map(partTitle).join(', ')}` : 'Начать'}</button>
                <div className="xa-hint" style={{ textAlign: 'center', marginTop: -6 }} data-testid="exam-attempts-left">Сегодня: {attemptsRu(state.attemptsLeft)} из {state.attemptsPerDay}. Попытка тратится, когда нажмёшь «{retake ? 'Пересдать' : 'Начать'}».</div>
                {failed && <div className="xa-hint" style={{ textAlign: 'center', color: '#E01A3C', fontWeight: 800 }}>Не получилось начать. Проверь соединение и нажми ещё раз.</div>}
              </>
            )}
          </>
        )}
        {x.dev && <DevRow onAct={(a) => void x.devAct(a)} />}
      </div>
    </div>
  )
}
