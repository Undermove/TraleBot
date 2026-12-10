import React, { useEffect, useRef, useState } from 'react'
import type { QuizQuestion, Screen } from '../types'
import { CITY_LESSONS, mountCity } from './engine'
import { gameLessonFinished, gameLessonPlayed, useGameLessonEvents } from '../analytics/useGameLessonEvents'
import '../myday/myday.css'
import './city.css'

// Модуль «По городу»: урок — игра (engine.ts), потом короткая проверка вопросами урока с сервера.
// Тот же контракт, что у «Чисел» (useNumbersLesson): Practice спрашивает scene, рисует её вместо вопроса
// и зовёт sceneDone/finish.

export const CITY_MODULE = 'city'
/** Вторая часть «Города»: кафе, рынок, прогулка с Нино — тот же движок. */
export const CITY_FOOD_MODULE = 'city-food'

export const isCityLesson = (moduleId: string, lessonId: number) =>
  (moduleId === CITY_MODULE || moduleId === CITY_FOOD_MODULE) && lessonId >= 1 && lessonId <= CITY_LESSONS

type Result = Extract<Screen, { kind: 'result' }>

export function useCityLesson(moduleId: string, lessonId: number, questions: QuizQuestion[]) {
  const on = isCityLesson(moduleId, lessonId)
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

export default function CityInterlude({ moduleId = CITY_MODULE, lessonId, onExit, onDone }: {
  moduleId?: string
  lessonId: number
  onExit: () => void
  onDone: () => void
}) {
  const host = useRef<HTMLDivElement>(null)
  // движок держит свои обработчики; свежие колбэки — через ref, чтобы не перемонтировать игру
  const cb = useRef({ onExit, onDone })
  cb.current = { onExit, onDone }
  useEffect(() => {
    if (!host.current) return
    return mountCity(host.current, lessonId - 1, {
      module: moduleId,
      onExit: () => cb.current.onExit(),
      onDone: () => cb.current.onDone()
    })
  }, [moduleId, lessonId])
  return <div className="md city"><div className="md-col" ref={host} /></div>
}
