import React, { useEffect, useRef, useState } from 'react'
import type { QuizQuestion, Screen } from '../types'
import { CITY_LESSONS, mountCity } from '../city/engine'
import { gameLessonFinished, gameLessonPlayed, useGameLessonEvents } from '../analytics/useGameLessonEvents'
import type { GameEngine, MountOpts } from './types'
import { META as cityHome } from '../a2/city-home/meta'
import { META as cityCompare } from '../a2/city-compare/meta'
import { META as pastYesterday } from '../a2/past-yesterday/meta'
import { META as pastWho } from '../a2/past-who/meta'
import { META as pastWeekend } from '../a2/past-weekend/meta'
import { META as plansTomorrow } from '../a2/plans-tomorrow/meta'
import { META as plansRequests } from '../a2/plans-requests/meta'
import { META as plansDirections } from '../a2/plans-directions/meta'
import { META as plansDoctor } from '../a2/plans-doctor/meta'
import { META as plansYard } from '../a2/plans-yard/meta'
import { META as beforeChild } from '../b1/before-child/meta'
import { META as beforeSuddenly } from '../b1/before-suddenly/meta'
import { META as beforeRoad } from '../b1/before-road/meta'
import { META as likeTaste } from '../b1/like-taste/meta'
import { META as likeFeel } from '../b1/like-feel/meta'
import { META as likeGift } from '../b1/like-gift/meta'
import { META as ifThen } from '../b1/if-then/meta'
import { META as ifDream } from '../b1/if-dream/meta'
import { META as ifWhy } from '../b1/if-why/meta'
import { META as sayTurnsOut } from '../b2/say-turns-out/meta'
import { META as sayNever } from '../b2/say-never/meta'
import { META as sayTold } from '../b2/say-told/meta'
import { META as realWhich } from '../b2/real-which/meta'
import { META as realSigns } from '../b2/real-signs/meta'
import { META as realNews } from '../b2/real-news/meta'
import { META as mindAgree } from '../b2/mind-agree/meta'
import { META as mindShould } from '../b2/mind-should/meta'
import { META as mindDebate } from '../b2/mind-debate/meta'
import '../myday/myday.css'
import '../city/city.css'
import './lessonkit.css'

// Один обёртчик для всех модулей-игр на общем движке: урок — игра, потом короткая проверка вопросами урока с сервера.
// Тот же контракт, что у «Чисел» (useNumbersLesson): Practice спрашивает scene, рисует её вместо вопроса
// и зовёт sceneDone/finish. Раньше это был CityInterlude.tsx — «По городу» и «Кафе и рынок» зарегистрированы первыми.

type Mount = (host: HTMLElement, k: number, opts: MountOpts) => () => void
export interface GameModuleEntry {
  /** Сколько уроков модуля — игры (с первого). 0 — модуль ещё не собран. */
  lessons: number
  /** Движок, который уже в общем бандле («Город»). */
  mount?: Mount
  /** Движок модуля отдельным куском: грузится, когда ученик открывает урок. */
  load?: () => Promise<{ default: GameEngine }>
  /** Класс корня рядом с .md (стили модуля). По умолчанию — «city lk <id>»: стили «Города» + свои. */
  className?: string
}

/** Открыто тестом (?playwright=1) или в vitest: виден демонстрационный урок набора. Ученику он не показывается. */
const TEST = typeof window !== 'undefined' && (new URLSearchParams(window.location.search).get('playwright') === '1' || import.meta.env.MODE === 'test')

const city = (module: string): Mount => (host, k, opts) => mountCity(host, k, { ...opts, module })

