import React, { useEffect, useMemo, useState } from 'react'
import Header from '../components/Header'
import Mascot from '../components/Mascot'
import ProPaywall from '../components/ProPaywall'
import KilimProgress from '../components/KilimProgress'
import AlphabetGrid from '../components/AlphabetGrid'
import LetterPopover from '../components/LetterPopover'
import BomboraSays from '../components/BomboraSays'
import ReferralCard from '../components/ReferralCard'
import { RankCard } from '../course/RankParts'
import { computeCourse } from '../course/levels'
import { Snowflake } from '../components/Snowflake'
import { resetSaysMemory } from '../bomboraSays'
import { AlphabetLetterDto, CatalogDto, ProgressState, Screen } from '../types'
import { api } from '../api'
import { BellIcon, DeskIcon, LetterIcon } from '../verbs/ui/icons'

interface Props {
  catalog: CatalogDto
  progress: ProgressState
  setProgress: (p: ProgressState) => void
  isPro: boolean
  isOwner?: boolean
  telegramId?: number | null
  onPurchaseSuccess: () => void
  navigate: (s: Screen) => void
  /** 'invite' — пришли по ссылке на «Позови друга»: карточка сама прокрутится в вид и раскроется. */
  focus?: 'invite'
}

function pickEncouragement(streak: number, totalLessons: number): string {
  if (streak >= 7) return `Стрик ${streak} дн — ты уже привычка!`
  if (streak >= 3) return `Третий день подряд — продолжай.`
  if (totalLessons === 0) return `Открой первый урок — алфавит ждёт.`
  if (totalLessons < 5) return `Уже несколько уроков. Ещё чуть-чуть — и почувствуешь язык.`
  if (totalLessons < 20) return `Половина пути. Грамматика начинает складываться.`
  return `Ты уже знаешь много. Бомбора гордится.`
}

