import React, { useState, useEffect, useRef, useMemo } from 'react'
import { examCodeOf } from '../exam/api'
import { cachedStash, loadStash, onStash } from '../today/stashStore'
import Mascot from '../components/Mascot'
import CourseLevels from '../course/CourseLevels'
import { RankUp, TowardRank } from '../course/RankParts'
import { computeCourse } from '../course/levels'
import ProPaywall, { PaywallTrigger } from '../components/ProPaywall'
import ReferralExtensionCta from '../components/ReferralExtensionCta'
import DashboardTopBar from '../components/DashboardTopBar'
import GiftBanner from '../gift/GiftBanner'
import OnboardingSpotlight from '../components/OnboardingSpotlight'
import MilestoneBanner, { XP_MILESTONES, STREAK_MILESTONES } from '../components/MilestoneBanner'
import TreatShop from '../components/TreatShop'
import FeedingAnimation from '../components/FeedingAnimation'
import { CatalogDto, ProgressState, Screen } from '../types'
import { UserLevel } from './Onboarding'
import TodayCard from '../daily/TodayCard'
import StreakFreezeNote from '../today/StreakFreezeNote'
import Header from '../components/Header'
import { appEvents } from '../analytics/appEvents'
import { feedback } from '../api'
import { isNewcomer, lessonEntry } from '../entryFlow'

const XP_THRESHOLDS = Object.keys(XP_MILESTONES).map(Number)
const STREAK_THRESHOLDS = Object.keys(STREAK_MILESTONES).map(Number)

interface Props {
  catalog: CatalogDto
  progress: ProgressState
  todayLessons: number
  userLevel: UserLevel
  isPro: boolean
  isTrialActive?: boolean
  trialDaysLeft?: number
  shouldShowReferralExtensionCta?: boolean
  /** Active contextual-onboarding hint key (or null) — surfaces a single gentle nudge. */
  onboardingHint?: string | null
  /** Reports the nudge as shown so the backend doesn't surface it again. */
  onHintSeen?: (hint: string) => void
  /** Clears the active hint for the rest of the session (acted on or dismissed). */
  onHintDismiss?: () => void
  onPurchaseSuccess: () => void
  onProgressUpdate?: (patch: Partial<ProgressState>) => void
  navigate: (s: Screen) => void
  /** «Сегодня» — Бомбора и план дня; «Курс» — все модули по разделам. */
  view?: 'today' | 'course'
}

function pluralDays(n: number): string {
  const mod100 = n % 100
  const mod10 = n % 10
  if (mod100 >= 11 && mod100 <= 14) return 'дней'
  if (mod10 === 1) return 'день'
  if (mod10 >= 2 && mod10 <= 4) return 'дня'
  return 'дней'
}

/**
 * Dashboard — Minanka pilot.
 *
 * Board game tiles + Georgian enamel palette.
 * Learning-design: module numbers use Georgian numeral letters (ა=1, ბ=2, გ=3),
 * module icons use meaningful Georgian letters that tie into what's taught,
 * product signature is a tiny kilim strip at the top.
 */
