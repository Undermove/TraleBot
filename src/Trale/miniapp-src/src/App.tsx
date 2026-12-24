import React, { useEffect, useRef, useState } from 'react'
import BomboraHome from './today/BomboraHome'
import { cachedGift } from './today/gift'
import { CatalogDto, ProgressState, Screen } from './types'
import { defaultProgress, onProgressPublished, progressFromDto } from './progress'
import { onOpenLessonModule } from './verbs/family/nav'
import { resolveEntryScreen, hasEarnedXp, findFirstLesson, lessonEntry } from './entryFlow'
import { landingFromProfile, landingFromUrl, landingScreen } from './seoLanding'
import { parseDeepLink } from './deepLink'
import { api } from './api'
import Dashboard from './screens/Dashboard'
import ModuleMap from './screens/ModuleMap'
import LessonTheory from './screens/LessonTheory'
import Practice from './screens/Practice'
import PracticeMistakes from './screens/PracticeMistakes'
import Result from './screens/Result'
import MistakesResult from './screens/MistakesResult'
import Profile from './screens/Profile'
import AdminScreen from './screens/AdminScreen'
import VerbReviewScreen from './screens/VerbReviewScreen'
import AdminUserScreen from './screens/AdminUserScreen'
import VocabularyList from './screens/VocabularyList'
import VocabularyPractice from './screens/VocabularyPractice'
import LandingScreen from './screens/LandingScreen'
import Onboarding, { UserLevel } from './screens/Onboarding'
import Welcome from './screens/Welcome'
import Mascot from './components/Mascot'
import LoaderLetter from './components/LoaderLetter'
import ProPaywall from './components/ProPaywall'
import VerbSheet from './verbs/VerbSheet'
import { resolveVerbDeepLink } from './verbs/deepLink'
import { closeTopOverlay, useHasOverlay } from './verbs/ui/overlayStack'
import DailyTask from './daily/DailyTask'
import { loadSeenHints } from './verbs/ui/hints'
import VerbsSection from './screens/VerbsSection'
import FeedbackScreen from './screens/FeedbackScreen'
import SurveyScreen from './screens/SurveyScreen'
import AdminBroadcastScreen from './screens/AdminBroadcastScreen'
import AdminBroadcastsScreen from './screens/AdminBroadcastsScreen'
import AdminUsersScreen from './screens/AdminUsersScreen'
import AdminPaymentsScreen from './screens/AdminPaymentsScreen'
import AdminSystemScreen from './screens/AdminSystemScreen'
import { adminBack, adminLink, enterAdmin, goInnerBack, isAdminScreen, leaveAdmin, parseAdminLink, rememberScroll, scrollOf, tabEpoch } from './admin/adminNav'
import AdminTabBar, { useKeyboardOpen } from './components/admin/AdminTabBar'
import HomeTabBar, { HOME_TAB_BAR_HEIGHT, TABS, homeTabOf } from './components/HomeTabBar'
import TabSwipe from './components/TabSwipe'
import AdminMoreScreen from './screens/AdminMoreScreen'
import SurveyBuilderScreen from './screens/SurveyBuilderScreen'
import AdminFeedbackScreen from './screens/AdminFeedbackScreen'
import { parseVerbsSectionLink } from './verbs/section/link'
import { parseInviteLink } from './referralLink'
import { campaignKeyFromUrl, campaignOpenSettled, lateCampaignOpen } from './campaignOpen'
import { appEvents } from './analytics/appEvents'
import { needsPurchase } from './paidGate'
import CourseMapScreen from './coursemap/CourseMapScreen'
import ExamScreen from './exam/ExamScreen'
// Экзамен A2 несёт с собой весь материал уровня — грузится, только когда его открывают.
const ExamA2Screen = React.lazy(() => import('./exam/ExamA2Screen'))
const ExamB1Screen = React.lazy(() => import('./exam/ExamB1Screen'))
const ExamB2Screen = React.lazy(() => import('./exam/ExamB2Screen'))
import CourseMapNews, { forgetCourseMapNews, noteNewcomer, shouldShowCourseMapNews } from './coursemap/CourseMapNews'
import { COURSE_LAB, courseMapOn } from './coursemap/flag'
import { courseSession } from './coursemap/session'
import { buildLine, ownStationOf, withPassedExams } from './coursemap/line'
import { loadLab } from './coursemap/lab/labState'
import { shouldShowTodayIntro } from './today/TodayIntro'
import GiftBuyScreen from './gift/GiftBuyScreen'
import GiftOpenScreen from './gift/GiftOpenScreen'
import { parseGiftLink } from './gift/giftLogic'
import { onOpenGift } from './gift/promo'

function isInsideTelegram(): boolean {
  if (new URLSearchParams(window.location.search).get('playwright') === '1') return true
  const tg = (window as any).Telegram?.WebApp
  return Boolean(tg?.initData && tg.initData.length > 0)
}

function getTodayLessons(): number {
  try {
    const raw = localStorage.getItem('bombora_today')
    if (!raw) return 0
    const { date, count } = JSON.parse(raw)
    if (date === new Date().toISOString().slice(0, 10)) return count
  } catch {}
  return 0
}

function incrementTodayLessons(): number {
  const today = new Date().toISOString().slice(0, 10)
  const current = getTodayLessons()
  const next = current + 1
  localStorage.setItem('bombora_today', JSON.stringify({ date: today, count: next }))
  return next
}

