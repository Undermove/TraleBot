import React, { useState, useEffect, useRef } from 'react'
import { cachedStash, loadStash, onStash } from '../today/stashStore'
import Mascot from '../components/Mascot'
import KilimProgress from '../components/KilimProgress'
import { modulesBeforeExam } from '../coursemap/line'
import ProBadge from '../components/ProBadge'
import ProPaywall, { PaywallTrigger } from '../components/ProPaywall'
import ReferralExtensionCta from '../components/ReferralExtensionCta'
import DashboardTopBar from '../components/DashboardTopBar'
import OnboardingSpotlight from '../components/OnboardingSpotlight'
import MilestoneBanner, { XP_MILESTONES, STREAK_MILESTONES } from '../components/MilestoneBanner'
import TreatShop from '../components/TreatShop'
import FeedingAnimation from '../components/FeedingAnimation'
import { CatalogDto, ModuleDto, ProgressState, Screen, PRO_MODULE_IDS } from '../types'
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

/** Порядок плиток внутри раздела «Курса»: начатое, потом открытое, потом пройденное, закрытое — в конце. */
function tileRank(m: ModuleDto, done: number, locked: boolean): number {
  if (locked) return 3
  if (m.lessons.length > 0 && done >= m.lessons.length) return 2
  return done > 0 ? 0 : 1
}

// Ordered unlock chain for beginners: each section unlocks when the previous is fully done
const UNLOCK_CHAIN = ['basics', 'grammar', 'vocab', 'advanced']

function pluralDays(n: number): string {
  const mod100 = n % 100
  const mod10 = n % 10
  if (mod100 >= 11 && mod100 <= 14) return 'дней'
  if (mod10 === 1) return 'день'
  if (mod10 >= 2 && mod10 <= 4) return 'дня'
  return 'дней'
}

function getSectionProgress(
  modules: ModuleDto[],
  completedLessons: Record<string, number[]>
): { total: number; done: number } {
  let total = 0
  let done = 0
  for (const m of modules) {
    total += m.lessons.length
    done += (completedLessons[m.id] ?? []).length
  }
  return { total, done }
}

