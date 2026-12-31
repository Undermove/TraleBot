import React from 'react'
import Mascot from '../components/Mascot'
import Button from '../components/Button'
import StampBadge from '../components/StampBadge'
import Header from '../components/Header'
import { CatalogDto, QuizQuestion, Screen } from '../types'
import LessonVerbsLine from '../verbs/lesson/LessonVerbsLine'
import type { VerbFormHitDto } from '../verbs/types'
import { lessonPassed, mistakesAllowed } from '../lessonPass'
import StudyFrequencyQuestion from '../components/StudyFrequencyQuestion'

interface Props {
  catalog: CatalogDto
  moduleId: string
  lessonId: number
  correct: number
  total: number
  xpEarned: number
  wrongQuestions?: QuizQuestion[]
  /** Глаголы, которые встретились в уроке. */
  verbs?: VerbFormHitDto[]
  navigate: (s: Screen) => void
  /**
   * С картой курса: «следующий урок» ведёт через улицу станции — пройденный дом загорается на глазах,
   * улица переезжает к следующему, а последний урок станции поднимает на карту, где квартал празднует.
   */
  onNext?: () => void
}

const times = (n: number) => (n === 1 ? 'один раз' : `${n} раза`)

export default function Result({
  catalog,
  moduleId,
  lessonId,
  correct,
  total,
  xpEarned,
  wrongQuestions,
  verbs = [],
  navigate,
  onNext
}: Props) {
  const pct = Math.round((correct / total) * 100)
  const isPerfect = correct === total
  // Урок засчитан и с ошибками — до четверти вопросов (lessonPass.ts): это тоже успех, а не «ещё раз».
  const passed = moduleId !== 'vocabulary' && lessonPassed(moduleId, correct, total)
  const slipped = passed && !isPerfect

  // Find next lesson for "Next Lesson" button — only on 100%
  const module = catalog.modules.find((m) => m.id === moduleId)
  // Следующий — по порядку в модуле, а не id + 1 (в «Алфавите» после урока букв идут его уроки слов с id 12+).
  const nextLesson = module ? module.lessons[module.lessons.findIndex((l) => l.id === lessonId) + 1] ?? null : null
  const isGreat = isPerfect || passed
  const isOK = pct >= 80 && !isGreat

  const mood: 'cheer' | 'happy' | 'think' = isGreat ? 'cheer' : isOK ? 'happy' : 'think'
  const title = slipped ? 'Молодец' : isGreat ? 'Отлично' : isOK ? 'Неплохо' : 'Ещё раз'
  const stampVariant: 'great' | 'ok' | 'retry' = isGreat ? 'great' : isOK ? 'ok' : 'retry'

  const backTarget: Screen = moduleId === 'vocabulary'
    ? { kind: 'vocabulary-list' }
    : { kind: 'module', moduleId }

  return (
    <div className="flex flex-col bg-cream" style={{ minHeight: '100dvh' }}>
      {/* Header floats over confetti layer */}
      <Header
        variant="result"
        onBack={() => navigate(backTarget)}
      />
      <div className="mn-kilim" />

      {/* Confetti only on great result */}
      {isGreat && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {Array.from({ length: 32 }).map((_, i) => (
            <div
              key={i}
              className="confetti absolute top-0 w-2.5 h-4"
              style={{
                left: `${(i * 3.2) % 100}%`,
                background: ['#1B5FB0', '#E01A3C', '#F5B820', '#FBF6EC'][i % 4],
                border: '1px solid #15100A',
                transform: `rotate(${(i * 23) % 360}deg)`,
                animationDelay: `${(i % 10) * 70}ms`
              }}
            />
          ))}
        </div>
      )}

      <div
        className="relative z-[1] flex-1 flex flex-col items-center px-5"
        style={{ paddingTop: 'calc(var(--safe-t) + 84px)', paddingBottom: 'calc(var(--safe-b) + 240px)' }}
      >
        {/* Mascot + stamp (stamp centered below mascot) */}
        <div className="flex flex-col items-center mb-5 gap-3">
          <Mascot mood={mood} size={170} />
          <StampBadge variant={stampVariant} />
        </div>

        <div className="mn-eyebrow mb-2">итог страницы</div>
        <h1 className="font-sans text-[44px] font-extrabold text-jewelInk leading-[0.95] text-center tracking-tight">
          {title}
        </h1>
        <div className="mt-2 font-sans text-[14px] text-jewelInk-mid">
          {moduleId === 'vocabulary'
            ? 'квиз по словарю завершён'
            : isGreat
            ? `страница ${lessonId} закрыта`
            : mistakesAllowed(moduleId, total) > 0
            ? `страница ${lessonId} — можно ошибиться ${times(mistakesAllowed(moduleId, total))}`
            : `страница ${lessonId} — нужно 100%`}
        </div>

        {/* Stats — three jewel tiles */}
        <div className="w-full grid grid-cols-3 gap-3 mt-8">
          <StatTile label="верно" value={`${correct}/${total}`} accent="navy" />
          <StatTile label="опыт" value={`+${xpEarned}`} accent="ruby" />
          <StatTile label="точность" value={`${pct}%`} accent="gold" />
        </div>

        <LessonVerbsLine verbs={verbs} />

        {/* Comment */}
        <div className="mt-8 text-center max-w-[320px]">
          <p className="font-sans text-[14px] text-jewelInk-soft leading-snug">
            {isGreat && !slipped &&
              'Так держать. Блокнот пополняется с каждой страницей.'}
            {slipped &&
              (total - correct === 1
                ? 'Одна ошибка — не страшно, урок засчитан. Повторить её можно сейчас или потом.'
                : 'Пара ошибок — не страшно, урок засчитан. Повторить их можно сейчас или потом.')}
            {isOK &&
              (mistakesAllowed(moduleId, total) > 0
                ? `Чтобы закрыть страницу, можно ошибиться ${times(mistakesAllowed(moduleId, total))}.`
                : 'Ответь правильно на все вопросы, чтобы закрыть страницу.')}
            {!isOK &&
              !isGreat &&
              'Перечитай теорию и попробуй ответить на все вопросы.'}
          </p>
        </div>
      </div>

      <div className="mn-kilim opacity-70" />

      {/* Урок засчитан — человек в хорошем настроении: один раз спрашиваем, что мешает заниматься чаще (решает сервер). */}
      {isGreat && moduleId !== 'vocabulary' && <StudyFrequencyQuestion />}

      {/* Action bar */}
      <div
        className="fixed bottom-0 left-0 right-0 max-w-[480px] mx-auto px-5 pt-4 bg-cream/95 backdrop-blur-sm border-t border-jewelInk/15 z-20 flex flex-col gap-3"
        style={{ paddingBottom: 'calc(var(--safe-b) + 16px)' }}
      >
        {moduleId === 'vocabulary' ? (
          <>
            <Button variant="primary" onClick={() => navigate({ kind: 'vocabulary-list' })}>
              к словарю →
            </Button>
            <Button variant="ghost" onClick={() => navigate({ kind: 'dashboard' })}>
              на главную
            </Button>
          </>
        ) : slipped && (nextLesson || onNext) ? (
          // Засчитан с ошибкой: дальше — главное, повторить ошибку — по желанию.
          <>
            <Button
              variant="green"
              onClick={() => (onNext ? onNext() : navigate({ kind: 'lesson-theory', moduleId, lessonId: nextLesson!.id }))}
            >
              {nextLesson ? 'следующий урок →' : 'дальше →'}
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate({ kind: 'practice-mistakes', moduleId, lessonId, wrongQuestions: wrongQuestions ?? [] })}
            >
              повторить ошибку
            </Button>
          </>
        ) : wrongQuestions && wrongQuestions.length > 0 ? (
          <>
            <div className="flex flex-col items-stretch gap-0">
              <Button
                variant="green"
                onClick={() =>
                  navigate({ kind: 'practice-mistakes', moduleId, lessonId, wrongQuestions })
                }
              >
                Повторить ошибки ({wrongQuestions.length})
              </Button>
              <div className="font-geo text-[10px] font-bold text-ruby/60 text-center mt-1.5 mb-3">
                ჩემი შეცდომები
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={() => navigate({ kind: 'module', moduleId })}
            >
              к карте уроков →
            </Button>
          </>
        ) : (
          <>
            {isGreat && (nextLesson || onNext) ? (
              <>
                <Button
                  variant="green"
                  onClick={() =>
                    onNext ? onNext() : navigate({ kind: 'lesson-theory', moduleId, lessonId: nextLesson!.id })
                  }
                >
                  {nextLesson ? 'следующий урок →' : 'дальше →'}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => navigate({ kind: 'module', moduleId })}
                >
                  к карте уроков →
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="primary"
                  onClick={() => navigate({ kind: 'module', moduleId })}
                >
                  к карте уроков →
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => navigate({ kind: 'practice', moduleId, lessonId })}
                >
                  пройти ещё раз
                </Button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function StatTile({
  label,
  value,
  accent
}: {
  label: string
  value: string
  accent: 'navy' | 'ruby' | 'gold'
}) {
  const accentText =
    accent === 'navy' ? 'text-navy' : accent === 'ruby' ? 'text-ruby' : 'text-gold-deep'
  return (
    <div className="jewel-tile px-2 py-3 text-center">
      <div className="relative z-[1]">
        <div className="mn-eyebrow text-jewelInk-mid">{label}</div>
        <div
          className={`mt-1.5 font-sans text-[20px] font-extrabold tabular-nums leading-none ${accentText}`}
        >
          {value}
        </div>
      </div>
    </div>
  )
}