/** Без подписки и бесплатного периода словарь закрыт — как раньше плитка «Мой словарь» на главной. */
const VOCAB_LOCKED: ReadonlySet<'vocab'> = new Set(['vocab'])

/** Нижний отступ телефона из корня документа. Через переменную, а не чтением значения: Telegram присылает отступ
 * уже после первого показа, и прочитанное один раз число устаревало — кнопки словаря уезжали под панель вкладок. */
const ROOT_SAFE_BOTTOM = 'var(--safe-b-root)'

/** Отложенные попытки вернуть прокрутку экрана админки. */
const scrollRetries: ReturnType<typeof setTimeout>[] = []

export default function App() {
  const [screen, setScreen] = useState<Screen>({ kind: 'loading' })
  const [progress, setProgress] = useState<ProgressState>(defaultProgress)
  // Прогресс, начисленный не уроком (сессия глагола), приходит сюда — шапка обновляется сразу.
  useEffect(() => onProgressPublished(dto => setProgress(progressFromDto(dto))), [])
  // Ссылка «урок о приставках» из карточки глагола и из сессии — они открыты поверх экрана и навигации не знают.
  // Через navigate, а не setScreen: модуль платный, и без доступа вместо него откроется экран покупки.
  const navigateRef = useRef<(s: Screen) => void>(() => {})
  navigateRef.current = navigate
  useEffect(() => onOpenLessonModule(moduleId => navigateRef.current({ kind: 'module', moduleId })), [])
  // Баннер «Подари грузинский» в шторке покупки: шторку закрываем, открываем экран подарка.
  useEffect(() => onOpenGift(() => { setPaywallFor(null); navigateRef.current({ kind: 'gift' }) }), [])
  const [catalog, setCatalog] = useState<CatalogDto | null>(null)
  const [authenticated, setAuthenticated] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [insideTelegram] = useState(() => isInsideTelegram())
  const [todayLessons, setTodayLessons] = useState(() => getTodayLessons())
  const [userLevel, setUserLevel] = useState<UserLevel | null>(null)
  const [isPro, setIsPro] = useState(false)
  const [isTrialActive, setIsTrialActive] = useState(false)
  const [trialDaysLeft, setTrialDaysLeft] = useState(0)
  const [shouldShowReferralExtensionCta, setShouldShowReferralExtensionCta] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  // Владелец включил этому человеку карту курса в админке (флаг на сервере).
  const [courseMapGranted, setCourseMapGranted] = useState(false)
  const [telegramId, setTelegramId] = useState<number | null>(null)
  const [showProSuccessToast, setShowProSuccessToast] = useState(false)
  const [vocabularyCount, setVocabularyCount] = useState<number>(0)
  const [onboardingHint, setOnboardingHint] = useState<string | null>(null)
  // Ссылка вела в раздел «Глаголы», а человек ещё не выбрал уровень: откроем раздел сразу после выбора.
  const [afterOnboarding, setAfterOnboarding] = useState<Screen | null>(null)
  // Платный экран, куда человек шёл без доступа: поверх текущего экрана открыт экран покупки, после оплаты идём сюда.
  const [paywallFor, setPaywallFor] = useState<Screen | null>(null)
  useEffect(() => appEvents.screen(screen.kind), [screen.kind])
  // Новая карта на вкладке «Курс»: владельцу — за его тумблером, остальным — если владелец включил (coursemap/flag.ts).
  const mapOn = courseMapOn(isOwner, courseMapGranted)
  // «Что нового» про карту — один раз тем, кто учился до неё; после прошлого «что нового», а не вместе с ним.
  const [mapNews, setMapNews] = useState(false)
  useEffect(() => {
    if (!mapOn || !catalog) return
    const hasXp = hasEarnedXp(progress)
    noteNewcomer(hasXp)
    if (homeTabOf(screen) && shouldShowCourseMapNews(hasXp) && !shouldShowTodayIntro(hasXp)) setMapNews(true)
  }, [mapOn, screen.kind, catalog])
  // Что уже пройдено к открытию мини-аппа: всё, что прибавится до показа карты, она покажет приростом.
  useEffect(() => {
    if (mapOn && catalog) courseSession.markOnce(buildLine(catalog, progress.completedLessons, withPassedExams(COURSE_LAB ? loadLab() : {}, progress.passedExams)).line)
  }, [mapOn, catalog])
  /**
   * Выход из урока «к модулю». С картой урок станции (свой, не старая тема) ведёт на карту — откуда бы его ни запустили:
   * с улицы станции — обратно на улицу, из «Сегодня», задания дня или по ссылке — на карту, к станции этого модуля.
   * Старые темы и всё остальное — как раньше, в список уроков модуля.
   */
  const moduleOrMap = (moduleId: string): Screen => {
    const station = mapOn ? ownStationOf(moduleId) : null
    if (!station) return { kind: 'module', moduleId }
    if (!courseSession.inLessonOf(moduleId)) { courseSession.forgetTrip(); courseSession.rememberStation(station) }
    return { kind: 'course' }
  }

  /** «Следующий урок» с итога: с картой — через улицу станции (прирост на глазах), без неё — сразу в урок. */
  const nextViaMap = (moduleId: string, lessonId: number): (() => void) | undefined => {
    const stationId = mapOn ? ownStationOf(moduleId) : null
    if (!stationId) return undefined
    return () => { courseSession.backToStreet({ stationId, moduleId, lessonId }); navigate({ kind: 'course' }) }
  }

  // Load catalog + progress from backend on mount
  useEffect(() => {
    let cancelled = false
    // Профиль — после отметки об открытии по рассылке: подарок кампании открывает доступ, и первый экран должен это знать.
    Promise.all([api.content(), campaignOpenSettled().then(() => api.me()).catch(() => null)])
      .then(([catalogData, meData]) => {
        if (cancelled) return
        setCatalog(catalogData)
        let loadedProgress = defaultProgress
        if (meData?.authenticated && meData.progress) {
          setAuthenticated(true)
          loadedProgress = progressFromDto(meData.progress)
          setProgress(loadedProgress)
          if (meData.level === 'beginner' || meData.level === 'intermediate') {
            setUserLevel(meData.level)
          }
          setIsPro(meData.isPro ?? false)
          setIsTrialActive((meData as any).isTrialActive ?? false)
          setTrialDaysLeft((meData as any).trialDaysLeft ?? 0)
          setShouldShowReferralExtensionCta((meData as any).shouldShowReferralExtensionCta ?? false)
          setIsOwner((meData as any).isOwner ?? false)
          setCourseMapGranted(meData.courseMap ?? false)
          setTelegramId((meData as any).telegramId ?? null)
          setVocabularyCount((meData as any).vocabularyCount ?? 0)
          setOnboardingHint((meData as any).onboardingHint ?? null)
          loadSeenHints(meData.uiHintsSeen)
        }
        const knownLevel = meData?.level === 'beginner' || meData?.level === 'intermediate'
        // Доступ — из только что пришедшего профиля, а не из состояния: оно обновится лишь к следующей отрисовке.
        const hasAccess = Boolean(meData?.isPro || (meData as any)?.isTrialActive)
        // Пришёл со страницы сайта про глагол или тему (метка seo_…) и открыл мини-апп впервые: сразу туда, за чем
        // пришёл, без выбора уровня и знакомства с первой буквой (seoLanding.ts). Уровень ставим «уже что-то знаю»:
        // так переход срабатывает один раз, а в следующий раз человек попадёт в «Курс».
        const landing = !knownLevel && meData?.authenticated
          ? landingFromUrl(new URLSearchParams(window.location.search)) ?? landingFromProfile((meData as any).landing)
          : null
        const landingTarget = landing ? landingScreen(landing, catalogData, hasAccess) : null
        if (landingTarget) {
          setUserLevel('intermediate')
          api.setLevel('intermediate').catch(() => {})
        }
        const hasLevel = knownLevel || landingTarget !== null
        const level = landingTarget ? 'intermediate' : meData?.level
        // ?screen=verb&verbId=… opens a verb card over the dictionary (see verbs/deepLink.ts).
        const verbLink = hasLevel
          ? resolveVerbDeepLink(new URLSearchParams(window.location.search), hasAccess)
          : null
        // ?screen=verbs (кнопка рассылки, ссылка с меткой) или startapp=verbs_… — раздел «Глаголы» (verbs/section/link.ts).
        const sectionLink = verbLink ? null : parseVerbsSectionLink(
          new URLSearchParams(window.location.search), (window as any).Telegram?.WebApp?.initDataUnsafe?.start_param)
        if (sectionLink && !hasLevel) setAfterOnboarding(sectionLink)
        // ?screen=invite или startapp=invite[_…] — профиль, прокрученный к «Позови друга» (referralLink.ts). Кто ещё не
        // выбрал уровень, сначала проходит знакомство, а потом попадает туда же.
        const inviteLink = verbLink || sectionLink ? null : parseInviteLink(
          new URLSearchParams(window.location.search), (window as any).Telegram?.WebApp?.initDataUnsafe?.start_param)
        if (inviteLink && !hasLevel && meData?.authenticated) setAfterOnboarding(inviteLink)
        // ?screen=verb-review[&verb=<лемма>] — проверка глаголов от нейросети; экран сам ничего не покажет не владельцу.
        const query = new URLSearchParams(window.location.search)
        const reviewLink: Screen | null = hasLevel && query.get('screen') === 'verb-review'
          ? { kind: 'verb-review', lemma: query.get('verb') ?? undefined }
          : null
        // ?screen=feedback[&fc=<имя опроса>] — «Написать автору»; так открывает кнопка «Написать подробнее» под
        // ответом на опрос. Уровень для этого не нужен: опрос приходит и тем, кто его ещё не выбирал.
        const feedbackLink: Screen | null = meData?.authenticated && query.get('screen') === 'feedback'
          ? { kind: 'feedback', campaign: campaignKeyFromUrl(`?c=${query.get('fc') ?? ''}`) ?? undefined }
          : null
        // ?screen=survey&s=<имя опроса> — форма опроса; так открывает кнопка «Продолжить» под ответом на первый вопрос.
        const surveyKey = campaignKeyFromUrl(`?c=${query.get('s') ?? ''}`)
        const surveyLink: Screen | null = meData?.authenticated && query.get('screen') === 'survey' && surveyKey
          ? { kind: 'survey', key: surveyKey }
          : null
        // ?screen=admin-… — экран админки; кто не владелец, тому сервер ничего не отдаст, и экран скажет «Нет доступа».
        // ?screen=gift (кнопка рассылки), ?screen=gift-open&code=… (кнопка бота) или startapp=gift_<код> — подарок.
        // Уровень не нужен: получатель часто совсем новенький, а знакомство он пройдёт после конверта.
        const giftLink = meData?.authenticated
          ? parseGiftLink(query, (window as any).Telegram?.WebApp?.initDataUnsafe?.start_param)
          : null
        const adminScreen = meData?.authenticated ? parseAdminLink(query) : null
        if (adminScreen && isAdminScreen(adminScreen)) enterAdmin(adminScreen)
        const deepLink = landingTarget ?? verbLink?.screen ?? reviewLink ?? adminScreen ?? feedbackLink ?? surveyLink ?? giftLink ?? (hasLevel ? sectionLink ?? inviteLink ?? parseDeepLink(catalogData) : null)
        if (deepLink) {
          // Consume the params so a later refresh/back doesn't re-force the deep-link.
          // Адрес экрана админки остаётся в строке — его можно скопировать и открыть снова.
          window.history.replaceState({}, '', window.location.pathname + (landingTarget ? '' : verbLink?.search ?? (adminScreen ? window.location.search : '')))
        }
        // A push deep-link wins; otherwise resolveEntryScreen decides — a brand-new
        // user (level but no XP) gets the welcome lesson, and the dashboard hub is
        // revealed only once that first XP is earned. See entryFlow.resolveEntryScreen.
        const entry = resolveEntryScreen({ hasLevel, progress: loadedProgress, catalog: catalogData, level })
        if (deepLink === null || !needsPurchase(deepLink, hasAccess)) {
          setScreen(deepLink ?? entry)
          appEvents.ready(Boolean(meData?.authenticated))
          return
        }
        // Ссылка в платный модуль, а доступа нет (см. paidGate.ts). Доступ мог открыть подарок кампании, если отметка
        // об открытии по рассылке опоздала к профилю, — тогда дожидаемся её и спрашиваем профиль ещё раз.
        lateCampaignOpen().then((came) => (came ? api.me() : null)).catch(() => null).then((late) => {
          if (cancelled) return
          if (late?.isPro || (late as any)?.isTrialActive) {
            setIsPro(late?.isPro ?? false)
            setIsTrialActive((late as any).isTrialActive ?? false)
            setTrialDaysLeft((late as any).trialDaysLeft ?? 0)
            setScreen(deepLink)
          } else {
            // Обычный вход, а поверх него экран покупки; после оплаты человек пойдёт туда, куда вела ссылка.
            setPaywallFor(deepLink)
            setScreen(entry)
          }
          appEvents.ready(Boolean(meData?.authenticated))
        })
      })
      .catch(() => {
        if (cancelled) return
        setLoadError(true)
        appEvents.failed()
      })
    return () => {
      cancelled = true
    }
  }, [])

  // С экрана «Написать автору» — туда, откуда пришли: в профиль или (если открыли кнопкой из бота) на обычный вход.
  function afterFeedback(from: Extract<Screen, { kind: 'feedback' }>): Screen {
    return from.from === 'profile' ? { kind: 'profile' } : entryScreen()
  }
  const entryScreen = () => resolveEntryScreen({ hasLevel: userLevel !== null, progress, catalog: catalog!, level: userLevel })

  /** «Начать первый урок» после подарка: новичок — обычное знакомство, кто учился — следующий урок. */
  function startAfterGift() {
    if (userLevel === null || !hasEarnedXp(progress)) { navigate(entryScreen()); return }
    const next = findFirstLesson(catalog!, progress.completedLessons)
    navigate(next ? lessonEntry(next.moduleId, next.lessonId, progress) : entryScreen())
  }

  /** Доступ поменялся не покупкой в шторке (подарок открыт, дарящему +30 дней): перечитать профиль. */
  function refreshAccess() {
    api.me().then((meData) => {
      setIsPro(meData.isPro ?? false)
      setIsTrialActive((meData as any).isTrialActive ?? false)
      setTrialDaysLeft((meData as any).trialDaysLeft ?? 0)
    }).catch(() => {})
  }

  function handleProPurchaseSuccess() {
    api.me().then((meData) => {
      if (meData.isPro) {
        setIsPro(true)
        setShowProSuccessToast(true)
        setTimeout(() => setShowProSuccessToast(false), 3500)
      }
    }).catch(() => {
      // silently ignore; next app open will re-fetch
    })
  }

  // Карточка глагола, лесенка, игры и комикс открываются слоями поверх экрана: «Назад» сначала закрывает их.
  const overlayOpen = useHasOverlay()
  // Пока набирают текст (поиск в словаре), панель вкладок прячется, чтобы не висеть над клавиатурой.
  const keyboardOpen = useKeyboardOpen()

  // Telegram BackButton integration
  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp
    if (!tg?.BackButton) return
    // The welcome lesson is the brand-new-user entry point and, while the user
    // hasn't earned any XP, so is the first lesson — no back button on either, so
    // they can't slip past the soft onboarding into the hidden hub.
    const inPreXpFirstLesson = !hasEarnedXp(progress) && screen.kind === 'lesson-theory'
    // Корни вкладок («Сегодня», «Курс», «Глаголы», «Словарь») — без «Назад»: между ними ходят панелью внизу.
    const canBack =
      homeTabOf(screen) === null &&
      screen.kind !== 'loading' &&
      screen.kind !== 'welcome' &&
      !inPreXpFirstLesson
    if (canBack || overlayOpen) {
      tg.BackButton.show()
    } else {
      tg.BackButton.hide()
    }
    const handler = () => {
      if (closeTopOverlay()) return
      if (!canBack) return
      // Админка: сначала шаг назад внутри экрана (конструктор, один глагол), потом — на уровень выше.
      if (isAdminScreen(screen)) {
        if (!goInnerBack()) navigate(adminBack())
        return
      }
      if (screen.kind === 'module' || screen.kind === 'exam') {
        setScreen({ kind: 'course' })
      } else if (screen.kind === 'gift') {
        setScreen(entryScreen())
      } else if (screen.kind === 'gift-open') {
        startAfterGift()
      } else if (screen.kind === 'profile' || screen.kind === 'daily') {
        setScreen({ kind: 'dashboard' })
      } else if (screen.kind === 'feedback') {
        setScreen(afterFeedback(screen))
      } else if (screen.kind === 'survey') {
        setScreen(entryScreen())
      } else if (screen.kind === 'lesson-theory') {
        setScreen(moduleOrMap(screen.moduleId))
      } else if (screen.kind === 'practice') {
        // С картой «Назад» из занятия ведёт к домикам станции, а не на стартовый экран урока; старые темы — как раньше.
        setScreen(mapOn && ownStationOf(screen.moduleId) ? moduleOrMap(screen.moduleId) : { kind: 'lesson-theory', moduleId: screen.moduleId, lessonId: screen.lessonId })
      } else if (screen.kind === 'vocabulary-quiz') {
        setScreen({ kind: 'vocabulary-list' })
      } else if (screen.kind === 'result') {
        if (screen.moduleId === 'vocabulary') {
          setScreen({ kind: 'vocabulary-list' })
        } else {
          setScreen(moduleOrMap(screen.moduleId))
        }
      } else if (screen.kind === 'practice-mistakes') {
        setScreen(moduleOrMap(screen.moduleId))
      } else if (screen.kind === 'mistakes-result') {
        setScreen(moduleOrMap(screen.moduleId))
      }
    }
    tg.BackButton.onClick(handler)
    return () => {
      try {
        tg.BackButton.offClick(handler)
      } catch {}
    }
  }, [screen, progress.xp, overlayOpen, mapOn])

  if (loadError) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 p-6 text-center bg-cream"
        style={{
          minHeight: '100dvh',
          paddingTop: 'calc(var(--safe-t) + 24px)',
          paddingBottom: 'calc(var(--safe-b) + 24px)'
        }}
      >
        <Mascot mood="sleep" size={140} />
        <div className="mn-eyebrow">связь потерялась</div>
        <div className="font-sans text-[22px] font-bold text-jewelInk">
          Бомбора не дозвонился
        </div>
        <div className="font-sans text-[14px] text-jewelInk-mid max-w-[280px]">
          Проверь соединение и попробуй открыть блокнот ещё раз.
        </div>
      </div>
    )
  }

  if (!catalog || screen.kind === 'loading') {
    return (
      <div
        className="flex flex-col items-center justify-center bg-cream"
        style={{
          minHeight: '100dvh',
          paddingTop: 'var(--safe-t)',
          paddingBottom: 'var(--safe-b)'
        }}
      >
        <LoaderLetter />
      </div>
    )
  }

  // Public visitors (no Telegram initData) get the landing page — this is the
  // same SPA but with a different root view. The mini-app content is only
  // active for users who actually opened the app from inside Telegram.
  if (!insideTelegram) {
    return <LandingScreen botUsername={catalog.botUsername} />
  }

  /** Любой переход внутри приложения. В платный модуль без доступа не пускает: остаёмся на месте и открываем экран покупки. */
  function navigate(s: Screen) {
    if (needsPurchase(s, isPro || isTrialActive)) {
      setPaywallFor(s)
      return
    }
    open(s)
  }

  /** Урок пройден: счётчик уроков за сегодня и прирост на карте курса. */
  function countLesson(moduleId: string, lessonId: number) {
    setTodayLessons(incrementTodayLessons())
    courseSession.noteResult(moduleId, lessonId)
  }

  function open(s: Screen) {
    const LESSON_KINDS: ReadonlySet<Screen['kind']> = new Set(['lesson-theory', 'practice', 'result', 'practice-mistakes', 'mistakes-result'])
    if (s.kind === 'result') countLesson(s.moduleId, s.lessonId)
    // Карта курса: из урока, начатого на улице станции, возвращаемся на карту; ушли на другую вкладку — поход забыт.
    if (s.kind === 'module' && LESSON_KINDS.has(screen.kind)) s = moduleOrMap(s.moduleId)
    else if (homeTabOf(s) !== null && s.kind !== 'course') courseSession.forgetTrip()
    // Админка: у каждого экрана свой адрес, у каждой вкладки свой стек. Вглубь — с начала страницы,
    // обратно и при смене вкладки — туда, где страницу оставили.
    if (isAdminScreen(screen)) rememberScroll(screen, scrolledTo())
    if (isAdminScreen(s)) {
      const move = enterAdmin(s)
      window.history.replaceState({}, '', window.location.pathname + adminLink(s))
      // Копия: повторный тап по вкладке отдаёт тот же объект экрана, а перерисовать его всё равно нужно.
      setScreen({ ...s })
      restoreScroll(move === 'pop' || move === 'switch' ? scrollOf(s) : 0)
      return
    }
    if (isAdminScreen(screen)) {
      leaveAdmin()
      window.history.replaceState({}, '', window.location.pathname)
    }
    setScreen(s)
    // Telegram WebView may scroll a container other than window
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }

  /** Вернуть прокрутку: содержимое экрана может дорисоваться позже, поэтому несколько попыток. */
  function restoreScroll(y: number) {
    // Прежние попытки отменяем: иначе они утащили бы новую страницу на старое место.
    scrollRetries.forEach(clearTimeout)
    scrollRetries.length = 0
    scrollPageTo(y)
    if (y === 0) return
    for (const delay of [0, 60, 200, 500]) {
      scrollRetries.push(setTimeout(() => { if (Math.abs(scrolledTo() - y) > 2) scrollPageTo(y) }, delay))
    }
  }
  // Прокручивается не обязательно окно: в мини-аппе это бывает body — читаем и ставим везде.
  function scrolledTo() {
    return window.scrollY || document.body.scrollTop || document.documentElement.scrollTop || 0
  }
  function scrollPageTo(y: number) {
    window.scrollTo(0, y)
    document.documentElement.scrollTop = y
    document.body.scrollTop = y
  }

  /** Экран админки с нижней панелью вкладок. */
  const admin = (el: JSX.Element) => (
    <>
      <div key={isAdminScreen(screen) ? `${adminLink(screen)}#${tabEpoch()}` : ''} className="flex-1 flex flex-col">{el}</div>
      <AdminTabBar screen={screen} navigate={navigate} />
    </>
  )

  const proSuccessToast = showProSuccessToast && (
    <div
      className="fixed top-0 left-0 right-0 z-50 max-w-[480px] mx-auto"
      style={{ paddingTop: 'var(--safe-t)' }}
    >
      <div
        className="bg-gold border-b-2 border-jewelInk text-jewelInk px-5 py-3 flex flex-col items-center"
        style={{
          animation: 'toastSlideDown 250ms ease-out both',
        }}
      >
        <div className="font-sans text-[15px] font-extrabold leading-tight">
          ★ Добро пожаловать в Pro!
        </div>
        <div className="font-geo text-[11px] font-bold mt-0.5">
          ყველა მოდული ღიაა
        </div>
      </div>
      <style>{`
        @keyframes toastSlideDown {
          from { transform: translateY(-100%); opacity: 0; }
          to   { transform: translateY(0);     opacity: 1; }
        }
      `}</style>
    </div>
  )

  const renderScreenOf = (screen: Screen) => {
    switch (screen.kind) {
      case 'welcome': {
        // После знакомства — первый урок алфавита (ა там уже знакома); если он пройден — урок, который предложил бы хаб.
        const alphabetDone = (progress.completedLessons['alphabet-progressive'] ?? []).includes(1)
        const hasAlphabet = catalog.modules.some((m) => m.id === 'alphabet-progressive' && m.lessons.some((l) => l.id === 1))
        const firstLessonNext = hasAlphabet && !alphabetDone
        const nextRef = firstLessonNext
          ? { moduleId: 'alphabet-progressive', lessonId: 1 }
          : findFirstLesson(catalog, progress.completedLessons)
        return (
          <Welcome
            firstLessonNext={firstLessonNext}
            onKnowsLetters={() => {
              // Читает буквы: ни знакомства, ни первого урока алфавита — «Курс» со всеми модулями. Уровень
              // «уже что-то знаю» — чтобы и в следующий раз открывался «Курс», а не знакомство.
              setUserLevel('intermediate')
              if (authenticated) api.setLevel('intermediate').catch(() => {})
              navigate({ kind: 'course' })
            }}
            onComplete={() => {
              // The welcome lesson is recorded under its own "welcome" module id, so it
              // awards the first XP (flipping the entry gate to the dashboard) without
              // touching the real alphabet progression. Recorded the moment the celebration
              // shows (or the intro is skipped) — closing the app there no longer loses it.
              // Re-fetch me() afterwards: completing welcome unlocks the first onboarding
              // hint, but the initial me() (taken before welcome) returned none.
              api
                .completeLesson({ moduleId: 'welcome', lessonId: 1, correct: 1, total: 1 })
                .then((res) => setProgress(progressFromDto(res.progress)))
                .then(() => api.me())
                .then((meData) => setOnboardingHint((meData as any).onboardingHint ?? null))
                .catch(() => {})
            }}
            // Первый урок новичка открывается сразу с первого шага, без стартового экрана (entryFlow.lessonEntry).
            onNext={() => navigate(nextRef ? lessonEntry(nextRef.moduleId, nextRef.lessonId, progress) : { kind: 'dashboard' })}
            onBrowse={() => navigate({ kind: 'dashboard' })}
          />
        )
      }
      case 'gift':
        return <GiftBuyScreen giftId={screen.giftId} onBack={() => navigate(entryScreen())} onPurchaseSuccess={refreshAccess} />
      case 'gift-open':
        return <GiftOpenScreen code={screen.code} onRedeemed={refreshAccess} onStart={startAfterGift} />
      case 'onboarding':
        return (
          <Onboarding
            vocabularyCount={vocabularyCount}
            onSelect={(level) => {
              setUserLevel(level)
              if (authenticated) {
                api.setLevel(level).catch(() => {})
              }
              // Fresh user → welcome lesson (one-letter quick win); the dashboard hub is
              // revealed only after that first XP is earned.
              navigate(afterOnboarding ?? resolveEntryScreen({ hasLevel: true, progress, catalog, level }))
              setAfterOnboarding(null)
            }}
          />
        )
      case 'dashboard':
        return (
          <>
            {proSuccessToast}
            <Dashboard
              catalog={catalog}
              progress={progress}
              todayLessons={todayLessons}
              userLevel={userLevel ?? 'beginner'}
              isPro={isPro}
              isTrialActive={isTrialActive}
              trialDaysLeft={trialDaysLeft}
              shouldShowReferralExtensionCta={shouldShowReferralExtensionCta}
              onboardingHint={onboardingHint}
              onHintSeen={(h) => api.markOnboardingHintSeen(h).catch(() => {})}
              onHintDismiss={() => setOnboardingHint(null)}
              onPurchaseSuccess={handleProPurchaseSuccess}
              onProgressUpdate={(patch) => setProgress((p) => ({ ...p, ...patch }))}
              navigate={navigate}
            />
          </>
        )
      case 'course':
        if (mapOn) {
          return (
            <>
              {proSuccessToast}
              <CourseMapScreen catalog={catalog} progress={progress} navigate={navigate} setProgress={setProgress}
                onShowNews={COURSE_LAB ? () => { forgetCourseMapNews(); setMapNews(true) } : undefined} />
            </>
          )
        }
        return (
          <>
            {proSuccessToast}
            <Dashboard
              view="course"
              catalog={catalog}
              progress={progress}
              todayLessons={todayLessons}
              userLevel={userLevel ?? 'beginner'}
              isPro={isPro}
              isTrialActive={isTrialActive}
              trialDaysLeft={trialDaysLeft}
              shouldShowReferralExtensionCta={shouldShowReferralExtensionCta}
              onPurchaseSuccess={handleProPurchaseSuccess}
              onProgressUpdate={(patch) => setProgress((p) => ({ ...p, ...patch }))}
              navigate={navigate}
            />
          </>
        )
      case 'exam': {
        // «Повторить»: с картой — к станции модуля, без неё — к его урокам (платные остаются платными: navigate).
        const onReview = (moduleId: string) => {
          const station = mapOn ? ownStationOf(moduleId) : null
          if (station) { courseSession.forgetTrip(); courseSession.rememberStation(station); navigate({ kind: 'course' }) }
          else navigate({ kind: 'module', moduleId })
        }
        if (screen.code === 'B2') {
          return (
            <React.Suspense fallback={<div className="flex min-h-[100dvh] items-center justify-center bg-cream"><LoaderLetter /></div>}>
              <ExamB2Screen setProgress={setProgress} navigate={navigate} onReview={onReview}
                hasModule={(id) => !!catalog?.modules.some((m) => m.id === id && m.lessons.length > 0)} />
            </React.Suspense>
          )
        }
        if (screen.code === 'B1') {
          return (
            <React.Suspense fallback={<div className="flex min-h-[100dvh] items-center justify-center bg-cream"><LoaderLetter /></div>}>
              <ExamB1Screen setProgress={setProgress} navigate={navigate} onReview={onReview}
                hasModule={(id) => !!catalog?.modules.some((m) => m.id === id && m.lessons.length > 0)} />
            </React.Suspense>
          )
        }
        if (screen.code === 'A2') {
          return (
            <React.Suspense fallback={<div className="flex min-h-[100dvh] items-center justify-center bg-cream"><LoaderLetter /></div>}>
              <ExamA2Screen setProgress={setProgress} navigate={navigate} onReview={onReview}
                hasModule={(id) => !!catalog?.modules.some((m) => m.id === id && m.lessons.length > 0)} />
            </React.Suspense>
          )
        }
        return <ExamScreen setProgress={setProgress} navigate={navigate} onReview={onReview} />
      }
      case 'module':
        return <ModuleMap catalog={catalog} moduleId={screen.moduleId} progress={progress} navigate={navigate} />
      case 'lesson-theory':
        return (
          <LessonTheory
            catalog={catalog}
            moduleId={screen.moduleId}
            lessonId={screen.lessonId}
            progress={progress}
            navigate={navigate}
          />
        )
      case 'practice':
        return (
          <Practice
            // Свой экземпляр на каждый урок: с праздника первого урока человек идёт сразу в следующий.
            key={`${screen.moduleId}:${screen.lessonId}`}
            fromStart={screen.fromStart}
            onLessonCounted={countLesson}
            moduleId={screen.moduleId}
            lessonId={screen.lessonId}
            progress={progress}
            setProgress={setProgress}
            authenticated={authenticated}
            navigate={navigate}
          />
        )
      case 'result':
        return (
          <Result
            catalog={catalog}
            moduleId={screen.moduleId}
            lessonId={screen.lessonId}
            correct={screen.correct}
            total={screen.total}
            xpEarned={screen.xpEarned}
            wrongQuestions={screen.wrongQuestions}
            verbs={screen.verbs}
            navigate={navigate}
            onNext={nextViaMap(screen.moduleId, screen.lessonId)}
          />
        )
      case 'practice-mistakes':
        return (
          <PracticeMistakes
            moduleId={screen.moduleId}
            lessonId={screen.lessonId}
            wrongQuestions={screen.wrongQuestions}
            navigate={navigate}
          />
        )
      case 'mistakes-result':
        return (
          <MistakesResult
            moduleId={screen.moduleId}
            lessonId={screen.lessonId}
            corrected={screen.corrected}
            total={screen.total}
            remainingWrong={screen.remainingWrong}
            navigate={navigate}
          />
        )
      case 'profile':
        return (
          <>
            {proSuccessToast}
            <Profile
              focus={screen.focus}
              catalog={catalog}
              progress={progress}
              setProgress={setProgress}
              isPro={isPro}
              isOwner={isOwner}
              telegramId={telegramId}
              onPurchaseSuccess={handleProPurchaseSuccess}
              navigate={navigate}
            />
          </>
        )
      case 'feedback':
        return <FeedbackScreen progress={progress} campaign={screen.campaign} fromPaywall={screen.from === 'paywall'} onBack={() => navigate(afterFeedback(screen))} />
      case 'survey':
        return <SurveyScreen progress={progress} surveyKey={screen.key} onBack={() => navigate(entryScreen())} />
      case 'admin':
        return admin(<AdminScreen navigate={navigate} />)
      case 'admin-users':
        return admin(<AdminUsersScreen navigate={navigate} />)
      case 'admin-user':
        return admin(<AdminUserScreen telegramId={screen.telegramId} navigate={navigate} />)
      case 'admin-feedback':
        return admin(<AdminFeedbackScreen view={screen.view} navigate={navigate} />)
      case 'admin-survey':
        return admin(<SurveyBuilderScreen resume={screen.resume} useDraft={screen.draft} navigate={navigate} />)
      case 'admin-broadcasts':
        return admin(<AdminBroadcastsScreen navigate={navigate} />)
      case 'admin-broadcast':
        return admin(<AdminBroadcastScreen campaignKey={screen.key} useDraft={screen.draft} pasted={screen.paste} navigate={navigate} />)
      case 'admin-more':
        return admin(<AdminMoreScreen navigate={navigate} />)
      case 'admin-payments':
        return admin(<AdminPaymentsScreen navigate={navigate} />)
      case 'admin-system':
        return admin(<AdminSystemScreen navigate={navigate} />)
      case 'verb-review':
        return admin(<VerbReviewScreen lemma={screen.lemma} navigate={navigate} />)
      case 'vocabulary-list':
        return (
          <>
            <VocabularyList progress={progress} navigate={navigate} initialFilter={screen.filter} />
            {screen.verb && (
              <VerbSheet
                verbId={screen.verb.verbId}
                highlight={screen.verb.highlight}
                onClose={() => setScreen({ kind: 'vocabulary-list', filter: screen.filter })}
              />
            )}
          </>
        )
      case 'bombora-home':
        return <BomboraHome key={screen.tab ?? 'wear'} startTab={screen.tab} inviteLink={cachedGift()?.invite.link ?? ''} onExit={() => navigate({ kind: 'dashboard' })} />
      case 'daily':
        return <DailyTask key={screen.extra ? 'extra' : 'daily'} navigate={navigate} startExtra={Boolean(screen.extra)} startNow={Boolean(screen.start)} />
      case 'verbs':
        return (
          <>
            {proSuccessToast}
            <VerbsSection progress={progress} navigate={navigate} source={screen.source} onPurchaseSuccess={handleProPurchaseSuccess} />
            {screen.verb && (
              <VerbSheet verbId={screen.verb.verbId} highlight={screen.verb.highlight}
                onClose={() => setScreen({ kind: 'verbs', source: screen.source })} />
            )}
          </>
        )
      case 'vocabulary-quiz':
        return (
          <VocabularyPractice
            mode={screen.mode}
            wordIds={screen.wordIds}
            progress={progress}
            setProgress={setProgress}
            authenticated={authenticated}
            navigate={navigate}
          />
        )
      default:
        return <Dashboard catalog={catalog} progress={progress} todayLessons={todayLessons} userLevel={userLevel ?? 'beginner'} isPro={isPro} isTrialActive={isTrialActive} trialDaysLeft={trialDaysLeft} onPurchaseSuccess={handleProPurchaseSuccess} onProgressUpdate={(patch) => setProgress((p) => ({ ...p, ...patch }))} navigate={navigate} />
    }
  }

  const renderScreen = () => renderScreenOf(screen)
  const tab = homeTabOf(screen)
  return (
    <>
      {tab ? (
        // Экран вкладки: нижний отступ «безопасной зоны» растёт на высоту панели — всё, что прижато к низу
        // (кнопки квиза в словаре, шторки), встаёт над ней, а не под неё.
        // При открытой клавиатуре панель вкладок скрыта, поэтому её высоту не добавляем: иначе кнопки висят над клавиатурой.
        <div className="contents" style={{ ['--safe-b' as any]: keyboardOpen ? ROOT_SAFE_BOTTOM : `calc(${ROOT_SAFE_BOTTOM} + ${HOME_TAB_BAR_HEIGHT}px)` }}>
          <TabSwipe tab={tab} navigate={navigate} disabled={overlayOpen || keyboardOpen}
            renderTab={t => renderScreenOf(TABS.find(x => x.id === t)!.screen)}
            locked={isPro || isTrialActive ? undefined : VOCAB_LOCKED} onLocked={setPaywallFor}>
            {renderScreen()}
          </TabSwipe>
        </div>
      ) : renderScreen()}
      {tab && !overlayOpen && !keyboardOpen && (
        <HomeTabBar active={tab} navigate={navigate} locked={isPro || isTrialActive ? undefined : VOCAB_LOCKED} onLocked={setPaywallFor} />
      )}
      {mapNews && mapOn && (
        <CourseMapNews onOpenMap={() => { if (screen.kind !== 'course') navigate({ kind: 'course' }) }} onClose={() => setMapNews(false)} />
      )}
      {paywallFor && (
        <ProPaywall
          trigger="module"
          onClose={() => setPaywallFor(null)}
          onAskQuestion={() => navigate({ kind: 'feedback', from: 'paywall' })}
          onPurchaseSuccess={() => {
            // Оплату подтвердил сам экран покупки. Доступ открываем сразу, не дожидаясь профиля:
            // иначе следующий же шаг (урок → задания) снова упёрся бы в покупку.
            setIsPro(true)
            setPaywallFor(null)
            handleProPurchaseSuccess()
            open(paywallFor)
          }}
        />
      )}
    </>
  )
}
