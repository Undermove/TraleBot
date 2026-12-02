import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Screen } from '../types'
import { PRO_MODULE_IDS } from '../types'
import ProBadge from '../components/ProBadge'
import { appEvents } from '../analytics/appEvents'
import { MODULE_ACCENTS, MODULE_ICONS } from './moduleMeta'
import { MODULE_PROMISES, lessonsWord, pct, type CourseState, type LevelState, type ModuleState, type StepState } from './levels'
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
                : l.done ? <>{pct(l.done, l.total)}%<small>ещё {lessonsWord(l.total - l.done)}</small></>
                : <small>{lessonsWord(l.total)}</small>}
            </span>
            <span className="cl-track"><i data-w={`${pct(l.done, l.total)}%`} /></span>
          </button>
          <div className="cl-body">
            {l.steps.map((s) => (
              <StepBlock key={s.def.code} step={s} nextId={course.nextModuleId} hasAccess={hasAccess}
                onOpen={openModule} onStep={() => { appEvents.tap(`step-${s.def.code}`); setSheet({ kind: 'step', step: s }) }} />
            ))}
          </div>
        </section>
      ))}
      <div className="cl-end">Уровни — примерный ориентир по общей шкале, а не сертификат.</div>
      {sheet && (
        <Sheet onClose={() => setSheet(null)}>
          {sheet.kind === 'level'
            ? <LevelSheet level={sheet.level} current={course.current} />
            : <StepSheet step={sheet.step} onContinue={(m) => { setSheet(null); openModule(m) }} />}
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
      <span className="cl-rt">{s.status === 'done' ? `✓ ${s.def.code}` : s.status === 'soon' ? 'скоро' : `${s.done}/${s.total}`} <Chev /></span>
      <span className="cl-rule" />
    </button>
  )
  if (s.status === 'done') {
    return <>{head}<div className="cl-collapsed"><Tick /><span>{s.modules.map((m) => m.module.title).join(', ')} · пройдено</span></div></>
  }
  if (s.status === 'soon') {
    return <>{head}<div className="cl-group cl-flat"><div className="cl-coming"><span className="cl-ic grey">{s.def.code.slice(-1)}</span><span><b>{s.def.soon?.title ?? s.def.title}</b>{s.def.soon?.promise ?? 'Новая ступень'}</span></div></div></>
  }
  return (
    <>
      {head}
      <div className="cl-group">
        {s.modules.map((m) => {
          const id = m.module.id
          const locked = !hasAccess && PRO_MODULE_IDS.has(id)
          const done = m.done >= m.total
          const next = id === nextId
          return (
            <button type="button" key={id} className={`cl-row${next ? ' cl-next' : ''}`} data-testid={`module-tile-${id}`} onClick={() => onOpen(m)}>
              <span className={`cl-ic ${done ? 'cl-done' : accentOf(id)}${locked ? ' cl-locked' : ''}`}>{MODULE_ICONS[id] ?? m.module.title[0]}</span>
              <span className="cl-tx"><b>{m.module.title}</b><span>{MODULE_PROMISES[id] ?? m.module.description}</span></span>
              {locked ? <ProBadge /> : <Ring done={m.done} total={m.total} accent={accentOf(id)} />}
              {next && !locked && <span className="cl-go">Продолжить · урок {m.done + 1}</span>}
            </button>
          )
        })}
        {s.def.soon && (
          <div className="cl-row" aria-disabled="true">
            <span className="cl-ic grey">{s.def.code.slice(-1)}</span>
            <span className="cl-tx"><b style={{ color: '#7A6B52' }}>{s.def.soon.title}</b><span>{s.def.soon.promise}</span></span>
            <span className="cl-pill">скоро</span>
          </div>
        )}
      </div>
    </>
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
  const rest = l.steps.flatMap((s) => s.modules).filter((m) => m.done < m.total)
  return (
    <>
      <div className="cl-sh-h"><span className="cl-badge">{l.def.code}</span><div><h4>{l.def.name}</h4><small>{l.def.can}</small></div></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Bar value={pct(l.done, l.total)} accent={l.def.accent === 'navy' ? '' : 'navy'} />
        <div className="cl-left">
          {l.achieved ? <>Уровень <b>{l.def.code}</b> пройден</>
            : l.done ? <><b>{pct(l.done, l.total)}%</b> пройдено · ещё <b>{lessonsWord(left)}</b> до уровня {l.def.code}</>
            : <>Всего {lessonsWord(l.total)}, плюс новые ступени по мере выхода</>}
        </div>
      </div>
      <div className="cl-lad" data-testid="level-ladder">
        {l.steps.map((s) => (
          <div key={s.def.code} className={`cl-r ${s.status}`}>
            <span className="cl-dot">{s.status === 'done' ? '✓' : s.def.code.slice(-1)}</span>
            <div className="cl-tx"><b>{s.def.code} · {s.def.title}</b><span>{s.def.learn[0]}</span>
              {s === current && <em>Ты здесь · {s.done}/{s.total}</em>}
              {s.status === 'soon' && <em style={{ color: '#7A6B52' }}>скоро</em>}
            </div>
          </div>
        ))}
        <div className="cl-r cl-goal"><span className="cl-dot">{l.def.code}</span><div className="cl-tx"><b>Уровень {l.def.code}</b><span>{l.def.can}</span></div></div>
      </div>
      {can.length > 0 && (
        <div className="cl-box"><h5>Уже умеешь</h5><ul>{can.map((x) => <li key={x}><Tick /><span>{x}</span></li>)}</ul></div>
      )}
      {rest.length > 0 && (
        <div className="cl-box"><h5>Осталось до {l.def.code}</h5><div className="cl-mini">
          {rest.map((m) => (
            <div className="cl-m" key={m.module.id}><span>{m.module.title}</span><Bar value={pct(m.done, m.total)} accent={accentOf(m.module.id) === 'ruby' ? 'ruby' : 'navy'} /><small>{m.total - m.done} ур.</small></div>
          ))}
        </div></div>
      )}
      <div className="cl-disc">Уровни — примерный ориентир по общей шкале (A1, A2, B1), а не сертификат.</div>
    </>
  )
}

function StepSheet({ step: s, onContinue }: { step: StepState; onContinue: (m: ModuleState) => void }) {
  const l = s.level
  const next = s.modules.find((m) => m.done > 0 && m.done < m.total) ?? s.modules.find((m) => m.done < m.total)
  const done = s.status === 'done'
  return (
    <>
      <div className="cl-sh-h"><span className="cl-badge" style={{ fontSize: 15 }}>{s.def.code}</span><div><h4>{s.def.title}</h4><small>ступень уровня {l.code} · {s.status === 'soon' ? 'скоро' : `${s.done} из ${lessonsWord(s.total)}`}</small></div></div>
      <div className="cl-becomes" data-testid="step-becomes">
        <span className="cl-medal">{s.isLast ? l.code : s.def.code}</span>
        <span>{done ? 'Пройдено: ' : 'Пройдёшь — '}{s.isLast ? <>{done ? 'это ' : 'и будет '}<b>уровень {l.code}</b></> : <>{done ? 'ты ' : 'станешь '}<b>{s.def.code} · {s.def.title}</b></>}</span>
      </div>
      <div className="cl-box"><h5>{done ? 'Ты уже умеешь' : 'Научишься'}</h5><ul>{s.def.learn.map((x) => <li key={x}>{done ? <Tick /> : <Todo />}<span>{x}</span></li>)}</ul></div>
      {s.def.say && <div className="cl-say"><b>{s.def.say[0]}</b><span>{s.def.say[1]}</span></div>}
      {s.modules.length > 0 && (
        <div className="cl-box"><h5>Модули ступени</h5><div className="cl-mini">
          {s.modules.map((m) => (
            <div className="cl-m" key={m.module.id}><span>{m.module.title}</span><Bar value={pct(m.done, m.total)} accent={accentOf(m.module.id) === 'ruby' ? 'ruby' : 'navy'} /><small>{m.done >= m.total ? '✓' : `${m.done}/${m.total}`}</small></div>
          ))}
        </div></div>
      )}
      {next && <button type="button" className="cl-cta" data-testid="step-continue" onClick={() => onContinue(next)}>Продолжить: {next.module.title}{next.done > 0 ? `, урок ${next.done + 1}` : ''}</button>}
    </>
  )
}