export default function Profile({ catalog, progress, isPro, isOwner = false, telegramId, onPurchaseSuccess, navigate, focus }: Props) {
  const course = useMemo(() => computeCourse(catalog.modules, progress.completedLessons, progress.passedExams), [catalog.modules, progress.completedLessons, progress.passedExams])
  const [showPaywall, setShowPaywall] = useState(false)
  const [activityDates, setActivityDates] = useState<Set<string>>(new Set())
  const [frozenDates, setFrozenDates] = useState<Set<string>>(new Set())
  const [freezesLeft, setFreezesLeft] = useState<number | null>(null)
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null)
  const [showReveal, setShowReveal] = useState(false)
  const [stampFadingOut, setStampFadingOut] = useState(false)

  const modules = catalog.modules
  const totalDone = Object.values(progress.completedLessons).reduce(
    (s, arr) => s + arr.length,
    0
  )
  const encouragement = pickEncouragement(progress.streak, totalDone)

  // Favorite module = module with the highest absolute completion progress
  const favorite = modules
    .filter((m) => m.lessons.length > 0)
    .map((m) => ({
      module: m,
      done: (progress.completedLessons[m.id] ?? []).length,
      total: m.lessons.length
    }))
    .sort((a, b) => b.done - a.done)[0]

  // Build learned letters set and letter data map from catalog + progress
  const { learnedLetters, letterData } = useMemo(() => {
    const alphabetModule = catalog.modules.find((m) => m.id === 'alphabet-progressive')
    const completedIds = new Set(progress.completedLessons['alphabet-progressive'] ?? [])
    const learned = new Set<string>()
    const data = new Map<string, AlphabetLetterDto>()
    for (const lesson of alphabetModule?.lessons ?? []) {
      for (const block of lesson.theory.blocks) {
        if (block.type === 'letters' && block.letters) {
          for (const dto of block.letters) {
            data.set(dto.letter, dto)
            if (completedIds.has(lesson.id)) {
              learned.add(dto.letter)
            }
          }
        }
      }
    }
    return { learnedLetters: learned, letterData: data }
  }, [catalog, progress.completedLessons])

  const learnedCount = learnedLetters.size

  // Georgian name — sourced entirely from Telegram WebApp (no backend needed)
  const tgFirstName: string | undefined = useMemo(() => {
    const tg = (window as any).Telegram?.WebApp
    return tg?.initDataUnsafe?.user?.first_name as string | undefined
  }, [])

  // alphabetDone: every letters lesson of the alphabet-progressive module is completed (ids 1..11;
  // the words lessons after them, ids 12+, do not decide whether the alphabet is learned)
  const alphabetDone = useMemo(() => {
    const alphabetModule = catalog.modules.find((m) => m.id === 'alphabet-progressive')
    if (!alphabetModule || alphabetModule.lessons.length === 0) return false
    const completedIds = progress.completedLessons['alphabet-progressive'] ?? []
    return alphabetModule.lessons.filter((l) => l.id <= 11).every((l) => completedIds.includes(l.id))
  }, [catalog, progress.completedLessons])

  // Trigger 33/33 reveal animation once
  useEffect(() => {
    if (learnedCount === 33 && localStorage.getItem('bombora_alphabet_complete_shown') !== '1') {
      localStorage.setItem('bombora_alphabet_complete_shown', '1')
      setShowReveal(true)
      setStampFadingOut(false)
      const t1 = setTimeout(() => setStampFadingOut(true), 2000)
      const t2 = setTimeout(() => setShowReveal(false), 2300)
      return () => { clearTimeout(t1); clearTimeout(t2) }
    }
  }, [learnedCount])

  useEffect(() => {
    let cancelled = false
    api
      .activityDays(35)
      .then((r) => {
        if (cancelled) return
        // Backend now returns ISO UTC timestamps; convert to user's LOCAL date
        // so playing at 02:00 local lights up today, not yesterday-UTC.
        const local = new Set<string>()
        for (const ts of r.dates) {
          const d = new Date(ts)
          if (isNaN(d.getTime())) continue
          local.add(localDateKey(d))
        }
        setActivityDates(local)
        // Дни, которые закрыла заморозка, — календарные даты (UTC) как есть.
        setFrozenDates(new Set((r.frozenDays ?? []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))))
        if (typeof r.streakFreezes === 'number') setFreezesLeft(r.streakFreezes)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="flex flex-col min-h-full bg-cream">
      <Header
        progress={progress}
        onBack={() => navigate({ kind: 'dashboard' })}
        eyebrow="вкладка"
        title="Мой профиль"
      />
      <div className="mn-kilim" />

      <div
        className="flex-1 px-5 pt-6 pb-in"
        style={{ paddingBottom: 'calc(var(--safe-b) + 40px)' }}
      >
        {/* Hero — Бомбора подбадривает, говорит фразу дня или имя по-грузински */}
        <div className="jewel-tile px-3 py-2.5 mb-3 relative overflow-hidden">
          {isPro && (
            <div
              className="absolute top-0 right-0 z-[2] bg-gold text-jewelInk text-[11px] font-extrabold px-2 py-1 border-l-[1.5px] border-b-[1.5px] border-jewelInk rounded-bl-md"
              style={{ borderTopRightRadius: '14px', animation: 'proBadgeAppear 350ms cubic-bezier(0.34,1.56,0.64,1) both' }}
            >
              ★ PRO
              <div className="font-geo text-[10px] text-gold-deep text-center mt-px">სრული</div>
            </div>
          )}

          <BomboraSays
            encouragement={encouragement}
            cheerMood={progress.streak >= 3 ? 'cheer' : 'happy'}
            firstName={tgFirstName}
            alphabetDone={alphabetDone}
            cornerBadge={isPro}
          />
        </div>

        {/* Ранг по уровням курса: A1.2 · Знакомлюсь и сколько до следующего */}
        <RankCard course={course} onOpen={() => navigate({ kind: 'course' })} />

        {/* Referral — invite friends, get bonus */}
        <ReferralCard focus={focus === 'invite'} />

        {/* Streak heatmap — last 35 days (5 weeks × 7) */}
        <div className="mn-eyebrow mb-2">активность · 35 дней</div>
        <div className="jewel-tile px-4 py-4 mb-5">
          <div className="relative z-[1]">
            <StreakHeatmap activityDates={activityDates} frozenDates={frozenDates} days={35} />
            <div className="font-sans text-[11px] text-jewelInk-mid text-center mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <span>
                {(() => {
                  const activeCount = activeDaysInWindow(activityDates, 35)
                  return activeCount > 0
                    ? `${activeCount} ${plural(activeCount, 'день', 'дня', 'дней')} с активностью`
                    : 'Сделай первый шаг — добавь слово или пройди урок'
                })()}
              </span>
              {frozenInWindow(activityDates, frozenDates, 35) > 0 && (
                <span className="inline-flex items-center gap-1" data-testid="heatmap-legend-frozen">
                  <span className="inline-flex w-3.5 h-3.5 items-center justify-center rounded-[3px] border border-jewelInk" style={{ background: FROZEN_BG }}>
                    <Snowflake size={9} />
                  </span>
                  заморозка
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Quick stats row */}
        <div className="grid grid-cols-4 gap-1 mb-5">
          <StatCard label="стрик" value={`${progress.streak}`} unit="дн" accent="ruby" />
          <StatCard label="заморозки" value={`${freezesLeft ?? progress.streakFreezes ?? 0}`} unit="из 5" accent="ice" testId="stat-freezes" />
          <StatCard label="опыт" value={`${Math.max(0, progress.xp - progress.xpSpent)}`} unit="xp" accent="navy" />
          <StatCard label="всего" value={`${totalDone}`} unit="ур" accent="gold" />
        </div>

        {/* My Alphabet widget */}
        <div className="mn-eyebrow mb-2">мой алфавит</div>
        <div className="jewel-tile px-4 py-4 mb-5 relative overflow-hidden">
          <div className="relative z-[1]">
            {/* Counter */}
            <div className="font-sans text-[15px] font-extrabold text-navy mb-3">
              {learnedCount} / 33 буквы
            </div>

            {/* KilimProgress */}
            <div className="mb-3">
              <KilimProgress done={learnedCount} total={33} accent="navy" size="sm" />
            </div>

            {/* Grid or empty state */}
            {learnedCount === 0 ? (
              <div className="flex items-start gap-3">
                <div className="shrink-0">
                  <Mascot mood="guide" size={48} />
                </div>
                <div className="mn-eyebrow text-jewelInk-hint leading-relaxed">
                  Начни модуль «Алфавит» — буквы откроются по мере уроков
                </div>
              </div>
            ) : (
              <AlphabetGrid
                learnedLetters={learnedLetters}
                onLetterTap={setSelectedLetter}
                goldFlash={showReveal}
              />
            )}
          </div>

          {/* 33/33 reveal stamp */}
          {showReveal && (
            <div
              className="absolute inset-0 flex items-center justify-center z-[2]"
              style={{
                opacity: stampFadingOut ? 0 : 1,
                transition: stampFadingOut ? 'opacity 300ms ease-in' : 'none'
              }}
            >
              <div
                className="bg-gold border-[1.5px] border-jewelInk rounded-lg px-4 py-2 text-center"
                style={{ boxShadow: 'none' }}
              >
                <div className="font-geo text-[22px] text-jewelInk">მთელი ანბანი!</div>
                <div className="font-sans text-[13px] text-jewelInk-mid mt-1">
                  Ты знаешь весь грузинский алфавит
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Favorite module */}
        {favorite && favorite.done > 0 && (
          <>
            <div className="mn-eyebrow mb-2">любимый раздел</div>
            <button
              onClick={() => navigate({ kind: 'module', moduleId: favorite.module.id })}
              className="jewel-tile jewel-pressable text-left w-full px-4 py-3 mb-5"
            >
              <div className="relative z-[1] flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-sans text-[15px] font-extrabold text-jewelInk">
                    {favorite.module.title}
                  </div>
                  <div className="font-sans text-[11px] text-jewelInk-mid mt-0.5">
                    Пройдено: {favorite.done} / {favorite.total} уроков
                  </div>
                </div>
                <span className="text-jewelInk-hint text-[14px] shrink-0">→</span>
              </div>
            </button>
          </>
        )}

        {/* Pro CTA / refund */}
        {!isPro ? (
          <div className="jewel-tile px-5 py-4 mb-5">
            <div className="relative z-[1]">
              <div className="flex items-center gap-1 mb-0.5">
                <span className="text-gold text-[13px] font-bold">★</span>
                <span className="font-sans text-[14px] font-bold text-jewelInk">Открыть всё</span>
              </div>
              <div className="font-sans text-[11px] text-jewelInk-mid mb-3">
                Все модули, словарь без лимита, новые уроки по мере выхода
              </div>
              <button
                onClick={() => setShowPaywall(true)}
                className="w-full font-sans text-[14px] font-extrabold text-jewelInk min-h-[44px] rounded border-[1.5px] border-jewelInk flex items-center justify-center"
                style={{ background: '#F5B820', boxShadow: '0 2px 0 #15100A' }}
              >
                Выбрать тариф
              </button>
            </div>
          </div>
        ) : (
          <RefundButton onRefunded={onPurchaseSuccess} />
        )}

        <style>{`
          @keyframes proBadgeAppear {
            from { transform: scale(0.5); opacity: 0; }
            to   { transform: scale(1);   opacity: 1; }
          }
        `}</style>

        {/* Settings */}
        <div className="mn-eyebrow -mb-1 mt-2">настройки</div>

        {/* Notifications on/off */}
        <NotificationsToggle />

        {/* Write to the author — what is liked, what is missing */}
        <button
          onClick={() => navigate({ kind: 'feedback', from: 'profile' })}
          data-testid="feedback-entry"
          className="jewel-tile jewel-pressable w-full text-left px-4 py-3 mt-3"
        >
          <div className="relative z-[1] flex items-center justify-between gap-3">
            <div>
              <div className="font-sans text-[14px] font-bold text-jewelInk flex items-center gap-1.5">
                <LetterIcon size={18} /> Написать автору
              </div>
              <div className="font-sans text-[11px] text-jewelInk-mid mt-0.5">
                Что нравится, чего не хватает — читаю всё сам
              </div>
            </div>
            <span className="text-jewelInk-hint text-[14px] shrink-0">→</span>
          </div>
        </button>

        {/* Telegram ID for support — copyable */}
        {telegramId != null && <TelegramIdCard telegramId={telegramId} />}

        {/* Legal */}
        <div className="mt-6 flex justify-center gap-4 font-sans text-[12px] text-jewelInk-mid">
          <a href="/privacy.html" target="_blank" rel="noopener" className="underline">Приватность</a>
          <span className="text-jewelInk-hint">·</span>
          <a href="/terms.html" target="_blank" rel="noopener" className="underline">Условия</a>
        </div>

        {/* Owner-only entries */}
        {isOwner && (
          <button
            onClick={() => navigate({ kind: 'admin' })}
            className="mt-6 jewel-tile jewel-pressable w-full text-left px-4 py-3"
          >
            <div className="relative z-[1] flex items-center justify-between gap-3">
              <div>
                <div className="font-sans text-[14px] font-bold text-jewelInk flex items-center gap-1.5"><DeskIcon size={18} /> Админка</div>
                <div className="font-sans text-[11px] text-jewelInk-mid mt-0.5">
                  Люди, обратная связь, рассылки, оплаты
                </div>
              </div>
              <span className="text-jewelInk-hint text-[14px] shrink-0">→</span>
            </div>
          </button>
        )}
        {isOwner && <OwnerDebugPanel />}

        <div className="mt-6 text-center">
          <div className="font-sans text-[10px] font-bold text-jewelInk-hint uppercase tracking-widest">
            TraleBot · ბომბორა · 2026
          </div>
        </div>
      </div>

      <div className="mn-kilim opacity-70" />
      <div style={{ height: 'calc(var(--safe-b) + 4px)' }} />

      {/* Pro Paywall — rendered at root so fixed positioning isn't broken
          by ancestor transform/contain on the scroll container. */}
      {showPaywall && (
        <ProPaywall
          trigger="module"
          onClose={() => setShowPaywall(false)}
          onAskQuestion={() => navigate({ kind: 'feedback', from: 'paywall' })}
          onPurchaseSuccess={() => {
            setShowPaywall(false)
            onPurchaseSuccess()
          }}
        />
      )}

      {/* Letter popover — rendered at root for correct fixed positioning */}
      {selectedLetter !== null && (
        <LetterPopover
          letter={selectedLetter}
          data={letterData.get(selectedLetter) ?? null}
          isLearned={learnedLetters.has(selectedLetter)}
          onClose={() => setSelectedLetter(null)}
        />
      )}
    </div>
  )
}

function TelegramIdCard({ telegramId }: { telegramId: number }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    const text = String(telegramId)
    try {
      // Telegram WebApp helper if available
      const tg = (window as any).Telegram?.WebApp
      if (tg?.HapticFeedback?.impactOccurred) tg.HapticFeedback.impactOccurred('light')

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        // Fallback for older webviews
        const ta = document.createElement('textarea')
        ta.value = text
        ta.style.position = 'fixed'
        ta.style.left = '-9999px'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Best effort
    }
  }

  return (
    <div className="mt-6">
      <div className="mn-eyebrow mb-2">для техподдержки</div>
      <button
        onClick={copy}
        className="jewel-tile jewel-pressable w-full text-left px-4 py-3"
      >
        <div className="relative z-[1] flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="font-sans text-[11px] text-jewelInk-mid mb-0.5">
              Твой Telegram ID
            </div>
            <div className="font-sans text-[16px] font-extrabold text-jewelInk tabular-nums">
              {telegramId}
            </div>
          </div>
          <span className="font-sans text-[12px] font-bold text-jewelInk-mid shrink-0">
            {copied ? '✓ скопировано' : '📋 копировать'}
          </span>
        </div>
      </button>
    </div>
  )
}

// "yyyy-MM-dd" in the device's local timezone — used as the canonical key
// for both stored activity timestamps and the heatmap cells.
function localDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function plural(n: number, one: string, two: string, many: string): string {
  const mod100 = n % 100
  const mod10 = n % 10
  if (mod100 >= 11 && mod100 <= 14) return many
  if (mod10 === 1) return one
  if (mod10 >= 2 && mod10 <= 4) return two
  return many
}

// Georgian weekday abbreviations Mon–Sun: ორ/სამ/ოთხ/ხუთ/პარ/შაბ/კვირ
const WEEKDAY_LABELS = ['ო', 'ს', 'ო', 'ხ', 'პ', 'შ', 'კ']

// Mon-first column index (0=Mon … 6=Sun) for a date — matches WEEKDAY_LABELS order.
export function mondayFirstColumn(d: Date): number {
  return (d.getDay() + 6) % 7
}

// Ледяной фон дня, который закрыла заморозка серии (как у приза «Заморозка» в подарке дня).
const FROZEN_BG = '#D6ECFA'

// Frozen days inside the window that are not also active (an active day wins the cell).
export function frozenInWindow(activityDates: Set<string>, frozenDates: Set<string>, days: number): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  let n = 0
  for (let i = 0; i < days; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const k = localDateKey(d)
    if (frozenDates.has(k) && !activityDates.has(k)) n++
  }
  return n
}

// Count of distinct local days with activity inside the last `days` window.
// Drives the caption so the number always matches the lit cells the user sees.
export function activeDaysInWindow(activityDates: Set<string>, days: number): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  let n = 0
  for (let i = 0; i < days; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    if (activityDates.has(localDateKey(d))) n++
  }
  return n
}