export default function Dashboard({ catalog, progress, todayLessons, userLevel, isPro, isTrialActive = false, trialDaysLeft = 0, shouldShowReferralExtensionCta = false, onboardingHint = null, onHintSeen, onHintDismiss, onPurchaseSuccess, onProgressUpdate, navigate, view = 'today' }: Props) {
  // Что надето на Бомборе из подарков дня.
  const [stash, setStashLocal] = useState(cachedStash)
  useEffect(() => { loadStash(); return onStash(setStashLocal) }, [])
  const hasAccess = isPro || isTrialActive
  const [paywall, setPaywall] = useState<{ trigger: PaywallTrigger } | null>(null)

  // Auto-open paywall when arrived via deep link "?paywall=1" — used by the
  // bot's "💳 Оплатить подписку" button so users land straight on the sheet.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    if (params.get('paywall') === '1' && !isPro) {
      // Кнопка сообщения «даю скидку»: сначала включаем скидку, потом показываем цены — уже со скидкой.
      if (params.get('offer') === 'discount') {
        feedback.paywallDiscount().catch(() => {}).finally(() => setPaywall({ trigger: 'module' }))
      } else {
        setPaywall({ trigger: 'module' })
      }
      // Напоминание, о котором человек сам попросил после «Пока не нужно», — его кнопка привела сюда.
      if (params.get('src') === 'push_paywall_reminder') appEvents.followUp('reminder_opened')
      // Strip the query so a manual reload doesn't keep popping the paywall
      const url = new URL(window.location.href)
      url.searchParams.delete('paywall')
      url.searchParams.delete('offer')
      window.history.replaceState({}, '', url.toString())
    }
  }, [isPro])

  // Курс по уровням A1 → A2 → B1 → B2, ступени и ранги — course/levels.ts.
  const course = useMemo(() => computeCourse(catalog.modules, progress.completedLessons, progress.passedExams), [catalog.modules, progress.completedLessons, progress.passedExams])
  // Milestone banner — shown when XP or streak crosses a threshold for the first time
  const [milestone, setMilestone] = useState<{ type: 'xp' | 'streak'; value: number } | null>(null)
  const prevProgressRef = useRef<ProgressState | null>(null)

  // Treat shop state
  const [treatShopOpen, setTreatShopOpen] = useState(false)
  const [feedingAnimation, setFeedingAnimation] = useState<number | null>(null)
  const [feedToast, setFeedToast] = useState<string | null>(null)

  // Detect milestone crossings — show banner once per threshold
  useEffect(() => {
    const prev = prevProgressRef.current
    if (prev) {
      // Check XP milestones
      for (const threshold of XP_THRESHOLDS) {
        if (prev.xp < threshold && progress.xp >= threshold) {
          const key = `bombora_milestone_xp_${threshold}`
          if (!localStorage.getItem(key)) {
            localStorage.setItem(key, '1')
            setMilestone({ type: 'xp', value: threshold })
            break
          }
        }
      }
      // Check streak milestones
      for (const threshold of STREAK_THRESHOLDS) {
        if (prev.streak < threshold && progress.streak >= threshold) {
          const key = `bombora_milestone_streak_${threshold}`
          if (!localStorage.getItem(key)) {
            localStorage.setItem(key, '1')
            setMilestone({ type: 'streak', value: threshold })
            break
          }
        }
      }
    }
    prevProgressRef.current = progress
  }, [progress.xp, progress.streak])

  return (
    // «Сегодня» — ровно в окно, без прокрутки: всё нужное видно сразу. «Курс» — обычная лента.
    <div className={view === 'today' ? 'flex flex-col bg-cream overflow-hidden' : 'flex flex-col min-h-full bg-cream'}
      style={view === 'today' ? { height: '100dvh', paddingBottom: 'var(--safe-b)' } : undefined}>
      {view === 'course' && <Header progress={progress} eyebrow="კურსი" title="Курс" />}
      <RankUp course={course} onNext={() => navigate({ kind: 'course' })} onExam={(code) => navigate({ kind: 'exam', code: examCodeOf(code) })} />
      {view === 'today' && (<>
      {/* ══ Kilim + stats bar ══ */}
      <DashboardTopBar
        progress={progress}
        onNavigateProfile={() => navigate({ kind: 'profile' })}
        onOpenTreatShop={() => setTreatShopOpen(true)}
        rank={<TowardRank course={course} onOpen={() => navigate({ kind: 'course' })} />}
      />

      {/* ══ Заморозка спасла серию — одна строка, один раз ══ */}
      <StreakFreezeNote lastFrozenDay={progress.lastFrozenDay} freezesLeft={progress.streakFreezes ?? 0} />

      {/* ══ Акция «Подари грузинский» — до 7 января, с отсчётом; после конца акции её нет ══ */}
      <div className="px-5 pt-1.5 empty:hidden"><GiftBanner where="home" onOpen={() => navigate({ kind: 'gift' })} /></div>

      {/* ══ Contextual onboarding spotlight (one at a time, time-spread by the backend).
            Highlights the real element to tap so the user learns the actual gesture. ══ */}
      {onboardingHint && (
        <OnboardingSpotlight
          hint={onboardingHint}
          onShown={(h) => onHintSeen?.(h)}
          onDismiss={() => onHintDismiss?.()}
        />
      )}

      {/* ══ Hero — Bombora tamagotchi + greeting ══ */}
      <section className="px-5 pt-2 pb-3 flex-1 min-h-0 flex flex-col overflow-x-hidden overflow-y-auto">
        {/* Сцена с Бомборой забирает остаток высоты (до своего потолка), план дня — сколько ему нужно; лишнее — поровну сверху и снизу. */}
        <div className="flex-1 min-h-0 flex flex-col justify-center">
        {(() => {
          const { greeting, mascotMood: baseMood, satiety, satietyText, suggestion } = computeHero(catalog, progress, todayLessons)
          const availableXp = Math.max(0, progress.xp - progress.xpSpent)
          const hoursSinceFed = progress.lastFedAtUtc
            ? (Date.now() - new Date(progress.lastFedAtUtc).getTime()) / (1000 * 60 * 60)
            : null
          const isHungry = progress.totalTreatsGiven > 0 && hoursSinceFed !== null && hoursSinceFed >= 24
          // Recently fed — Bombora stays sated for a window after eating
          const recentlyFed = hoursSinceFed !== null && hoursSinceFed < 2
          // Satiety tier derived from the last treat: 0-1 → tier 1 (snack), 2-3 → tier 2 (meal), 4 → tier 3 (feast)
          const satietyTier: 1 | 2 | 3 =
            progress.lastTreatIndex == null
              ? 1
              : progress.lastTreatIndex >= 4
                ? 3
                : progress.lastTreatIndex >= 2
                  ? 2
                  : 1
          // Priority: unlock celebration > sated (recently fed) > hungry > baseline
          const mascotMood: 'happy' | 'cheer' | 'think' | 'guide' | 'sleep' | 'hungry' | 'sated' =
            recentlyFed ? 'sated' : isHungry ? 'hungry' : baseMood
          // Single status line — chooses the most contextual message
          const statusLine = recentlyFed
            ? 'Бомбора доволен 💛'
            : isHungry
              ? 'проголодался — покорми'
              : satietyText
          const statusTone = recentlyFed
            ? 'text-ruby'
            : isHungry
              ? 'text-gold-deep'
              : 'text-jewelInk-mid'
          const bowlFill = Math.min(3, todayLessons)
          return (
            <>
              {/* Сцена «Сегодня»: Бомбора с репликой и подарок дня; под ними — план и большая кнопка. */}
              <TodayCard
                lesson={suggestion}
                navigate={navigate}
                streak={progress.streak}
                playedToday={todayLessons > 0 || progress.lastPlayedDate === localToday()}
                firstTime={isNewcomer(progress)}
                // «Что нового» про призы — не на пути к первому уроку: новичку оно покажется после него.
                hasXp={progress.xp > 0 && !isNewcomer(progress)}
                onFeed={() => navigate({ kind: 'bombora-home' })}
                greeting={isHungry ? 'Я проголодался — покорми' : recentlyFed ? 'Вкусно! Спасибо' : greeting.line1}
                mascot={(mood) => (
                  <div className="relative" title={statusLine}>
                    <Mascot mood={mood ?? mascotMood} satietyTier={satietyTier} size={104} wear={stash.wear} />
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-1" aria-hidden="true">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className={`w-2.5 h-2.5 rounded-full border-2 ${i < bowlFill ? 'bg-gold border-gold' : 'bg-cream-deep border-jewelInk/30'}`} />
                      ))}
                    </div>
                  </div>
                )}
              />
            </>
          )
        })()}
        </div>
      </section>
      </>)}

      {/* ══ Module sections ══ */}
      {(() => {

        return (
          <>
          {/* Trial banner — visible while trial is active (not for Pro users) */}
          {isTrialActive && !isPro && trialDaysLeft > 0 && (
            <div className="px-5 pt-2 pb-1 flex flex-col gap-2">
              <div
                className="jewel-tile px-4 py-3 flex items-center gap-3"
                style={{ background: '#FBF6EC' }}
              >
                <div className="relative z-[1] text-[22px] leading-none shrink-0">⭐</div>
                <div className="relative z-[1] flex-1 min-w-0">
                  <div className="font-sans text-[13px] font-extrabold text-jewelInk leading-tight">
                    Бесплатный период — {trialDaysLeft} {pluralDays(trialDaysLeft)} осталось
                  </div>
                  <div className="font-sans text-[11px] text-jewelInk-mid mt-0.5">
                    Все модули открыты — учи грузинский без ограничений
                  </div>
                </div>
                <button
                  onClick={() => setPaywall({ trigger: 'module' })}
                  className="relative z-[1] shrink-0 px-3 py-1.5 rounded-lg font-sans text-[11px] font-extrabold"
                  style={{ background: '#F5B820', color: '#15100A', border: '1.5px solid #15100A' }}
                >
                  купить
                </button>
              </div>
              {/* Within the last few days of trial, surface the extension CTA so the user
                  can earn +7d by inviting a friend instead of paying. */}
              {shouldShowReferralExtensionCta && <ReferralExtensionCta variant="block" />}
            </div>
          )}

          {/* Trial-expired banner — no active Pro AND no active trial.
              Shows "Pro закончился / триал истёк" with both buy and extend-via-referral options. */}
          {!isPro && !isTrialActive && shouldShowReferralExtensionCta && (
            <div className="px-5 pt-2 pb-1 flex flex-col gap-2">
              <div
                className="jewel-tile px-4 py-3 flex items-center gap-3"
                data-testid="trial-expired-banner"
                style={{ background: '#FBF6EC' }}
              >
                <div className="relative z-[1] text-[22px] leading-none shrink-0">🔒</div>
                <div className="relative z-[1] flex-1 min-w-0">
                  <div className="font-sans text-[13px] font-extrabold text-jewelInk leading-tight">
                    Бесплатный доступ закончился
                  </div>
                  <div className="font-sans text-[11px] text-jewelInk-mid mt-0.5">
                    Оформи Pro или пригласи друга — продли доступ бесплатно.
                  </div>
                </div>
                <button
                  onClick={() => setPaywall({ trigger: 'module' })}
                  className="relative z-[1] shrink-0 px-3 py-1.5 rounded-lg font-sans text-[11px] font-extrabold"
                  style={{ background: '#F5B820', color: '#15100A', border: '1.5px solid #15100A' }}
                >
                  купить
                </button>
              </div>
              <ReferralExtensionCta variant="block" />
            </div>
          )}
          {view === 'course' && (
            <CourseLevels course={course} hasAccess={hasAccess} navigate={navigate} onPaywall={() => setPaywall({ trigger: 'module' })} />
          )}
          </>
        )
      })()}

      {/* ══ Bottom kilim strip — symmetry with top ══ */}
      {view !== 'today' && (
        <div className="mt-auto">
          <div className="mn-kilim opacity-70" />
        </div>
      )}

      {/* Отступ под нижнюю панель — для ленты «Курса»; у «Сегодня» его уже даёт padding корня. */}
      {view !== 'today' && <div style={{ height: 'calc(var(--safe-b) + 12px)' }} />}

      {/* Pro Paywall */}
      {paywall && (
        <ProPaywall
          trigger={paywall.trigger}
          onClose={() => setPaywall(null)}
          onAskQuestion={() => navigate({ kind: 'feedback', from: 'paywall' })}
          onPurchaseSuccess={() => {
            setPaywall(null)
            onPurchaseSuccess()
          }}
        />
      )}

      {/* Milestone banner — slides up from bottom on first XP/streak threshold */}
      {milestone && (
        <MilestoneBanner
          type={milestone.type}
          value={milestone.value}
          onDismiss={() => setMilestone(null)}
        />
      )}

      {/* Treat shop modal */}
      {treatShopOpen && (
        <TreatShop
          availableXp={Math.max(0, progress.xp - progress.xpSpent)}
          totalTreatsGiven={progress.totalTreatsGiven}
          onFed={(r) => {
            setTreatShopOpen(false)
            onProgressUpdate?.({
              xpSpent: r.xpSpent,
              totalTreatsGiven: r.totalTreatsGiven,
              lastFedAtUtc: r.lastFedAtUtc,
              lastTreatIndex: r.lastTreatIndex,
            })
            setFeedingAnimation(r.treatIndex)
          }}
          onClose={() => setTreatShopOpen(false)}
        />
      )}

      {/* Per-treat feeding animation overlay */}
      {feedingAnimation !== null && (
        <FeedingAnimation
          treatIndex={feedingAnimation}
          onComplete={() => {
            setFeedingAnimation(null)
            setFeedToast('Бомбора доволен! მადლობა 💛')
            setTimeout(() => setFeedToast(null), 2500)
          }}
        />
      )}

      {/* Feed success toast */}
      {feedToast && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl bg-jewelInk text-cream font-sans text-[14px] font-bold shadow-lg"
          style={{ bottom: 'calc(var(--safe-b) + 24px)' }}
        >
          {feedToast}
        </div>
      )}
    </div>
  )
}

