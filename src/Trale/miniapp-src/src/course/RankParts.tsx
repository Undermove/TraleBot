import { useEffect, useRef, useState } from 'react'
import { appEvents } from '../analytics/appEvents'
import { LEVELS, lessonsWord, levelHasExam, pct, readSeenRank, writeSeenRank, type CourseState } from './levels'
import './course.css'

/** Печать с рангом — в профиле. Тап ведёт в «Курс». */
export function RankCard({ course, onOpen }: { course: CourseState; onOpen: () => void }) {
  const { rank, current } = course
  const lvl = current ? course.levels.find((l) => l.def === current.level) : null
  const fill = current ? pct(current.done, current.total) : 100
  const awaits = course.levels.find((l) => l.awaitsExam && l.examOpen)
  // рубеж закрыт: только факт, без приглашения. Пройдено вообще всё — хватает «Все ступени пройдены.»
  const quiet = current ? course.levels.find((l) => l.awaitsExam && !l.examOpen) : undefined
  return (
    <button type="button" className="jewel-tile cl-rank mb-3" data-testid="profile-rank" onClick={() => { appEvents.tap('profile-rank'); onOpen() }}>
      <span className={`cl-seal${rank ? '' : ' cl-none'}`} style={{ background: `conic-gradient(#F5B820 0 ${fill}%, #E8DEC5 0)` }}>
        <span>{rank?.code ?? '—'}</span>
      </span>
      <span className="relative z-[1] min-w-0">
        <b>{rank ? `${rank.code} · ${rank.title}` : 'Пока без ранга'}</b>
        <small>
          {current
            ? <>Следующий ранг {current.def.code} · {current.def.title}: ещё {lessonsWord(current.total - current.done)}.{lvl && !lvl.achieved && lvl.examOpen ? <> До уровня {lvl.def.code}: {lessonsWord(lvl.total - lvl.done)}.</> : null}</>
            : 'Все ступени пройдены.'}
          {awaits && <span data-testid="profile-rank-exam"> Ступени {awaits.def.code} пройдены — сдай рубеж {awaits.def.code}.</span>}
          {quiet && <span data-testid="profile-rank-steps"> Ступени {quiet.def.code} пройдены.</span>}
        </small>
      </span>
    </button>
  )
}

/**
 * Ранг на «Сегодня» — маленькая печать в ряду счётчиков: кольцо — сколько пройдено до следующей ступени,
 * внутри её код. Тап — в «Курс».
 */
export function TowardRank({ course, onOpen }: { course: CourseState; onOpen: () => void }) {
  const s = course.current
  if (!s) return null
  const left = `До ${s.def.code} · ${s.def.title} — ещё ${lessonsWord(s.total - s.done)}`
  return (
    <button type="button" className="cl-toward" data-testid="today-toward-rank" aria-label={left} title={left}
      onClick={() => { appEvents.tap('today-rank'); onOpen() }}>
      <span className="cl-toward-seal" style={{ background: `conic-gradient(#F5B820 0 ${pct(s.done, s.total)}%, #E8DEC5 0)` }}>
        <span>{s.def.code}</span>
      </span>
      <span className="sr-only">{left}</span>
    </button>
  )
}

const ORDER = LEVELS.flatMap((l) => [...l.steps.map((s) => s.code), l.code])

/**
 * Праздник нового ранга: один раз, когда ранг вырос. При самом первом запуске
 * текущий ранг просто запоминаем — не салютуем тому, что было пройдено до этой версии.
 */