export function StreakHeatmap({ activityDates, frozenDates = new Set(), days }: { activityDates: Set<string>; frozenDates?: Set<string>; days: number }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const todayColumnIndex = mondayFirstColumn(today)

  // The `days` calendar days ending today.
  const dayCells: { date: string; active: boolean; frozen: boolean; isToday: boolean }[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const key = localDateKey(d)
    dayCells.push({
      date: key,
      active: activityDates.has(key),
      frozen: !activityDates.has(key) && frozenDates.has(key),
      isToday: i === 0
    })
  }

  // Pad so every column lines up with its weekday label: leading blanks before the
  // first day's weekday, trailing blanks after today to finish the last week row.
  // (Previously today was always forced into the last column, so the labels lied
  // unless today happened to be Sunday.)
  const firstDay = new Date(today)
  firstDay.setDate(today.getDate() - (days - 1))
  const leading = mondayFirstColumn(firstDay)
  const trailing = 6 - todayColumnIndex

  type Cell = { date: string; active: boolean; frozen: boolean; isToday: boolean } | null
  const cells: Cell[] = [
    ...Array.from<unknown, Cell>({ length: leading }, () => null),
    ...dayCells,
    ...Array.from<unknown, Cell>({ length: trailing }, () => null)
  ]

  const rows: Cell[][] = []
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7))
  }

  return (
    <div className="flex flex-col gap-1.5 items-center">
      <div className="flex gap-1.5">
        {WEEKDAY_LABELS.map((label, i) => (
          <div
            key={i}
            className="w-6 flex items-center justify-center"
            style={{
              fontSize: '9px',
              fontFamily: "'Noto Sans Georgian', sans-serif",
              color: i === todayColumnIndex ? '#C9A84C' : 'rgba(21,16,10,0.4)',
              lineHeight: 1
            }}
          >
            {label}
          </div>
        ))}
      </div>
      {rows.map((row, ri) => (
        <div key={ri} className="flex gap-1.5">
          {row.map((c, ci) =>
            c === null ? (
              <div key={`blank-${ri}-${ci}`} className="w-6 h-6" />
            ) : (
              <div
                key={c.date}
                title={c.frozen ? `${c.date} · заморозка` : c.date}
                data-frozen={c.frozen ? 'true' : undefined}
                className="w-6 h-6 rounded border-[1.5px] border-jewelInk flex items-center justify-center"
                style={{
                  background: c.active ? '#1B5FB0' : c.frozen ? FROZEN_BG : 'rgba(21,16,10,0.06)',
                  outline: c.isToday ? '2px solid #F5B820' : 'none',
                  outlineOffset: c.isToday ? '1px' : undefined
                }}
              >
                {c.frozen && <Snowflake size={15} />}
              </div>
            )
          )}
        </div>
      ))}
    </div>
  )
}

