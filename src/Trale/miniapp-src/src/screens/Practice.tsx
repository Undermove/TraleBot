import React, { useEffect, useRef, useState } from 'react'
import AudioChoiceCard from '../components/AudioChoiceCard'
import Button from '../components/Button'
import FeedbackBanner from '../components/FeedbackBanner'
import GeorgianKeyboard from '../components/GeorgianKeyboard'
import LoaderLetter from '../components/LoaderLetter'
import SentenceBuilderCard from '../components/SentenceBuilderCard'
import { ProgressState, QuizQuestion, Screen } from '../types'
import { progressFromDto } from '../progress'
import { api } from '../api'
import LessonVerbChip from '../verbs/lesson/LessonVerbChip'
import { uniqueVerbs } from '../verbs/lesson/lessonVerbs'
import AlphabetInterlude, { ALPHABET_MODULE, alphabetExam, useAlphabetLesson } from '../alphabet/AlphabetInterlude'
import IntroInterlude, { useIntroLesson } from '../intro/IntroInterlude'
import NumbersInterlude, { isNumbersGameLesson, useNumbersLesson } from '../numbers/NumbersInterlude'
import MyDayInterlude, { isMyDayLesson, useMyDayLesson } from '../myday/MyDayInterlude'
import GameInterlude, { isGameLesson, useGameLesson } from '../lessonkit/Interlude'
import { lessonPassed } from '../lessonPass'
import { FIRST_LESSON, isNewcomer } from '../entryFlow'
import { ALPHABET_LESSONS, positionOf } from '../alphabet/lessons'
import { INTRO_MODULE, introExam } from '../intro/story'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeQuestion(d: any): QuizQuestion {
  return {
    id: d.id,
    lemma: d.lemma ?? '',
    question: d.question ?? '',
    options: d.options ?? [],
    answerIndex: d.answerIndex ?? 0,
    explanation: d.explanation ?? '',
    questionType: d.questionType,
    audioUrl: d.audioUrl ?? null,
    transcript: d.transcript ?? null,
    targetSentence: d.targetSentence,
    level: d.level,
    correctOrder: d.correctOrder,
    chipPool: d.chipPool,
    presetPositions: d.presetPositions,
    hints: d.hints,
    verb: d.verb ?? null,
  }
}

interface Props {
  moduleId: string
  lessonId: number
  progress: ProgressState
  setProgress: (p: ProgressState) => void
  authenticated: boolean
  navigate: (s: Screen) => void
  /** Урок начат без стартового экрана (первый заход новичка) — см. Screen 'practice'. */
  fromStart?: boolean
  /** Урок пройден, а экран итога пропущен (с праздника сразу в следующий урок): App считает урок, как на итоге. */
  onLessonCounted?: (moduleId: string, lessonId: number) => void
}

type Phase = 'loading' | 'answering' | 'checked' | 'error'