export function RankUp({ course, onNext, onExam }: { course: CourseState; onNext: () => void; onExam: (code: string) => void }) {
  const [show, setShow] = useState(false)
  const rank = course.rank
  useEffect(() => {
    if (!rank) return
    const seen = readSeenRank()
    if (seen === undefined) return
    if (seen === null) { writeSeenRank(rank.code); return }
    // Уровень с экзаменом получают рубежом: свой праздник («У тебя A1») уже был на экране экзамена — второй не нужен.
    if (levelHasExam(rank.code)) { if (ORDER.indexOf(rank.code) > ORDER.indexOf(seen)) writeSeenRank(rank.code); return }
    if (ORDER.indexOf(rank.code) > ORDER.indexOf(seen)) { writeSeenRank(rank.code); setShow(true); appEvents.tap(`rank-up-${rank.code}`) }
  }, [rank?.code]) // eslint-disable-line react-hooks/exhaustive-deps

  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!show || !cv.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = cv.current, r = c.getBoundingClientRect()
    c.width = r.width * 2; c.height = r.height * 2
    const g = c.getContext('2d')
    if (!g) return
    const cols = ['#F5B820', '#E01A3C', '#FBF6EC']
    const P = Array.from({ length: 140 }, () => ({ x: c.width / 2, y: c.height * 0.34, vx: (Math.random() - 0.5) * 34, vy: -Math.random() * 30 - 8, a: Math.random() * 6.3, va: (Math.random() - 0.5) * 0.4, s: 8 + Math.random() * 10, c: cols[(Math.random() * 3) | 0] }))
    let n = 0, id = 0
    const t0 = setTimeout(function tick() {
      g.clearRect(0, 0, c.width, c.height)
      for (const p of P) {
        p.vy += 0.9; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va
        g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.strokeStyle = '#15100A'; g.lineWidth = 2
        g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.strokeRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore()
      }
      if (n++ < 160) id = requestAnimationFrame(tick as unknown as FrameRequestCallback)
    }, 350)
    return () => { clearTimeout(t0); cancelAnimationFrame(id) }
  }, [show])

  if (!show || !rank) return null
  const isLevel = LEVELS.some((l) => l.code === rank.code)
  const level = rank.step.level
  const nextStep = course.current
  const leftInLevel = isLevel ? 0 : level.steps.length - 1 - level.steps.findIndex((s) => s.code === rank.code)
  // Последняя ступень уровня с экзаменом: уровень даст только рубеж — зовём на него.
  const lvl = course.levels.find((l) => l.def === level)
  const allSteps = !isLevel && !!lvl?.awaitsExam
  const exam = allSteps && lvl!.examOpen ? level.code : null
  return (
    <div className="cl-party" data-testid="rank-up" role="dialog" aria-modal="true">
      <canvas ref={cv} />
      <div className="cl-seal"><b>{rank.code}</b></div>
      <h4>{isLevel ? `Уровень ${rank.code}!` : `Ты на ${rank.code} · ${rank.title}`}</h4>
      <p>
        {isLevel
          ? `Все ступени уровня «${level.name}» пройдены. Это ориентир по общей шкале, а не сертификат, но ты честно его заработал.`
          : exam ? `Ступень «${rank.title}» пройдена — все ступени уровня ${exam} позади. Сдай рубеж ${exam}, и уровень твой.`
          : allSteps ? `Ступень «${rank.title}» пройдена — все ступени уровня ${level.code} позади.`
          : `Ступень «${rank.title}» пройдена.${leftInLevel > 0 ? ` ${lvl?.examOpen ? `До уровня ${level.code}` : `В уровне ${level.code}`} ${leftInLevel === 1 ? 'осталась одна ступень' : `осталось ступеней: ${leftInLevel}`}.` : ''}`}
      </p>
      <div className="cl-unlock">Теперь ты можешь:<br />{rank.step.def.learn.map((x) => <span key={x}>· {x}<br /></span>)}</div>
      {exam && (
        <button type="button" className="cl-cta gold" data-testid="rank-up-exam" onClick={() => { setShow(false); onExam(exam) }}>
          Сдать рубеж {exam}
        </button>
      )}
      <button type="button" className={exam ? 'cl-later' : 'cl-cta gold'} data-testid="rank-up-next" onClick={() => { setShow(false); onNext() }}>
        {nextStep ? `Дальше: ${nextStep.def.title}` : 'Дальше'}
      </button>
    </div>
  )
}