/** Реестр модулей-игр: одна строка на модуль. Число уроков модуль A2 ставит в своём a2/<id>/meta.ts. */
export const GAME_MODULES: Record<string, GameModuleEntry> = {
  city: { lessons: CITY_LESSONS, mount: city('city'), className: 'city' },
  'city-food': { lessons: CITY_LESSONS, mount: city('city-food'), className: 'city' },
  'city-home': { lessons: cityHome.lessons, load: () => import('../a2/city-home/engine') },
  'city-compare': { lessons: cityCompare.lessons, load: () => import('../a2/city-compare/engine') },
  'past-yesterday': { lessons: pastYesterday.lessons, load: () => import('../a2/past-yesterday/engine') },
  'past-who': { lessons: pastWho.lessons, load: () => import('../a2/past-who/engine') },
  'past-weekend': { lessons: pastWeekend.lessons, load: () => import('../a2/past-weekend/engine') },
  'plans-tomorrow': { lessons: plansTomorrow.lessons, load: () => import('../a2/plans-tomorrow/engine') },
  'plans-requests': { lessons: plansRequests.lessons, load: () => import('../a2/plans-requests/engine') },
  'plans-directions': { lessons: plansDirections.lessons, load: () => import('../a2/plans-directions/engine') },
  'plans-doctor': { lessons: plansDoctor.lessons, load: () => import('../a2/plans-doctor/engine') },
  'plans-yard': { lessons: plansYard.lessons, load: () => import('../a2/plans-yard/engine') },
  // модули B1 (план B1): заготовки, пока lessons: 0 — не игра
  'before-child': { lessons: beforeChild.lessons, load: () => import('../b1/before-child/engine') },
  'before-suddenly': { lessons: beforeSuddenly.lessons, load: () => import('../b1/before-suddenly/engine') },
  'before-road': { lessons: beforeRoad.lessons, load: () => import('../b1/before-road/engine') },
  'like-taste': { lessons: likeTaste.lessons, load: () => import('../b1/like-taste/engine') },
  'like-feel': { lessons: likeFeel.lessons, load: () => import('../b1/like-feel/engine') },
  'like-gift': { lessons: likeGift.lessons, load: () => import('../b1/like-gift/engine') },
  'if-then': { lessons: ifThen.lessons, load: () => import('../b1/if-then/engine') },
  'if-dream': { lessons: ifDream.lessons, load: () => import('../b1/if-dream/engine') },
  'if-why': { lessons: ifWhy.lessons, load: () => import('../b1/if-why/engine') },
  // модули B2 (_plans/b2/00-concept.md): заготовки, пока lessons: 0 — не игра
  'say-turns-out': { lessons: sayTurnsOut.lessons, load: () => import('../b2/say-turns-out/engine') },
  'say-never': { lessons: sayNever.lessons, load: () => import('../b2/say-never/engine') },
  'say-told': { lessons: sayTold.lessons, load: () => import('../b2/say-told/engine') },
  'real-which': { lessons: realWhich.lessons, load: () => import('../b2/real-which/engine') },
  'real-signs': { lessons: realSigns.lessons, load: () => import('../b2/real-signs/engine') },
  'real-news': { lessons: realNews.lessons, load: () => import('../b2/real-news/engine') },
  'mind-agree': { lessons: mindAgree.lessons, load: () => import('../b2/mind-agree/engine') },
  'mind-should': { lessons: mindShould.lessons, load: () => import('../b2/mind-should/engine') },
  'mind-debate': { lessons: mindDebate.lessons, load: () => import('../b2/mind-debate/engine') },
  ...(TEST ? { 'lk-demo': { lessons: 6, load: () => import('./demo/engine') } } : {}),
}

export const isGameLesson = (moduleId: string, lessonId: number) => {
  const m = GAME_MODULES[moduleId]
  return !!m && lessonId >= 1 && lessonId <= m.lessons
}

type Result = Extract<Screen, { kind: 'result' }>

export function useGameLesson(moduleId: string, lessonId: number, questions: QuizQuestion[]) {
  const on = isGameLesson(moduleId, lessonId)
  const [played, setPlayed] = useState(false)
  const scene = on && questions.length && !played ? { kind: 'game' as const } : null
  useGameLessonEvents(on, moduleId, lessonId, questions.length > 0, played)

  return {
    on,
    scene,
    /** Игра — первые 80% полоски урока, проверка — остальное. */
    progress: (index: number, total: number) => (on ? 0.8 + (index / Math.max(1, total)) * 0.2 : index / Math.max(1, total)),
    afterQuestion(_n: number) { /* игра — до проверки */ },
    finish(result: Result, perfect: boolean, navigate: (s: Screen) => void) {
      if (on) gameLessonFinished(result.correct, perfect)
      navigate(result)
    },
    sceneDone() { if (on) gameLessonPlayed(); setPlayed(true) }
  }
}

export default function GameInterlude({ moduleId, lessonId, onExit, onDone }: {
  moduleId: string
  lessonId: number
  onExit: () => void
  onDone: () => void
}) {
  const host = useRef<HTMLDivElement>(null)
  // движок держит свои обработчики; свежие колбэки — через ref, чтобы не перемонтировать игру
  const cb = useRef({ onExit, onDone })
  cb.current = { onExit, onDone }
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const entry = GAME_MODULES[moduleId]
  useEffect(() => {
    if (!host.current || !entry) return
    const opts: MountOpts = { onExit: () => cb.current.onExit(), onDone: () => cb.current.onDone() }
    if (entry.mount) return entry.mount(host.current, lessonId - 1, opts)
    let off: (() => void) | null = null, gone = false
    setFailed(false)
    entry.load!().then((m) => { if (!gone && host.current) off = m.default.mount(host.current, lessonId - 1, opts) })
      .catch(() => { if (!gone) setFailed(true) })
    return () => { gone = true; off?.() }
  }, [moduleId, lessonId, attempt]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`md ${entry?.className ?? `city lk ${moduleId}`}`} data-game-module={moduleId}>
      <div className="md-col" ref={host} />
      {failed && (
        <div className="lk-load">
          <p>Урок не загрузился. Проверь связь и попробуй ещё раз.</p>
          <div className="cta-row"><button className="cta ghost" onClick={onExit}>К модулю</button><button className="cta" onClick={() => setAttempt((n) => n + 1)}>Ещё раз</button></div>
        </div>
      )}
    </div>
  )
}