function NotificationsToggle() {
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .me()
      .then((m) => {
        if (!cancelled) setEnabled(m.notificationsEnabled ?? true)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  async function toggle() {
    if (enabled == null || busy) return
    const next = !enabled
    setBusy(true)
    setEnabled(next) // optimistic
    try {
      const r = await api.setNotifications(next)
      setEnabled(r.notificationsEnabled)
    } catch {
      setEnabled(!next) // revert on failure
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="jewel-tile w-full px-4 py-3 mt-3">
      <div className="relative z-[1] flex items-center justify-between gap-3">
        <div>
          <div className="font-sans text-[14px] font-bold text-jewelInk flex items-center gap-1.5"><BellIcon size={18} /> Уведомления</div>
          <div className="font-sans text-[11px] text-jewelInk-mid mt-0.5">
            {enabled === false
              ? 'Выключены — Бомбора не будет напоминать о себе'
              : 'Напоминания вернуться к урокам'}
          </div>
        </div>
        <button
          onClick={toggle}
          disabled={enabled == null || busy}
          aria-pressed={!!enabled}
          aria-label="Переключить уведомления"
          className={`shrink-0 w-12 h-7 rounded-full transition-colors relative ${
            enabled ? 'bg-jewelInk' : 'bg-jewelInk/20'
          } disabled:opacity-50`}
        >
          <span
            className={`absolute top-0.5 w-6 h-6 rounded-full bg-cream transition-all ${
              enabled ? 'left-[22px]' : 'left-0.5'
            }`}
          />
        </button>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  unit,
  accent,
  testId
}: {
  label: string
  value: string
  unit: string
  accent: 'navy' | 'ruby' | 'gold' | 'ice'
  testId?: string
}) {
  const accentText =
    accent === 'navy' ? 'text-navy' : accent === 'ruby' ? 'text-ruby' : accent === 'ice' ? 'text-[#1B5FB0]' : 'text-gold-deep'
  return (
    <div className="jewel-tile px-0.5 py-3 text-center min-w-0" data-testid={testId}>
      <div className="relative z-[1]">
        {/* Четыре карточки в ряд: подпись ужимается на узком экране (320 px), чтобы «заморозки» влезли. */}
        <div className="mn-eyebrow text-jewelInk-mid mb-1 whitespace-nowrap" data-stat-label style={{ fontSize: 'clamp(8px, 2.7vw, 10px)', letterSpacing: '0.02em' }}>{label}</div>
        <div className={`font-sans text-[22px] font-extrabold tabular-nums leading-none ${accentText}`}>
          {value}
        </div>
        <div className="font-sans text-[10px] font-bold text-jewelInk-hint uppercase tracking-wider mt-0.5">
          {unit}
        </div>
      </div>
    </div>
  )
}

function RefundButton({ onRefunded }: { onRefunded: () => void }) {
  const [state, setState] = useState<'idle' | 'confirming' | 'pending' | 'done' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  async function doRefund() {
    setState('pending')
    setErrorMsg(null)
    try {
      await api.refund()
      setState('done')
      setTimeout(onRefunded, 1200)
    } catch (e: any) {
      setState('error')
      setErrorMsg(e?.message ?? 'Не получилось')
    }
  }

  if (state === 'done') {
    return (
      <div className="mt-2 mb-5 jewel-tile px-4 py-3 text-center">
        <div className="relative z-[1] font-sans text-[13px] font-bold text-jewelInk">
          ✓ Возврат оформлен
        </div>
      </div>
    )
  }

  if (state === 'confirming') {
    return (
      <div className="mt-2 mb-5 jewel-tile px-4 py-4">
        <div className="relative z-[1]">
          <div className="font-sans text-[14px] font-bold text-jewelInk mb-1">
            Вернуть звёзды?
          </div>
          <div className="font-sans text-[12px] text-jewelInk-mid mb-3">
            Подписка будет отменена, звёзды вернутся в твой Telegram-кошелёк
          </div>
          <div className="flex gap-2">
            <button
              onClick={doRefund}
              className="flex-1 font-sans text-[13px] font-extrabold text-cream min-h-[40px] rounded border-[1.5px] border-jewelInk"
              style={{ background: '#b54e5e', boxShadow: '0 2px 0 #15100A' }}
            >
              Вернуть
            </button>
            <button
              onClick={() => setState('idle')}
              className="flex-1 font-sans text-[13px] font-bold text-jewelInk min-h-[40px] rounded border-[1.5px] border-jewelInk/40"
            >
              Отмена
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mb-5">
      <button
        onClick={() => setState('confirming')}
        disabled={state === 'pending'}
        className="w-full font-sans text-[13px] text-jewelInk-mid py-2 underline opacity-60 active:opacity-100 transition-opacity"
      >
        {state === 'pending' ? 'Оформляем возврат…' : 'Запросить возврат подписки'}
      </button>
      {errorMsg && (
        <div className="mt-1 font-sans text-[11px] text-ruby text-center">{errorMsg}</div>
      )}
    </div>
  )
}

function OwnerDebugPanel() {
  const [toast, setToast] = useState<string | null>(null)

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 1500)
  }

  function clearKeys(keys: string[], label: string) {
    for (const k of keys) localStorage.removeItem(k)
    showToast(`${label} → cleared`)
  }

  function clearAllLocalStorage() {
    if (!confirm('Очистить весь localStorage?')) return
    localStorage.clear()
    showToast('localStorage cleared')
  }

  function reload() {
    location.reload()
  }

  const actions = [
    { label: 'Сбросить reveal ქ', hint: 'Покажет оверлей буквы ქ снова', fn: () => clearKeys(['bombora_kani_reveal_shown'], 'kani reveal') },
    { label: 'Сбросить unlock-анимации', hint: 'Повторит анимацию открытия секций', fn: () => clearKeys(['bombora_unlocked_once'], 'unlock') },
    { label: 'Сбросить алфавит 33/33', hint: 'Повторит анимацию завершения алфавита', fn: () => clearKeys(['bombora_alphabet_complete_shown'], 'alphabet complete') },
    { label: 'Сбросить реплики Бомборы', hint: 'В профиле снова начнёт с имени и фразы дня', fn: () => { resetSaysMemory(); clearKeys(['bombora_profile_says'], 'bombora says') } },
    { label: 'Очистить весь localStorage', hint: 'Онбординг, прогресс UI, флаги', fn: clearAllLocalStorage },
    { label: 'Reload мини-аппа', hint: 'location.reload()', fn: reload },
  ]

  return (
    <div className="mt-8">
      <div className="mn-eyebrow mb-3">debug (owner only)</div>
      <div className="flex flex-col gap-2">
        {actions.map((a) => (
          <button
            key={a.label}
            onClick={a.fn}
            className="jewel-tile jewel-pressable w-full text-left px-4 py-3"
          >
            <div className="relative z-[1] flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-sans text-[13px] font-bold text-jewelInk">{a.label}</div>
                <div className="font-sans text-[11px] text-jewelInk-mid mt-0.5">{a.hint}</div>
              </div>
              <span className="text-jewelInk-hint text-[12px] shrink-0">→</span>
            </div>
          </button>
        ))}
      </div>

      {toast && (
        <div
          className="fixed left-1/2 bottom-[80px] -translate-x-1/2 z-50 bg-jewelInk text-cream font-sans text-[13px] font-bold px-4 py-2 rounded-lg border-[1.5px] border-jewelInk"
          style={{ boxShadow: '2px 2px 0 #15100A' }}
        >
          {toast}
        </div>
      )}
    </div>
  )
}