export default function Practice({
  moduleId,
  lessonId,
  progress,
  setProgress,
  authenticated,
  navigate,
  fromStart = false,
  onLessonCounted
}: Props) {
  // Первый настоящий урок новичка (запоминаем при входе: к празднику урок уже будет в пройденных).
  const firstEver = useRef(moduleId === FIRST_LESSON.moduleId && lessonId === FIRST_LESSON.lessonId && isNewcomer(progress)).current
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('loading')
  const [selected, setSelected] = useState<number | null>(null)
  const [typedAnswer, setTypedAnswer] = useState('')
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongQuestions, setWrongQuestions] = useState<QuizQuestion[]>([])
  // For shake animation on wrong type answer
  const [shakeInput, setShakeInput] = useState(false)
  // Per-answer server credit: XP accumulated mid-lesson, plus the in-flight call
  // so lesson-complete on the final question never races it.
  // Модуль «Алфавит»: урок — цепочка игр со знакомством с буквами и словами, короткая проверка, праздник.
  // Модуль «Знакомство»: урок — цепочка сцен истории (новая фраза, правило, игра), короткая проверка, праздник.
  const intro = useIntroLesson(moduleId, lessonId, questions)
  const alphabetFlow = useAlphabetLesson(moduleId, lessonId, questions, index, fromStart)
  // Модуль «Числа», уроки 1–10: уровень с игрой, потом короткая проверка.
  const numbersFlow = useNumbersLesson(moduleId, lessonId, questions)
  // Модуль «Мой день»: урок — игра, потом короткая проверка.
  const myDayFlow = useMyDayLesson(moduleId, lessonId, questions)
  // Модули-игры на общем движке («По городу», «Кафе и рынок», модули A2 — реестр GAME_MODULES): так же, урок — игра, потом короткая проверка.
  const gameFlow = useGameLesson(moduleId, lessonId, questions)
  // Ход урока с играми — у того модуля, что включён; у остальных модулей они ничего не делают.
  const alphabet = intro.on ? intro : numbersFlow.on ? numbersFlow : myDayFlow.on ? myDayFlow : gameFlow.on ? gameFlow : alphabetFlow
  // Выход из урока: обычно — к его теории; у уровней «Чисел» и уроков «Моего дня» теории нет, выходим к модулю.
  const exitTo: Screen = isNumbersGameLesson(moduleId, lessonId) || isMyDayLesson(moduleId, lessonId) || isGameLesson(moduleId, lessonId) ? { kind: 'module', moduleId } : { kind: 'lesson-theory', moduleId, lessonId }
  // После проверки объяснение может оказаться под нижней кнопкой (длинная карточка, длинные варианты) —
  // прокручиваем к нему.
  useEffect(() => {
    if (phase !== 'checked') return
    const t = setTimeout(() => document.querySelector('[data-feedback]')?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }), 60)
    return () => clearTimeout(t)
  }, [phase])
  // Новый вопрос — с верха экрана: иначе страница остаётся прокрученной к объяснению прошлого, и на iPhone
  // под липкой шапкой остаётся висеть кусок прошлого вопроса (карточка «Послушай и выбери»).
  useEffect(() => {
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [index])
  const answerXpRef = React.useRef(0)
  const pendingAnswerRef = React.useRef<Promise<void> | null>(null)

  function reportAnswer(correct: boolean) {
    if (!authenticated) return
    pendingAnswerRef.current = api
      .recordAnswer({ correct })
      .then((r) => {
        answerXpRef.current += r.xpEarned
        setProgress(progressFromDto(r.progress))
      })
      .catch(() => {})
  }

  function applyOfflineProgress(isPerfect: boolean, xpEarned: number) {
    const updatedProgress = { ...progress, xp: progress.xp + xpEarned }
    if (isPerfect) {
      updatedProgress.completedLessons = {
        ...progress.completedLessons,
        [moduleId]: Array.from(new Set([...(progress.completedLessons[moduleId] ?? []), lessonId])).sort((a, b) => a - b),
      }
    }
    setProgress(updatedProgress)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function applyQuestions(data: any) {
    if (!Array.isArray(data) || data.length === 0) {
      setPhase('error')
      return
    }
    // Алфавит: урок — цепочка игр, а вопросы — короткая проверка в конце (последние вопросы урока).
    const played = (moduleId === ALPHABET_MODULE ? alphabetExam(data, lessonId) : moduleId === INTRO_MODULE ? introExam(data) : data.slice(0, 10)).map(normalizeQuestion)
    setQuestions(played)
    setPhase('answering')
  }

  useEffect(() => {
    let cancelled = false
    api
      .lessonQuestions(moduleId, lessonId)
      .then((data) => { if (!cancelled) applyQuestions(data) })
      .catch(() => !cancelled && setPhase('error'))
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleId, lessonId])

  if (phase === 'loading') {
    return (
      <div
        className="flex flex-col items-center justify-center bg-cream"
        style={{
          minHeight: '100dvh',
          paddingTop: 'var(--safe-t)',
          paddingBottom: 'var(--safe-b)'
        }}
      >
        <LoaderLetter label="карточки..." />
      </div>
    )
  }

  if (phase === 'error') {
    return (
      <div
        className="flex flex-col items-center justify-center bg-cream px-6 text-center gap-5"
        style={{
          minHeight: '100dvh',
          paddingTop: 'calc(var(--safe-t) + 24px)',
          paddingBottom: 'calc(var(--safe-b) + 24px)'
        }}
      >
        <div className="mn-eyebrow">страница не раскрылась</div>
        <div className="font-sans text-[20px] font-extrabold text-jewelInk">
          Вопросы не загрузились
        </div>
        <div className="font-sans text-[14px] text-jewelInk-mid max-w-[300px]">
          Проверь соединение и попробуй ещё раз.
        </div>
        <div className="w-full max-w-[280px] mt-2 flex flex-col gap-3">
          <Button
            variant="primary"
            onClick={() => {
              setPhase('loading')
              api.lessonQuestions(moduleId, lessonId)
                .then(applyQuestions)
                .catch(() => setPhase('error'))
            }}
          >
            попробовать ещё раз
          </Button>
          <Button
            variant="ghost"
            onClick={() => navigate(exitTo)}
          >
            ← назад
          </Button>
        </div>
      </div>
    )
  }

  if (intro.scene) {
    return (
      <IntroInterlude
        scene={intro.scene}
        lessonId={lessonId}
        fraction={intro.progress(index, questions.length)}
        onExit={() => navigate({ kind: 'lesson-theory', moduleId, lessonId })}
        onDone={() => intro.sceneDone(navigate)}
        navigate={navigate}
      />
    )
  }

  if (myDayFlow.scene) {
    return (
      <MyDayInterlude
        lessonId={lessonId}
        onExit={() => navigate({ kind: 'module', moduleId })}
        onDone={() => myDayFlow.sceneDone()}
      />
    )
  }

  if (gameFlow.scene) {
    return (
      <GameInterlude
        moduleId={moduleId}
        lessonId={lessonId}
        onExit={() => navigate({ kind: 'module', moduleId })}
        onDone={() => gameFlow.sceneDone()}
      />
    )
  }

  if (numbersFlow.scene) {
    return (
      <NumbersInterlude
        lessonId={lessonId}
        onExit={() => navigate({ kind: 'module', moduleId })}
        onDone={() => numbersFlow.sceneDone()}
      />
    )
  }

  // После первого урока новичка — сразу следующий по порядку модуля (урок слов из только что открытых букв).
  const nextAfterFirst = firstEver ? ALPHABET_LESSONS[positionOf(lessonId)] : undefined

  if (alphabetFlow.scene) {
    return (
      <AlphabetInterlude
        scene={alphabetFlow.scene}
        lessonId={lessonId}
        fraction={alphabetFlow.progress(index, questions.length)}
        onExit={() => navigate({ kind: 'lesson-theory', moduleId, lessonId })}
        onDone={() => alphabetFlow.sceneDone(navigate)}
        onMore={nextAfterFirst ? () => {
          onLessonCounted?.(moduleId, lessonId)
          navigate({ kind: 'practice', moduleId, lessonId: nextAfterFirst.id, fromStart: true })
        } : undefined}
        navigate={navigate}
      />
    )
  }

  const current = questions[index]
  const total = questions.length
  const questionNumber = index + 1
  const pct = Math.round((questionNumber / total) * 100)

  const isTypeQuestion = current.questionType === 'type'
  const isAudioChoice = current.questionType === 'audio-choice'
  const isSentenceBuilder = current.questionType === 'sentence-builder'

  // Georgian numerals 1-10 for passive learning
  const geoNumerals = ['ერთი', 'ორი', 'სამი', 'ოთხი', 'ხუთი', 'ექვსი', 'შვიდი', 'რვა', 'ცხრა', 'ათი']
  const geoQuestion = questionNumber <= 10 ? geoNumerals[questionNumber - 1] : null
  const geoTotal = total <= 10 ? geoNumerals[total - 1] : null

  // Determine correctness based on question type
  const correctAnswer = current.options[current.answerIndex] ?? ''
  const isCorrect = isTypeQuestion
    ? typedAnswer.trim().toLowerCase() === correctAnswer.toLowerCase()
    : selected !== null && selected === current.answerIndex

  async function handleSentenceBuilderAnswer(isCorrect: boolean) {
    const newCorrectCount = isCorrect ? correctCount + 1 : correctCount
    if (isCorrect) {
      setCorrectCount((c) => c + 1)
    } else {
      setWrongQuestions((prev) => [...prev, current])
    }
    const newWrongQuestions = isCorrect ? wrongQuestions : [...wrongQuestions, current]
    reportAnswer(isCorrect)

    if (index + 1 >= total) {
      const isPerfect = lessonPassed(moduleId, newCorrectCount, total)
      let xpEarned = isPerfect ? 20 : 0
      if (authenticated) {
        try {
          await pendingAnswerRef.current
          const r = await api.completeLesson({ moduleId, lessonId, correct: newCorrectCount, total })
          setProgress(progressFromDto(r.progress))
          xpEarned = r.xpEarned + answerXpRef.current
        } catch {
          applyOfflineProgress(isPerfect, xpEarned)
        }
      }
      alphabet.finish({ kind: 'result', moduleId, lessonId, correct: newCorrectCount, total, xpEarned, wrongQuestions: newWrongQuestions, verbs: uniqueVerbs(questions) }, isPerfect, navigate)
      return
    }
    alphabet.afterQuestion(index + 1)
    setIndex((i) => i + 1)
    setPhase('answering')
  }

  function check() {
    if (isTypeQuestion) {
      if (typedAnswer.trim() === '') return
      setPhase('checked')
      const correct = typedAnswer.trim().toLowerCase() === correctAnswer.toLowerCase()
      reportAnswer(correct)
      if (correct) {
        setCorrectCount((c) => c + 1)
      } else {
        setWrongQuestions((prev) => [...prev, current])
        setShakeInput(true)
        setTimeout(() => setShakeInput(false), 320)
      }
    } else {
      if (selected === null) return
      setPhase('checked')
      const correct = selected === current.answerIndex
      reportAnswer(correct)
      if (correct) {
        setCorrectCount((c) => c + 1)
      } else {
        setWrongQuestions((prev) => [...prev, current])
      }
    }
  }

  async function next() {
    if (index + 1 >= total) {
      const finalCorrect = correctCount
      const isPerfect = lessonPassed(moduleId, finalCorrect, total)
      let xpEarned = isPerfect ? 20 : 0

      if (authenticated) {
        try {
          await pendingAnswerRef.current
          const r = await api.completeLesson({
            moduleId,
            lessonId,
            correct: finalCorrect,
            total
          })
          setProgress(progressFromDto(r.progress))
          xpEarned = r.xpEarned + answerXpRef.current
        } catch {
          applyOfflineProgress(isPerfect, xpEarned)
        }
      } else {
        applyOfflineProgress(isPerfect, xpEarned)
      }

      alphabet.finish({
        kind: 'result',
        moduleId,
        lessonId,
        correct: finalCorrect,
        total,
        xpEarned,
        wrongQuestions,
        verbs: uniqueVerbs(questions)
      }, isPerfect, navigate)
      return
    }
    alphabet.afterQuestion(index + 1)
    setIndex((i) => i + 1)
    setSelected(null)
    setTypedAnswer('')
    setPhase('answering')
  }

  // Input display styling for type questions
  const inputBg = phase === 'checked'
    ? isCorrect ? 'bg-navy' : 'bg-ruby/15'
    : 'bg-cream-tile'
  const inputText = phase === 'checked' && isCorrect ? 'text-cream' : 'text-jewelInk'
  const inputBorder = phase === 'checked' && !isCorrect
    ? 'border-ruby'
    : 'border-jewelInk'

  return (
    <div className="flex flex-col min-h-full bg-cream">
      {/* Top: close + progress */}
      <div
        className="sticky top-0 z-30 bg-cream/95 backdrop-blur-sm"
        style={{ paddingTop: 'var(--safe-t)' }}
      >
        <div className="mn-kilim" />
        <div className="px-5 py-3 flex items-center gap-3">
          <button
            onClick={() => navigate(exitTo)}
            className="shrink-0 w-11 h-11 rounded-xl bg-cream-tile border-[1.5px] border-jewelInk flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-75"
            style={{ boxShadow: '2px 2px 0 #15100A' }}
            aria-label="Назад"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path
                d="M10 3 L4 8 L10 13"
                stroke="#15100A"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div
            className="flex-1 h-3 bg-cream-deep border-[1.5px] border-jewelInk rounded-full overflow-hidden"
            style={{ boxShadow: 'inset 1px 1px 0 rgba(21,16,10,0.1)' }}
          >
            <div
              className="h-full bg-navy transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="shrink-0 text-right min-w-[60px]">
            <div className="font-sans text-[13px] font-bold text-jewelInk tabular-nums">
              <span>{questionNumber}</span>
              <span className="text-jewelInk-hint">/{total}</span>
            </div>
            {geoQuestion && geoTotal && (
              <div className="font-geo text-[10px] text-jewelInk-mid leading-none mt-0.5">
                {geoQuestion} / {geoTotal}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Question + answer area */}
      <div
        key={current.id}
        className="flex-1 px-5 pt-6"
        style={{ paddingBottom: isSentenceBuilder ? 'calc(var(--safe-b) + 24px)' : isTypeQuestion ? '16px' : 'calc(var(--safe-b) + 110px)' }}
      >
        {isSentenceBuilder ? (
          <SentenceBuilderCard
            key={current.id}
            question={current}
            onAnswer={handleSentenceBuilderAnswer}
            afterFeedback={current.verb && <LessonVerbChip hit={current.verb} />}
          />
        ) : isAudioChoice ? (
          <AudioChoiceCard key={current.id} question={current} revealed={phase === 'checked'} />
        ) : (
          <>
            <div className="mn-eyebrow mb-2">
              {isTypeQuestion
                ? `напиши по-грузински · ${geoQuestion ?? questionNumber}`
                : `вопрос № ${questionNumber}${geoQuestion ? ` · ${geoQuestion}` : ''}`}
            </div>
            <h2 className="font-sans text-[22px] font-extrabold text-jewelInk leading-tight">
              {current.question}
            </h2>
          </>
        )}

        {isTypeQuestion ? (
          /* ── Type-answer mode ── */
          <div className="mt-6">
            {/* Input display */}
            <div
              className={`h-[56px] w-full border-[1.5px] rounded-xl flex items-center justify-center
                px-4 relative transition-all duration-150
                ${inputBg} ${inputBorder} ${inputText}
                ${shakeInput ? 'anim-shake' : ''}`}
              style={{ boxShadow: '2px 2px 0 #15100A' }}
            >
              {typedAnswer.length > 0 ? (
                <span className="font-geo text-[22px] font-bold text-center">
                  {typedAnswer}
                </span>
              ) : (
                <span className="font-geo text-[22px] font-bold text-jewelInk/30">
                  ანბანი...
                </span>
              )}
              {/* Gold blinking cursor — only while answering and value is present */}
              {phase === 'answering' && (
                <span
                  className="absolute bottom-[10px] left-1/2 -translate-x-1/2 w-5 h-0.5 bg-gold cursor-blink"
                  style={{ marginLeft: typedAnswer.length > 0 ? `${typedAnswer.length * 6}px` : '0' }}
                />
              )}
              {/* Gold inner hairline on correct */}
              {phase === 'checked' && isCorrect && (
                <span className="absolute inset-[3px] border border-gold/50 rounded-[10px] pointer-events-none" />
              )}
            </div>

            {/* Feedback banner */}
            {phase === 'checked' && (
              <div data-feedback><FeedbackBanner
                isCorrect={isCorrect}
                body={
                  isCorrect
                    ? (current.explanation || 'Хорошо запомнил — так держать.')
                    : `правильно: ${correctAnswer}`
                }
              /></div>
            )}
          </div>
        ) : (
          /* ── Choice / Audio-choice mode ── */
          <>
            <div className="mt-6 flex flex-col gap-3">
              {current.options.map((opt, i) => {
                const isSelected = i === selected
                const isAnswer = i === current.answerIndex

                let tileClasses =
                  'bg-cream-tile border-jewelInk text-jewelInk'
                let shadowStyle = '3px 3px 0 #15100A'

                if (phase === 'answering' && isSelected) {
                  tileClasses = 'bg-navy border-jewelInk text-cream'
                }
                if (phase === 'checked') {
                  if (isAnswer) {
                    tileClasses = 'bg-navy border-jewelInk text-cream'
                  } else if (isSelected) {
                    tileClasses = 'bg-ruby border-jewelInk text-cream'
                    shadowStyle = '1px 1px 0 #15100A'
                  } else {
                    tileClasses = 'bg-cream-tile border-jewelInk/25 text-jewelInk/40'
                    shadowStyle = 'none'
                  }
                }

                const badgeLabel = isAudioChoice
                  ? (['ა', 'ბ', 'გ', 'დ'][i] ?? String.fromCharCode(97 + i))
                  : String.fromCharCode(97 + i)

                return (
                  <button
                    key={i}
                    disabled={phase === 'checked'}
                    onClick={() => setSelected(i)}
                    className={`w-full text-left px-4 py-4 border-[1.5px] rounded-xl font-sans text-[15px] font-semibold transition-all duration-75 active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-3 ${tileClasses}`}
                    style={{ boxShadow: shadowStyle }}
                  >
                    <span
                      className={`shrink-0 w-7 h-7 rounded-md border-[1.5px] flex items-center justify-center text-[12px] font-extrabold ${
                        isAudioChoice ? 'font-geo' : 'font-sans uppercase'
                      } ${
                        phase === 'checked' && isAnswer
                          ? 'bg-cream text-ruby border-cream'
                          : 'bg-cream-deep text-jewelInk border-jewelInk/30'
                      }`}
                    >
                      {badgeLabel}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {phase === 'checked' && isAnswer && (
                      <svg width="18" height="18" viewBox="0 0 18 18" className="text-cream shrink-0">
                        <path
                          d="M3 9 L7 13 L15 4"
                          stroke="currentColor"
                          strokeWidth="2.8"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>
                )
              })}
            </div>

            {phase === 'checked' && (
              <div data-feedback><FeedbackBanner
                isCorrect={isCorrect}
                topMargin="mt-6"
                body={
                  isAudioChoice
                    ? isCorrect
                      ? (
                          <>
                            <span className="font-geo text-[28px] font-bold block leading-tight">
                              {current.transcript ?? current.lemma}
                            </span>
                            {current.lemma && (
                              <span className="font-sans text-[12px] opacity-70 block mt-0.5">
                                {current.lemma}
                              </span>
                            )}
                          </>
                        )
                      : `правильно: ${correctAnswer}`
                    : current.explanation ||
                      (isCorrect
                        ? 'Хорошо запомнил — так держать.'
                        : 'Запомни правильный вариант и идём дальше.')
                }
              /></div>
            )}
          </>
        )}

        {/* Verb card entry: only after the answer — the card shows every form of the verb. */}
        {phase === 'checked' && current.verb && <LessonVerbChip key={current.id} hit={current.verb} />}
      </div>

      {/* Action bar — sentence-builder manages its own buttons inline */}
      {!isSentenceBuilder && (isTypeQuestion ? (
        /* For type questions: keyboard + check button at bottom */
        <div className="sticky bottom-0 left-0 right-0 z-20" style={{ paddingBottom: 'var(--safe-b)' }}>
          <GeorgianKeyboard
            value={typedAnswer}
            onChange={setTypedAnswer}
            disabled={phase === 'checked'}
          />
          <div className="px-5 pt-3 pb-4 bg-cream/95 backdrop-blur-sm border-t border-jewelInk/15">
            {phase === 'answering' ? (
              <Button variant="primary" disabled={typedAnswer.trim() === ''} onClick={check}>
                проверить
              </Button>
            ) : (
              <Button variant={isCorrect ? 'green' : 'primary'} onClick={next}>
                {index + 1 >= total ? 'итог →' : 'дальше →'}
              </Button>
            )}
          </div>
        </div>
      ) : (
        /* For choice questions: standard fixed action bar */
        <div
          className="fixed bottom-0 left-0 right-0 max-w-[480px] mx-auto px-5 pt-4 bg-cream/95 backdrop-blur-sm border-t border-jewelInk/15 z-20"
          style={{ paddingBottom: 'calc(var(--safe-b) + 16px)' }}
        >
          {phase === 'answering' ? (
            <Button variant="primary" disabled={selected === null} onClick={check}>
              проверить
            </Button>
          ) : (
            <Button variant={isCorrect ? 'green' : 'primary'} onClick={next}>
              {index + 1 >= total ? 'итог →' : 'дальше →'}
            </Button>
          )}
        </div>
      ))}
    </div>
  )
}
