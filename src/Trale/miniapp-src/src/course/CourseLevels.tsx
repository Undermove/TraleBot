import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { skillsLine } from './skills'
import type { Screen } from '../types'
import { PRO_MODULE_IDS } from '../types'
import ProBadge from '../components/ProBadge'
import { appEvents } from '../analytics/appEvents'
import { MODULE_ACCENTS, MODULE_ICONS } from './moduleMeta'
import { MODULE_PROMISES, lessonsWord, levelHasExam, pct, type CourseState, type LevelState, type ModuleState, type StepState } from './levels'
import './course.css'

interface Props {
  course: CourseState
  hasAccess: boolean
  navigate: (s: Screen) => void
  onPaywall: () => void
}

const Chev = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
)
export const Tick = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#F5B820" stroke="#15100A" strokeWidth="2.2" /><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#15100A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
)
const Todo = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="#7A6B52" strokeWidth="2.2" strokeDasharray="3 3" /></svg>
)

function Ring({ done, total, accent }: { done: number; total: number; accent: string }) {
  const r = 14, c = 2 * Math.PI * r, f = total ? done / total : 0
  const col = f >= 1 ? '#C68F10' : accent === 'ruby' ? '#E01A3C' : '#1B5FB0'
  return (
    <div className="cl-ring">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <circle cx="17" cy="17" r={r} fill="none" stroke="#E8DEC5" strokeWidth="3.5" />
        <circle className="fg" cx="17" cy="17" r={r} fill="none" stroke={col} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${c * f} ${c}`} transform="rotate(-90 17 17)" />
      </svg>
      <small>{f >= 1 ? '✓' : `${done}/${total}`}</small>
    </div>
  )
}

const accentOf = (id: string) => MODULE_ACCENTS[id] ?? 'navy'
const bandClass = (l: LevelState) => l.def.accent

export default function CourseLevels({ course, hasAccess, navigate, onPaywall }: Props) {
  const [sheet, setSheet] = useState<{ kind: 'level'; level: LevelState } | { kind: 'step'; step: StepState } | null>(null)
  const root = useRef<HTMLDivElement>(null)

  // Полоса уровня прилипает под шапкой экрана и сжимается; прогресс и линии ступеней дорисовываются при появлении.
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const header = document.querySelector('[data-app-header]') as HTMLElement | null
    const setTop = () => el.style.setProperty('--cl-top', `${header?.offsetHeight ?? 0}px`)
    setTop()
    const ro = header ? new ResizeObserver(setTop) : null
    if (header) ro!.observe(header)
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.add('cl-in')
      const i = e.target.querySelector<HTMLElement>('.cl-track i')
      if (i) i.style.width = i.dataset.w ?? '0'
      io.unobserve(e.target)
    }), { threshold: 0.3 })
    el.querySelectorAll('.cl-band, .cl-div').forEach((x) => io.observe(x))
    const onScroll = () => {
      const top = header?.offsetHeight ?? 0
      el.querySelectorAll<HTMLElement>('.cl-band').forEach((b) => {
        const sec = b.parentElement!.getBoundingClientRect()
        b.classList.toggle('cl-stuck', sec.top < top - 1 && sec.bottom > top + 60)
      })
    }
    document.addEventListener('scroll', onScroll, { passive: true, capture: true })
    onScroll()
    return () => { io.disconnect(); ro?.disconnect(); document.removeEventListener('scroll', onScroll, { capture: true }) }
  }, [])

  const openModule = (m: ModuleState) => {
    appEvents.tap(`module-${m.module.id}`.slice(0, 32))
    if (!hasAccess && PRO_MODULE_IDS.has(m.module.id)) onPaywall()
    else navigate({ kind: 'module', moduleId: m.module.id })
  }

  return (
    <div ref={root} data-testid="course-levels">
      {course.levels.map((l) => (
        <section key={l.def.code}>
          <button
            type="button"
            className={`cl-band ${bandClass(l)}`}
            data-testid={`level-${l.def.code.toLowerCase()}`}
            onClick={() => { appEvents.tap(`level-${l.def.code}`); setSheet({ kind: 'level', level: l }) }}
          >
            <span className="cl-lv">{l.def.code}</span>
            <span className="cl-nm"><b>{l.def.name}</b><span>{l.def.can}</span></span>
            <span className="cl-pc">
              {l.achieved ? <>✓<small>уровень пройден</small></>
                : l.awaitsExam ? <small data-testid={`level-awaits-exam-${l.def.code}`}>{l.examOpen ? <>ступени пройдены —<br />сдай рубеж</> : 'ступени пройдены'}</small>
                : l.done ? <>{pct(l.done, l.total)}%<small>ещё {lessonsWord(l.total - l.done)}</small></>
                : <small>{lessonsWord(l.total)}</small>}
            </span>
            <span className="cl-track"><i data-w={`${pct(l.done, l.total)}%`} /></span>
          </button>
          <div className="cl-body">
            {/* «По рубежу» — один раз на уровень; у модулей ниже просто галочки. */}
            {l.steps.some((s) => s.modules.some((m) => m.byExam)) && (
              <div className="cl-note" data-testid={`level-by-exam-${l.def.code}`}>Пройдено по рубежу {l.def.code}. Уроки открыты — можно пройти любой.</div>
            )}
            {l.steps.map((s) => (
              <StepBlock key={s.def.code} step={s} nextId={course.nextModuleId} hasAccess={hasAccess}
                onOpen={openModule} onStep={() => { appEvents.tap(`step-${s.def.code}`); setSheet({ kind: 'step', step: s }) }} />
            ))}
            {/* Рубеж стоит на границе уровней: после последней ступени своего уровня. Открыт всегда, без условий. */}
            {(l.def.code === 'A1' || l.def.code === 'A2' || l.def.code === 'B1') && l.examOpen && (
              <ExamCard code={l.def.code} passedAt={course.passedExams[l.def.code] ?? null}
                onOpen={() => { const code = l.def.code as 'A1' | 'A2' | 'B1'; appEvents.tap(`exam-${code.toLowerCase()}`); navigate({ kind: 'exam', code }) }} />
            )}
          </div>
        </section>
      ))}
      <div className="cl-end">Уровни — примерный ориентир по общей шкале, а не сертификат.</div>
      {sheet && (
        <Sheet onClose={() => setSheet(null)}>
          {sheet.kind === 'level'
            ? <LevelSheet level={sheet.level} current={course.current} />
            : <StepSheet step={sheet.step} examOpen={course.levels.some((l) => l.def === sheet.step.level && l.examOpen)} onOpen={(m) => { setSheet(null); openModule(m) }} />}
        </Sheet>
      )}
    </div>
  )
}

function StepBlock({ step: s, nextId, hasAccess, onOpen, onStep }: { step: StepState; nextId: string | null; hasAccess: boolean; onOpen: (m: ModuleState) => void; onStep: () => void }) {
  const head = (
    <button type="button" className={`cl-div cl-${s.status}`} data-testid={`step-${s.def.title}`} onClick={onStep}>
      <span className="cl-no">{s.def.code.split('.')[1]}</span>
      <span className="cl-tt"><b>{s.def.title}</b><span>{s.def.learn[0]}</span></span>
      <span className="cl-rt">{s.status === 'done' ? `✓ ${s.def.code}` : s.status === 'empty' ? '' : `${s.done}/${s.total}`} <Chev /></span>
      <span className="cl-rule" />
    </button>
  )
  const row = (m: ModuleState) => {
    const id = m.module.id
    const locked = !hasAccess && PRO_MODULE_IDS.has(id)
    const done = m.done >= m.total
    const next = id === nextId
    return (
      <button type="button" key={id} className={`cl-row${next ? ' cl-next' : ''}`} data-testid={`module-tile-${id}`} onClick={() => onOpen(m)}>
        <span className={`cl-ic ${done ? 'cl-done' : accentOf(id)}${locked ? ' cl-locked' : ''}`}>{MODULE_ICONS[id] ?? m.module.title[0]}</span>
        <span className="cl-tx"><b>{m.module.title}</b><span>{skillsLine(id) ?? MODULE_PROMISES[id] ?? m.module.description}</span></span>
        {m.byExam ? <span className="cl-exam" data-testid={`module-by-exam-${id}`} aria-label="пройден по рубежу"><Tick /></span>
          : locked ? <ProBadge /> : <Ring done={m.done} total={m.total} accent={accentOf(id)} />}
        {next && !locked && <span className="cl-go">Продолжить · урок {m.done + 1}</span>}
      </button>
    )
  }
  const counted = s.modules.filter((m) => m.counted)
  // Прежние модули на тему ступени: в её счёт не идут, но открыты всегда — и когда ступень уже пройдена.
  const extra = s.modules.filter((m) => !m.counted)
  const more = extra.length > 0 && <div className="cl-more" data-testid={`step-more-${s.def.code}`}>ещё по теме</div>
  if (s.status === 'done') {
    // Закрытая рубежом ступень не сворачивается: её уроки человек не проходил и может захотеть пройти.
    const byExam = counted.some((m) => m.byExam)
    return (
      <>
        {head}
        {byExam ? <div className="cl-group">{counted.map(row)}</div> : (
          <button type="button" className="cl-collapsed" data-testid={`step-done-${s.def.code}`} onClick={onStep}>
            <Tick /><span>{counted.map((m) => m.module.title).join(', ')} · пройдено</span>
          </button>
        )}
        {extra.length > 0 && <>{more}<div className="cl-group">{extra.map(row)}</div></>}
      </>
    )
  }
  // Ступень без модулей: только заголовок, без пометок и без строк.
  if (s.status === 'empty') return head
  return (
    <>
      {head}
      <div className="cl-group">
        {counted.map(row)}
      </div>
      {extra.length > 0 && <>{more}<div className="cl-group">{extra.map(row)}</div></>}
    </>
  )
}

/** Одна строка о рубеже на его карточке. */
const EXAM_LINE: Record<string, string> = {
  A1: 'экзамен по всему, что выше · 30 заданий',
  A2: 'слушаю, читаю, пишу, говорю · 56 заданий',
  B1: 'неделя у Нино в деревне · 60 заданий',
}

/** Карточка экзамена-рубежа — та же, что стояла в прежнем списке курса после «Моего дня». */
function ExamCard({ code, passedAt, onOpen }: { code: string; passedAt: string | null; onOpen: () => void }) {
  return (
    <div className="px-5 pt-6">
      <button type="button" data-testid={`exam-card-${code}`} onClick={onOpen}
        className="jewel-pressable w-full rounded-2xl border-[1.5px] border-jewelInk bg-navy-deep px-4 py-3.5 text-left text-cream"
        style={{ boxShadow: '3px 3px 0 #15100A' }}>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-jewelInk bg-gold font-sans text-[15px] font-extrabold text-jewelInk">{code}</div>
          <div className="min-w-0 flex-1">
            <div className="font-sans text-[17px] font-extrabold leading-tight">Рубеж {code}</div>
            <div className="mt-0.5 font-sans text-[12.5px] font-semibold leading-snug text-cream/80" data-testid={`exam-card-${code}-status`}>
              {passedAt
                ? `сдан ${new Date(passedAt).toLocaleDateString('ru-RU')}`
                : EXAM_LINE[code] ?? 'экзамен по всему, что выше'}
            </div>
          </div>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-cream/70">
            <path d="M8 5 L16 12 L8 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </button>
    </div>
  )
}

function Sheet({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <>
      <div className="cl-veil" onClick={onClose} data-testid="course-sheet-veil" />
      <div className="cl-sheet" role="dialog" aria-modal="true" data-testid="course-sheet">
        <div className="cl-grab" />
        <div className="cl-in">{children}</div>
      </div>
    </>
  )
}

function Bar({ value, accent }: { value: number; accent?: string }) {
  const [w, setW] = useState(0)
  useEffect(() => { const id = requestAnimationFrame(() => setW(value)); return () => cancelAnimationFrame(id) }, [value])
  return <div className={`cl-bar ${accent ?? ''}`}><i style={{ width: `${w}%` }} /></div>
}

function LevelSheet({ level: l, current }: { level: LevelState; current: StepState | null }) {
  const left = l.total - l.done
  const can = l.steps.filter((s) => s.status === 'done').flatMap((s) => s.def.learn)
  const rest = l.steps.flatMap((s) => s.modules).filter((m) => m.counted && m.done < m.total)
  return (
    <>
      <div className="cl-sh-h"><span className="cl-badge">{l.def.code}</span><div><h4>{l.def.name}</h4><small>{l.def.can}</small></div></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Bar value={pct(l.done, l.total)} accent={l.def.accent === 'navy' ? '' : 'navy'} />
        <div className="cl-left">
          {l.achieved ? <>Уровень <b>{l.def.code}</b> пройден</>
            : l.awaitsExam ? (l.examOpen ? <>Ступени пройдены — сдай <b>рубеж {l.def.code}</b></> : <>Ступени <b>{l.def.code}</b> пройдены</>)
            : l.done ? <><b>{pct(l.done, l.total)}%</b> пройдено · ещё <b>{lessonsWord(left)}</b>{l.examOpen ? ` до уровня ${l.def.code}` : ''}</>
            : <>Всего {lessonsWord(l.total)}</>}
        </div>
      </div>
      <div className="cl-lad" data-testid="level-ladder">
        {l.steps.map((s) => (
          <div key={s.def.code} className={`cl-r cl-${s.status}`}>
            <span className="cl-dot">{s.status === 'done' ? '✓' : s.def.code.slice(-1)}</span>
            <div className="cl-tx"><b>{s.def.code} · {s.def.title}</b><span>{s.def.learn[0]}</span>
              {s === current && <em>Ты здесь · {s.done}/{s.total}</em>}
            </div>
          </div>
        ))}
        <div className="cl-r cl-goal"><span className="cl-dot">{l.def.code}</span><div className="cl-tx"><b>Уровень {l.def.code}</b><span>{l.def.can}</span>{l.examOpen && !l.achieved && <em>после рубежа {l.def.code}</em>}</div></div>
      </div>
      {can.length > 0 && (
        <div className="cl-box"><h5>Уже умеешь</h5><ul>{can.map((x) => <li key={x}><Tick /><span>{x}</span></li>)}</ul></div>
      )}
      {rest.length > 0 && (
        <div className="cl-box"><h5>{l.examOpen ? `Осталось до ${l.def.code}` : 'Осталось пройти'}</h5><div className="cl-mini">
          {rest.map((m) => (
            <div className="cl-m" key={m.module.id}><span>{m.module.title}</span><Bar value={pct(m.done, m.total)} accent={accentOf(m.module.id) === 'ruby' ? 'ruby' : 'navy'} /><small>{m.total - m.done} ур.</small></div>
          ))}
        </div></div>
      )}
      <div className="cl-disc">Уровни — примерный ориентир по общей шкале (A1, A2, B1, B2), а не сертификат.</div>
    </>
  )
}

function StepSheet({ step: s, examOpen, onOpen }: { step: StepState; examOpen: boolean; onOpen: (m: ModuleState) => void }) {
  const l = s.level
  const pool = s.modules.filter((m) => m.counted)
  const next = pool.find((m) => m.done > 0 && m.done < m.total) ?? pool.find((m) => m.done < m.total)
  const done = s.status === 'done'
  // Последняя ступень обещает уровень, только если уровень даётся ступенями; у уровня с экзаменом — ранг и рубеж.
  const toLevel = s.isLast && !levelHasExam(l.code)
  return (
    <>
      <div className="cl-sh-h"><span className="cl-badge" style={{ fontSize: 15 }}>{s.def.code}</span><div><h4>{s.def.title}</h4><small>ступень уровня {l.code}{s.status === 'empty' ? '' : ` · ${s.done} из ${lessonsWord(s.total)}`}</small></div></div>
      {s.status !== 'empty' && (
        <div className="cl-becomes" data-testid="step-becomes">
          <span className="cl-medal">{toLevel ? l.code : s.def.code}</span>
          <span>{done ? 'Пройдено: ' : 'Пройдёшь — '}{toLevel ? <>{done ? 'это ' : 'и будет '}<b>уровень {l.code}</b></> : <>{done ? 'ты ' : 'станешь '}<b>{s.def.code} · {s.def.title}</b>{s.isLast && !done && examOpen ? <>, дальше рубеж {l.code}</> : null}</>}</span>
        </div>
      )}
      <div className="cl-box"><h5>{done ? 'Ты уже умеешь' : 'Научишься'}</h5><ul>{s.def.learn.map((x) => <li key={x}>{done ? <Tick /> : <Todo />}<span>{x}</span></li>)}</ul></div>
      {s.def.say && <div className="cl-say"><b>{s.def.say[0]}</b><span>{s.def.say[1]}</span></div>}
      {/* Любой модуль ступени открывается отсюда — и пройденный, и закрытый рубежом. Свои модули отдельно от прежних. */}
      {[{ key: 'own', title: 'Модули ступени', list: s.modules.filter((m) => m.counted) }, { key: 'more', title: 'Ещё по теме', list: s.modules.filter((m) => !m.counted) }].filter((g) => g.list.length > 0).map((g) => (
        <div className="cl-box" key={g.key} data-testid={`sheet-modules-${g.key}`}><h5>{g.title}</h5><div className="cl-mini">
          {g.list.map((m) => (
            <button type="button" className="cl-m" key={m.module.id} data-testid={`sheet-module-${m.module.id}`} onClick={() => onOpen(m)}>
              <span>{m.module.title}</span><Bar value={pct(m.done, m.total)} accent={accentOf(m.module.id) === 'ruby' ? 'ruby' : 'navy'} />
              <small>{m.done >= m.total ? '✓' : `${m.done}/${m.total}`}</small><Chev />
            </button>
          ))}
        </div></div>
      ))}
      {next && <button type="button" className="cl-cta" data-testid="step-continue" onClick={() => onOpen(next)}>Продолжить: {next.module.title}{next.done > 0 ? `, урок ${next.done + 1}` : ''}</button>}
    </>
  )
}
