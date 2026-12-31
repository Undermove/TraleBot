import React, { useEffect, useMemo, useRef, useState } from 'react'
import LoaderLetter from '../components/LoaderLetter'
import { appEvents } from '../analytics/appEvents'
import type { CatalogDto, ProgressState, Screen } from '../types'
import { OPEN_EXAMS, buildLine, lessonKey, stationsOf, withPassedExams, type LineItem, type LineOverrides } from './line'
import { clearParty, examApiFor, examCodeOf, leaveParty, pendingParty, type ExamCode, type ExamDevAction } from '../exam/api'
import { progressFromDto } from '../progress'
import { courseSession } from './session'
import { COURSE_MAP_TEST, courseMapSound, setCourseMapSound } from './flag'
import { loadLab, resetLab, saveLab } from './lab/labState'
import type { CourseMap, CourseMapHouse } from './engine/map'

// Вкладка «Курс» как карта-путешествие. Сама карта — движок без React (engine/map.js): один холст и DOM-таблички.
// Этот экран грузит его отдельным куском, монтирует в свой div и снимает при уходе (кадры, звук, слушатели, WebGL).
// Дом на улице станции открывает настоящий урок тем же путём, что и список уроков модуля, — через navigate,
// поэтому платные модули без доступа, как и везде, упираются в экран покупки.

const LAB = import.meta.env.VITE_COURSE_LAB === '1'
const LabPanel = LAB ? React.lazy(() => import('./lab/LabPanel')) : null

interface Props {
  catalog: CatalogDto
  progress: ProgressState
  navigate: (s: Screen) => void
  /** Стенд: кнопки рубежа меняют прогресс на сервере. */
  setProgress?: (p: ProgressState) => void
  /** Стенд: показать окошко «что нового» ещё раз. */
  onShowNews?: () => void
}

const clone = (line: LineItem[]): LineItem[] => JSON.parse(JSON.stringify(line))
const xpOf = (p: ProgressState) => Math.max(0, p.xp - p.xpSpent)

/** Стенд: последний урок станции, закрытой кнопкой, дошёл до итога — теперь она пройдена целиком. */
function labAfterLesson(lab: LineOverrides): LineOverrides {
  const done = courseSession.takeResult()
  if (!done || !lab.forced) return lab
  const key = lessonKey(done.moduleId, done.lessonId)
  const hit = Object.entries(lab.forced).find(([, f]) => f.except === key)
  if (!hit) return lab
  const next = { ...lab, forced: { ...lab.forced, [hit[0]]: { except: null } } }
  saveLab(next)
  return next
}