/** Сегодняшняя дата YYYY-MM-DD в том же виде, что lastPlayedDate (из lastPlayedAtUtc). */
function localToday(): string {
  return new Date().toISOString().slice(0, 10)
}

type SatietyLevel = 'hungry' | 'snack' | 'fed' | 'full' | 'sleeping'

function computeHero(
  catalog: CatalogDto,
  progress: ProgressState,
  todayLessons: number
): {
  greeting: { line1: string; line2: string }
  mascotMood: 'happy' | 'cheer' | 'think' | 'guide' | 'sleep'
  satiety: SatietyLevel
  satietyText: string
  suggestion: {
    eyebrow: string
    title: string
    subtitle: string
    screen: Screen
  } | null
} {
  const totalDone = Object.values(progress.completedLessons).reduce(
    (s, arr) => s + arr.length,
    0
  )
  const totalAvailable = catalog.modules.reduce(
    (s, m) => s + m.lessons.length,
    0
  )
  const allDone = totalDone >= totalAvailable && totalAvailable > 0

  // Find next incomplete lesson across modules (in order)
  let nextModule: typeof catalog.modules[0] | null = null
  let nextLesson: { id: number; title: string; short: string } | null = null
  for (const m of catalog.modules) {
    if (m.lessons.length === 0) continue
    const done = new Set(progress.completedLessons[m.id] ?? [])
    const incomplete = m.lessons.find((l) => !done.has(l.id))
    if (incomplete) {
      nextModule = m
      nextLesson = incomplete
      break
    }
  }

  // Days since last played
  const daysSincePlayed = progress.lastPlayedDate
    ? Math.floor(
        (Date.now() - new Date(progress.lastPlayedDate).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : -1

  // Tamagotchi satiety
  let satiety: SatietyLevel
  let satietyText: string

  if (daysSincePlayed > 2) {
    satiety = 'sleeping'
    satietyText = 'скучает по тебе'
  } else if (todayLessons === 0) {
    satiety = 'hungry'
    satietyText = 'ждёт приключений'
  } else if (todayLessons === 1) {
    satiety = 'snack'
    satietyText = 'разогревается'
  } else if (todayLessons === 2) {
    satiety = 'fed'
    satietyText = 'в ударе!'
  } else {
    satiety = 'full'
    satietyText = 'მშვენივრად!'
  }

  // Dynamic greeting tied to satiety
  let greeting: { line1: string; line2: string }
  let mascotMood: 'happy' | 'cheer' | 'think' | 'guide' | 'sleep'

  if (totalDone === 0) {
    greeting = { line1: 'Привет!', line2: 'Давай начнём' }
    mascotMood = 'cheer'
    satiety = 'hungry'
    satietyText = 'готова к знакомству'
  } else if (satiety === 'sleeping') {
    greeting = { line1: 'О, привет!', line2: 'Бомбора соскучилась' }
    mascotMood = 'sleep'
  } else if (allDone && satiety === 'full') {
    greeting = { line1: 'Все пройдено!', line2: 'Бомбора гордится' }
    mascotMood = 'cheer'
  } else if (satiety === 'full') {
    greeting = { line1: 'Какой день!', line2: 'Бомбора в восторге' }
    mascotMood = 'cheer'
  } else if (satiety === 'fed') {
    greeting = { line1: 'Отлично идём!', line2: 'Хочешь ещё?' }
    mascotMood = 'happy'
  } else if (satiety === 'snack') {
    greeting = { line1: 'Хорошее начало!', line2: 'Продолжим?' }
    mascotMood = 'happy'
  } else if (progress.streak >= 3) {
    greeting = { line1: `${progress.streak} ${pluralDays(progress.streak)} подряд!`, line2: 'Не останавливайся' }
    mascotMood = 'guide'
  } else {
    greeting = { line1: 'Бомбора ждёт!', line2: 'Погнали учиться' }
    mascotMood = 'guide'
  }

  // Suggestion
  let suggestion: {
    eyebrow: string
    title: string
    subtitle: string
    screen: Screen
  } | null = null

  if (nextModule && nextLesson) {
    if (todayLessons > 0 && satiety !== 'hungry') {
      // User already did lessons today — celebrate, then suggest more
      suggestion = {
        eyebrow: 'молодец! ещё?',
        title: nextLesson.title,
        subtitle: `${nextModule.title} · урок ${nextModule.lessons.findIndex((l) => l.id === nextLesson!.id) + 1}`,
        screen: lessonEntry(nextModule.id, nextLesson.id, progress)
      }
    } else {
      suggestion = {
        eyebrow: satiety === 'hungry' || satiety === 'sleeping' ? 'начать урок' : 'следующий урок',
        title: nextLesson.title,
        subtitle: `${nextModule.title} · урок ${nextModule.lessons.findIndex((l) => l.id === nextLesson!.id) + 1}`,
        screen: lessonEntry(nextModule.id, nextLesson.id, progress)
      }
    }
  } else if (allDone) {
    suggestion = {
      eyebrow: 'повторение',
      title: 'Прокачай словарь',
      subtitle: 'Квиз по твоим словам',
      screen: { kind: 'vocabulary-list' }
    }
  }

  return { greeting, mascotMood, satiety, satietyText, suggestion }
}