function isSectionUnlocked(
  key: string,
  sections: Array<{ key: string; modules: ModuleDto[] }>,
  completedLessons: Record<string, number[]>
): boolean {
  if (key === 'basics' || key === 'myvocab') return true
  const idx = UNLOCK_CHAIN.indexOf(key)
  if (idx <= 0) return true
  const prevKey = UNLOCK_CHAIN[idx - 1]
  const prevSection = sections.find((s) => s.key === prevKey)
  if (!prevSection) return true
  const { total, done } = getSectionProgress(prevSection.modules, completedLessons)
  return total > 0 && done >= total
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
  const isBeginner = userLevel === 'beginner'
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

  // Section data — defined early so unlock logic can reference them
  const basicsIds = ['alphabet-progressive', 'intro', 'numbers', 'my-day', 'city', 'city-food']
  const examPassedAt = progress.passedExams?.A1 ?? null
  const examModules = new Set(modulesBeforeExam('A1'))
  const grammarIds = ['pronouns', 'present-tense', 'cases', 'postpositions', 'adjectives']
  const vocabIds = ['cafe', 'shopping', 'taxi', 'doctor', 'emergency']
  const advancedIds = [
    'verb-classes', 'version-vowels', 'preverbs', 'imperfect', 'aorist',
    'future-tense',
    'pronoun-declension', 'conditionals', 'imperative', 'verbs-of-movement',
  ]

  const basics = catalog.modules.filter((m) => basicsIds.includes(m.id))
  const grammar = catalog.modules.filter((m) => grammarIds.includes(m.id))
  const vocab = catalog.modules.filter((m) => vocabIds.includes(m.id))
  const advanced = catalog.modules.filter((m) => advancedIds.includes(m.id))
  const myVocab = catalog.modules.filter((m) => m.id === 'my-vocabulary')

  const sections = [
    { key: 'basics', label: 'основы', geoLabel: 'საფუძვლები', modules: basics, accent: 'navy' as const },
    { key: 'grammar', label: 'грамматика', geoLabel: 'გრამატიკა', modules: grammar, accent: 'navy' as const },
    { key: 'vocab', label: 'лексика по темам', geoLabel: 'ლექსიკა', modules: vocab, accent: 'gold' as const },
    { key: 'advanced', label: 'продвинутое', geoLabel: 'გაღრმავება', modules: advanced, accent: 'ruby' as const },
    // Словарь — своя вкладка внизу, в «Курсе» его нет.
  ]

  // Sections currently playing the one-time unlock animation
  const [animatingSections, setAnimatingSections] = useState<Set<string>>(new Set())
  // Temporary mascot cheer after unlock sequence (step 5: 500ms in, lasts 2s)
  const [mascotCheering, setMascotCheering] = useState(false)

  // Milestone banner — shown when XP or streak crosses a threshold for the first time
  const [milestone, setMilestone] = useState<{ type: 'xp' | 'streak'; value: number } | null>(null)
  const prevProgressRef = useRef<ProgressState | null>(null)

  // Treat shop state
  const [treatShopOpen, setTreatShopOpen] = useState(false)
  const [feedingAnimation, setFeedingAnimation] = useState<number | null>(null)
  const [feedToast, setFeedToast] = useState<string | null>(null)

  // Detect newly unlocked sections on mount — play the one-time animation sequence
  useEffect(() => {
    if (!isBeginner) return
    try {
      const saved = localStorage.getItem('bombora_unlocked_once')
      const prevSeen = new Set<string>(saved ? JSON.parse(saved) : [])

      const newlyUnlocked: string[] = []
      for (const section of sections) {
        if (section.key === 'basics' || section.key === 'myvocab') continue
        if (
          isSectionUnlocked(section.key, sections, progress.completedLessons) &&
          !prevSeen.has(section.key)
        ) {
          newlyUnlocked.push(section.key)
        }
      }

      if (newlyUnlocked.length > 0) {
        // Persist so animation only plays once per section unlock
        localStorage.setItem(
          'bombora_unlocked_once',
          JSON.stringify([...prevSeen, ...newlyUnlocked])
        )
        setAnimatingSections(new Set(newlyUnlocked))
        // Bombora cheers at 500ms (step 5 of animation sequence)
        const cheerTimer = setTimeout(() => {
          setMascotCheering(true)
          setTimeout(() => setMascotCheering(false), 2000)
        }, 500)
        // Clear animation classes after 600ms (sequence complete)
        const clearTimer = setTimeout(() => setAnimatingSections(new Set()), 600)
        return () => { clearTimeout(cheerTimer); clearTimeout(clearTimer) }
      }
    } catch { /* ignore storage errors */ }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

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
      {view === 'today' && (<>
      {/* ══ Kilim + stats bar ══ */}
      <DashboardTopBar
        progress={progress}
        onNavigateProfile={() => navigate({ kind: 'profile' })}
        onOpenTreatShop={() => setTreatShopOpen(true)}
      />

      {/* ══ Заморозка спасла серию — одна строка, один раз ══ */}
      <StreakFreezeNote lastFrozenDay={progress.lastFrozenDay} freezesLeft={progress.streakFreezes ?? 0} />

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
      <section className="px-5 pt-1 pb-3 flex-1 min-h-0 flex flex-col overflow-x-hidden overflow-y-auto">
        {/* my-auto: по центру, когда место есть; когда нет — от верха, а не под счётчики. */}
        <div className="my-auto">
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
            mascotCheering ? 'cheer' : recentlyFed ? 'sated' : isHungry ? 'hungry' : baseMood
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
        const moduleIcons: Record<string, string> = {
          'alphabet-progressive': 'ა', 'alphabet': 'ა', 'numbers': '①', 'my-day': 'დ', 'city': 'ქ', 'city-food': 'ყ',
          'postpositions': 'შ', 'adjectives': 'ლ',
          'verb-classes': 'ზ', 'version-vowels': 'უ', 'preverbs': 'და', 'imperfect': 'დ',
          'aorist': 'მ', 'pronoun-declension': 'ი', 'conditionals': 'თ',
          'imperative': 'ბ',
          'verbs-of-movement': 'ზ', 'cases': 'ბ', 'pronouns': 'მ',
          'present-tense': 'დ', 'cafe': 'ყ', 'taxi': 'ტ', 'doctor': 'ე',
          'shopping': 'ხ', 'intro': 'გ', 'emergency': 'ს', 'my-vocabulary': 'ლ',
        }

        const moduleGeoLabels: Record<string, string> = {
          'alphabet-progressive': 'ანბანი', 'alphabet': 'ანბანი',
          'numbers': 'რიცხვები', 'my-day': 'ჩემი დღე', 'city': 'ქალაქი', 'city-food': 'კაფე და ბაზარი', 'postpositions': 'თანდებულები', 'adjectives': 'ზედსართავები',
          'verb-classes': 'ზმნის კლასები', 'version-vowels': 'ვერსია', 'preverbs': 'პრევერბები',
          'imperfect': 'უწყვეტელი', 'aorist': 'წყვეტილი', 'pronoun-declension': 'ბრუნვა',
          'conditionals': 'პირობითი', 'imperative': 'ბრძანება',
          'verbs-of-movement': 'ზმნები', 'cases': 'ბრუნვები',
          'pronouns': 'ნაცვალსახელები', 'present-tense': 'აწმყო', 'cafe': 'კაფე',
          'taxi': 'ტაქსი', 'doctor': 'ექიმი', 'shopping': 'მაღაზია',
          'intro': 'გაცნობა', 'emergency': 'დახმარება', 'my-vocabulary': 'ლექსიკონი',
        }

        const moduleAccents: Record<string, 'navy' | 'ruby' | 'gold'> = {
          'alphabet': 'navy', 'my-day': 'ruby', 'city': 'gold', 'city-food': 'ruby', 'verbs-of-movement': 'ruby', 'cases': 'navy',
          'pronouns': 'ruby', 'present-tense': 'navy', 'cafe': 'gold',
          'taxi': 'ruby', 'doctor': 'ruby', 'shopping': 'gold',
          'intro': 'navy', 'emergency': 'ruby', 'my-vocabulary': 'gold',
        }

        let globalIdx = 0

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
          {view === 'course' && sections.map((section) => {
            if (section.modules.length === 0) return null

            // Section-level locking is disabled — users can expand any section.
            // Per-module gating (isProLocked) handles Pro/trial access below.
            const isLocked = false
            const isAnimatingUnlock = animatingSections.has(section.key)

            // Compute locked hint: show when previous section is ≥80% done
            let lockedHint: string | null = null
            if (isLocked) {
              const chainIdx = UNLOCK_CHAIN.indexOf(section.key)
              if (chainIdx > 0) {
                const prevKey = UNLOCK_CHAIN[chainIdx - 1]
                const prevSection = sections.find((s) => s.key === prevKey)
                if (prevSection) {
                  const { total, done } = getSectionProgress(prevSection.modules, progress.completedLessons)
                  if (total > 0 && done / total >= 0.8) {
                    const remaining = total - done
                    lockedHint = remaining === 1
                      ? 'ერთი გაკვეთილი — и раздел откроется'
                      : `Ещё ${remaining} уроков до разблокировки`
                  }
                }
              }
            }

            return (
              <div key={section.key}>
                {/* Section header */}
                {isLocked ? (
                  /* Locked: visual-only, не реагирует на тапы */
                  <div
                    className="w-full px-5 pt-4 pb-3 flex items-center gap-3 opacity-60 transition-opacity duration-200"
                    style={{ pointerEvents: 'none' }}
                    role="button"
                    aria-disabled="true"
                    aria-label="Раздел заблокирован. Пройдите предыдущий раздел, чтобы открыть."
                  >
                    <div className="mn-eyebrow">{section.label}</div>
                    <div className="font-geo text-[10px] text-jewelInk-hint font-semibold">{section.geoLabel}</div>
                    <div className="flex-1 h-px bg-jewelInk/15" />
                    {/* Lock icon — 12×12 padlock */}
                    <svg
                      width="12" height="12" viewBox="0 0 24 24" fill="none"
                      className="shrink-0 text-jewelInk-hint"
                      aria-hidden="true"
                    >
                      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2.5" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </div>
                ) : (
                  /* Unlocked — always expanded; gold pulse animation on first unlock */
                  <div
                    className={`w-full px-5 pt-4 pb-3 flex items-center gap-3${isAnimatingUnlock ? ' unlock-pulse' : ''}`}
                  >
                    <div className="mn-eyebrow">{section.label}</div>
                    <div className="font-geo text-[10px] text-jewelInk-hint font-semibold">{section.geoLabel}</div>
                    <div className="flex-1 h-px bg-jewelInk/15" />
                    <div className="font-sans text-[11px] font-semibold text-jewelInk-mid tabular-nums">
                      {section.modules.length}
                    </div>
                  </div>
                )}

                {/* Hint below locked header — appears when previous section is ≥80% done */}
                {lockedHint && (
                  <div className="font-sans text-[11px] text-jewelInk-hint px-5 pb-2">
                    {lockedHint}
                  </div>
                )}

                {/* Module tiles — always visible (sections can't be collapsed) */}
                {!isLocked && (
                  <section className="px-5 flex flex-col gap-3 pb-2">
                    {[...section.modules]
                      .sort((a, b) =>
                        tileRank(a, (progress.completedLessons[a.id] ?? []).length, !hasAccess && PRO_MODULE_IDS.has(a.id)) -
                        tileRank(b, (progress.completedLessons[b.id] ?? []).length, !hasAccess && PRO_MODULE_IDS.has(b.id)))
                      .map((m, tileIdx) => {
                      const currentIdx = globalIdx++
                      const hasLessons = m.lessons.length > 0
                      const total = m.lessons.length
                      // Сдан рубеж A1 — модули до него пройдены «по рубежу»: уроки в прогресс никто не дописывал.
                      const byExam = hasLessons && examPassedAt !== null && examModules.has(m.id)
                      const done = byExam ? total : (progress.completedLessons[m.id] ?? []).length
                      const isComplete = hasLessons && done === total

                      const geoNumerals = ['ა', 'ბ', 'გ', 'დ', 'ე', 'ვ', 'ზ', 'ჱ', 'თ', 'ი', 'კ', 'ლ']
                      const geoNum = geoNumerals[currentIdx] ?? '?'
                      const icon = moduleIcons[m.id] ?? '?'
                      const moduleGeo = moduleGeoLabels[m.id] ?? ''
                      const accent = moduleAccents[m.id] ?? section.accent
                      const accentBg = accent === 'navy' ? 'bg-navy' : accent === 'ruby' ? 'bg-ruby' : 'bg-gold'
                      const accentText = accent === 'navy' ? 'text-navy' : accent === 'ruby' ? 'text-ruby' : 'text-gold-deep'

                      // During unlock animation: stagger tiles from 300ms (spec step 4); otherwise normal entrance
                      const tileAnimClass = isAnimatingUnlock ? ' tile-appear' : ''
                      const tileAnimDelay = isAnimatingUnlock
                        ? 300 + tileIdx * 60
                        : 120 + currentIdx * 50

                      const isProLocked = !hasAccess && PRO_MODULE_IDS.has(m.id)
                      // Personal vocabulary is fully gated behind subscription — no free quota.
                      const isVocabLocked = !hasAccess && m.id === 'my-vocabulary'
                      const isVocabAtLimit = false // Legacy free-tier limit retired; gating is now binary.

                      return (
                        <button
                          key={m.id}
                          data-testid={`module-tile-${m.id}`}
                          onClick={() => {
                            appEvents.tap(`module-${m.id}`.slice(0, 32))
                            if (isProLocked || isVocabLocked) {
                              setPaywall({ trigger: 'module' })
                            } else if (m.id === 'my-vocabulary') {
                              navigate({ kind: 'vocabulary-list' })
                            } else {
                              navigate({ kind: 'module', moduleId: m.id })
                            }
                          }}
                          className={`jewel-tile jewel-pressable text-left px-4 py-4${tileAnimClass}`}
                          style={{ animationDelay: `${tileAnimDelay}ms` }}
                        >
                          <div className="flex items-center gap-3.5 relative z-[1]">
                            {/* Icon medallion */}
                            <div className="shrink-0 relative">
                              <div
                                className={`w-12 h-12 rounded-xl ${accentBg} border-[1.5px] border-jewelInk flex items-center justify-center${(isProLocked || isVocabLocked) ? ' opacity-60' : ''}`}
                                style={{ boxShadow: '2px 2px 0 #15100A' }}
                              >
                                <span className="font-geo text-[24px] font-extrabold text-cream leading-none">
                                  {icon}
                                </span>
                              </div>
                              <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-cream border-[1.5px] border-jewelInk flex items-center justify-center">
                                <span className={`font-geo text-[9px] font-bold ${accentText} leading-none`}>
                                  {geoNum}
                                </span>
                              </div>
                            </div>

                            {/* Body */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <h2 className="font-sans text-[17px] font-extrabold text-jewelInk leading-tight tracking-tight truncate">
                                  {m.title}
                                </h2>
                                {moduleGeo && (
                                  <span className="font-geo text-[10px] text-jewelInk-hint font-semibold shrink-0">
                                    {moduleGeo}
                                  </span>
                                )}
                                {(isProLocked || isVocabLocked) && (
                                  <span className="shrink-0 ml-auto">
                                    <ProBadge />
                                  </span>
                                )}
                              </div>
                              {hasLessons ? (
                                <div className="flex items-center gap-2 mt-1.5">
                                  <div className="flex-1">
                                    <KilimProgress done={done} total={total} accent={accent} />
                                  </div>
                                  <span className="font-sans text-[11px] font-bold tabular-nums shrink-0">
                                    {byExam ? (
                                      <span className="text-gold-deep" data-testid={`module-by-exam-${m.id}`}>по рубежу</span>
                                    ) : isComplete ? (
                                      <span className="text-gold-deep">✓</span>
                                    ) : isProLocked ? (
                                      <span className="text-jewelInk-hint">{total} уроков</span>
                                    ) : (
                                      <>
                                        <span className={accentText}>{done}</span>
                                        <span className="text-jewelInk-hint">/{total}</span>
                                      </>
                                    )}
                                  </span>
                                </div>
                              ) : (
                                <div className="mt-1">
                                  <span className="font-sans text-[12px] text-jewelInk-mid">
                                    {isVocabLocked ? 'для подписчиков' : 'твои слова · квизы на выбор'}
                                  </span>
                                </div>
                              )}
                            </div>

                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-jewelInk-hint relative z-[1]">
                              <path d="M8 5 L16 12 L8 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </div>
                        </button>
                      )
                    })}
                    {section.key === 'basics' && (
                      <button type="button" data-testid="exam-card-A1" onClick={() => { appEvents.tap('exam-a1'); navigate({ kind: 'exam', code: 'A1' }) }}
                        className="jewel-pressable w-full rounded-2xl border-[1.5px] border-jewelInk bg-navy-deep px-4 py-3.5 text-left text-cream"
                        style={{ boxShadow: '3px 3px 0 #15100A' }}>
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-jewelInk bg-gold font-sans text-[15px] font-extrabold text-jewelInk">A1</div>
                          <div className="min-w-0 flex-1">
                            <div className="font-sans text-[17px] font-extrabold leading-tight">Рубеж A1</div>
                            <div className="mt-0.5 font-sans text-[12.5px] font-semibold leading-snug text-cream/80" data-testid="exam-card-A1-status">
                              {examPassedAt
                                ? `сдан ${new Date(examPassedAt).toLocaleDateString('ru-RU')}`
                                : 'экзамен по всему, что выше · 30 заданий'}
                            </div>
                          </div>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-cream/70">
                            <path d="M8 5 L16 12 L8 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      </button>
                    )}
                  </section>
                )}
              </div>
            )
          })}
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