export default function CourseMapScreen({ catalog, progress, navigate, setProgress, onShowNews }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const engine = useRef<CourseMap | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  // Служебное состояние стенда; в обычной сборке всегда пустое.
  const [lab, setLab] = useState<LineOverrides>(() => (LAB ? labAfterLesson(loadLab()) : {}))
  /** Растёт, когда карту надо построить заново (стенд откатил прогресс назад). */
  const [epoch, setEpoch] = useState(0)

  // Рубеж сдан только что, а карта праздник ещё не сыграла: до праздника арка стоит несданной, чтобы всё случилось на глазах.
  const [held, setHeld] = useState<string | null>(() => {
    const code = pendingParty()
    if (code && progress.passedExams?.[code]) return code
    if (code) clearParty()
    return null
  })

  const built = useMemo(() => buildLine(catalog, progress.completedLessons, withPassedExams(lab, progress.passedExams, held)),
    [catalog, progress.completedLessons, progress.passedExams, lab, held])
  const live = useRef({ line: built.line, navigate, progress })
  live.current = { line: built.line, navigate, progress }

  useEffect(() => {
    const el = host.current
    if (!el) return
    let cancelled = false
    let map: CourseMap | null = null
    let later: ReturnType<typeof setTimeout> | undefined

    const open = (h: CourseMapHouse) => {
      courseSession.leave({ stationId: h.stationId, moduleId: h.moduleId, lessonId: h.kind === 'lesson' ? h.lessonId : undefined })
      live.current.navigate(h.kind === 'lesson' && h.lessonId != null
        ? { kind: 'lesson-theory', moduleId: h.moduleId, lessonId: h.lessonId }
        : { kind: 'module', moduleId: h.moduleId })
    }
    const event = (name: string, stationId: string | null) => {
      const id = (stationId ?? '').toLowerCase()
      if (name === 'station') { if (stationId && !stationId.startsWith('exam-')) courseSession.rememberStation(stationId); appEvents.tap(`cmap-station-${id}`.slice(0, 32)) }
      else if (name === 'street') appEvents.tap(`cmap-street-${id}`.slice(0, 32))
      else if (name === 'lesson') appEvents.tap(`cmap-lesson-${id}`.slice(0, 32))
      else if (name === 'old-topic') appEvents.tap(`cmap-old-${id}`.slice(0, 32))
      else if (name === 'exam') appEvents.tap(`cmap-${id}`.slice(0, 32))
      else if (name === 'station-tap-in') appEvents.tap(`cmap-tapin-${id}`.slice(0, 32))
    }

    const boot = async () => {
      // Соседняя вкладка, которую только тянут пальцем (TabSwipe), карту ещё не строит: ждём, пока экран станет главным.
      while (!cancelled && el.closest('[aria-hidden="true"]')) await new Promise((r) => setTimeout(r, 120))
      if (cancelled) return
      const { createCourseMap } = await import('./engine/map.js')
      if (cancelled) return
      const now = live.current.line
      const trip = courseSession.trip()
      // С прошлого показа карты что-то пройдено (урок с улицы, из «Сегодня», задание дня): начинаем с того, что было, —
      // прирост случится у человека на глазах.
      const before = courseSession.before(now)
      const station = trip && stationsOf(now).some((s) => s.id === trip.stationId) ? trip.stationId : null
      const gained = before ? stationsOf(now).find((s, i) => s.done > stationsOf(before)[i].done)?.id ?? null : null
      map = createCourseMap(el, {
        line: clone(before ?? now),
        stats: { streak: live.current.progress.streak, xp: xpOf(live.current.progress) },
        sound: courseMapSound(),
        // Сверху карта встаёт у станции, где случился прирост, — иначе там, где человек был в прошлый раз.
        startAt: station ?? gained ?? courseSession.lastStation(),
        street: station && trip ? { moduleId: trip.moduleId, lessonId: trip.lessonId } : null,
        exams: [...OPEN_EXAMS],
        onExam: (code?: string) => live.current.navigate({ kind: 'exam', code: examCodeOf(code) }),
        onOpen: open,
        onEvent: event,
        onSound: setCourseMapSound,
      })
      courseSession.settle()
      engine.current = map
      if (COURSE_MAP_TEST || LAB) (window as any).__courseMap = map
      appEvents.tap('cmap-open')
      if (!before) courseSession.mark(now)
      const onward = station && trip?.onward && trip.lessonId != null ? { moduleId: trip.moduleId, lessonId: trip.lessonId } : null
      if (before || onward) later = setTimeout(() => {
        if (before) { map?.update(clone(live.current.line)); courseSession.mark(live.current.line) }
        // «Следующий урок» с итога: дом загорелся — едем дальше и открываем урок сами.
        if (onward) map?.onward(onward)
      }, 650)
      setReady(true)
    }
    boot().catch(() => { if (!cancelled) setFailed(true) })

    return () => {
      cancelled = true
      clearTimeout(later)
      if (map) map.destroy()
      engine.current = null
      if ((window as any).__courseMap === map) delete (window as any).__courseMap
      setReady(false)
    }
  }, [epoch])

  // Прогресс изменился, пока карта на экране.
  useEffect(() => { if (!engine.current) return; engine.current.update(clone(built.line)); courseSession.mark(built.line) }, [built.line])
  useEffect(() => { engine.current?.setStats({ streak: progress.streak, xp: xpOf(progress) }) }, [progress.streak, progress.xp, progress.xpSpent])

  // Праздник сданного рубежа — один раз: гирлянды от Старта до арки, станции до неё закрываются.
  useEffect(() => {
    const map = engine.current
    if (!ready || !held || !map) return
    let wait: ReturnType<typeof setInterval> | undefined
    const begin = setTimeout(() => {
      clearParty()
      // Карта занята (открыта улица станции) — рубеж просто покажется сданным, без праздника.
      if (!map.celebrate(held)) { setHeld(null); return }
      wait = setInterval(() => {
        if (engine.current !== map || map.passedExams().includes(held)) { clearInterval(wait); if (engine.current === map) setHeld(null) }
      }, 300)
    }, 700)
    return () => { clearTimeout(begin); clearInterval(wait) }
  }, [ready, held])

  /** Стенд: настоящий рубеж на сервере — сдать, сбросить сдачу, сбросить попытки. */
  async function labExam(action: ExamDevAction, code: ExamCode = 'A1') {
    try {
      const r = await examApiFor(code).dev(action)
      if (action === 'pass') { leaveParty(code); setHeld(code) }
      if (action === 'reset-pass') { clearParty(); setHeld(null); setEpoch((e) => e + 1) }
      setProgress?.(progressFromDto(r.progress))
    } catch { /* стенд без сервера */ }
  }

  const labActions = LAB ? {
    serverPassed: Object.keys(progress.passedExams ?? {}),
    examDev: labExam,
    passed: lab.passedExams ?? [],
    passExam(code: string) {
      const map = engine.current
      if (!map?.lab || !map.lab.passExam(code)) return
      const next = { ...lab, passedExams: [...new Set([...(lab.passedExams ?? []), code])] }
      saveLab(next)
      // Данные экрана меняем, когда карта уже сама закрыла станции: иначе обновление опередило бы волну.
      const wait = setInterval(() => { if (engine.current !== map || map.lab!.passed().includes(code)) { clearInterval(wait); if (engine.current === map) setLab(next) } }, 300)
    },
    closeStation() {
      const id = String(engine.current?.hooks.at?.() ?? '')
      const st = stationsOf(built.line).find((s) => s.id === id)
      if (!st || st.state !== 'open') return false
      const next = { ...lab, forced: { ...(lab.forced ?? {}), [id]: { except: st.lessons[st.lessons.length - 1].key } } }
      saveLab(next); setLab(next)
      courseSession.rememberStation(id)
      setEpoch((e) => e + 1)
      return true
    },
    reset() { resetLab(); setLab({}); setEpoch((e) => e + 1) },
    showNews() { onShowNews?.() },
  } : null

  return (
    <div className="bg-cream" style={{ minHeight: '100dvh' }} data-testid="course-map" data-ready={ready ? '1' : '0'}>
      <div ref={host} />
      {!ready && (
        <div className="fixed inset-0 flex items-center justify-center" style={{ paddingBottom: 'var(--safe-b)' }}>
          {failed
            ? <div className="px-8 text-center font-sans text-[15px] font-bold text-jewelInk-mid">Карта не загрузилась. Проверь соединение и открой вкладку ещё раз.</div>
            : <LoaderLetter />}
        </div>
      )}
      {LabPanel && labActions && ready && (
        <React.Suspense fallback={null}><LabPanel {...labActions} /></React.Suspense>
      )}
    </div>
  )
}
