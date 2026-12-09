import { appEvents } from '../analytics/appEvents'

// «Что нового» про карту курса — один раз, тем, кто уже учился до неё и видел прежний список модулей.
// Запоминается так же, как прошлое «что нового» (today/TodayIntro.tsx): отметкой в localStorage.
// Показывается только тем, у кого карта включена. Новичкам не показывается: при первом открытии без опыта
// отметка ставится молча (noteNewcomer).

const KEY = 'course-map-news-v1'

// Адрес читаем при загрузке: приложение потом переписывает его, и флаг тестов пропал бы.
const startParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')
const quietInTests = startParams.get('playwright') === '1' && startParams.get('mapnews') !== '1'

export function shouldShowCourseMapNews(hasXp: boolean): boolean {
  if (!hasXp || quietInTests) return false
  try { return localStorage.getItem(KEY) !== '1' } catch { return false }
}
export function markCourseMapNewsSeen() { try { localStorage.setItem(KEY, '1') } catch { /* ignore */ } }
/** Новичок прежнего экрана не видел — рассказывать ему, что экран переделали, незачем. */
export function noteNewcomer(hasXp: boolean) { if (!hasXp) markCourseMapNewsSeen() }
/** Только для стенда: показать окошко ещё раз. */
export function forgetCourseMapNews() { try { localStorage.removeItem(KEY) } catch { /* ignore */ } }

interface Props {
  /** Кнопка: закрыть окошко и открыть карту. */
  onOpenMap: () => void
  onClose: () => void
}

/** Маленькая картинка: линия с тремя станциями и корабликом — та же мысль, что на карте. */
const Picture = () => (
  <svg viewBox="0 0 280 120" width="100%" height="120" aria-hidden="true" style={{ display: 'block' }}>
    <rect width="280" height="120" rx="18" fill="#F3EBD9" />
    <path d="M0 120V58c40-14 62 10 96-2s40-30 78-26 60 22 106 6v84z" fill="#A9CBEE" />
    <path d="M0 120V76c44-12 66 8 100-2s44-28 80-24 56 20 100 6v64z" fill="#B9D6F2" />
    <path d="M22 96C70 92 84 70 120 66s58-26 96-30 30-8 44-12" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" opacity=".7" />
    <path d="M22 96C70 92 84 70 120 66" fill="none" stroke="#1B5FB0" strokeWidth="5" strokeLinecap="round" />
    <path d="M120 66c36-4 58-26 96-30s30-8 44-12" fill="none" stroke="#1B5FB0" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" />
    {[[22, 96, true], [120, 66, true], [216, 36, false]].map(([x, y, done], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <ellipse cx="2" cy="5" rx="15" ry="7" fill="rgba(60,42,14,.16)" />
        <ellipse rx="14" ry="8.500" fill={done ? '#F5B820' : '#FFFEFA'} stroke="#15100A" strokeWidth="1.500" />
        {done
          ? <path d="M-5 0l3.500 3.500L5-4" fill="none" stroke="#15100A" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" />
          : <text y="4" textAnchor="middle" fontSize="11" fontWeight="800" fill="#15100A" fontFamily="Manrope, sans-serif">3</text>}
      </g>
    ))}
    <g transform="translate(166 50)">
      <path d="M-15 2h30l-5 8h-20z" fill="#FFFFFF" stroke="#15100A" strokeWidth="1.500" strokeLinejoin="round" />
      <rect x="-7" y="-8" width="13" height="10" rx="2" fill="#FBF6EC" stroke="#15100A" strokeWidth="1.500" />
      <rect x="-1" y="-15" width="5" height="7" fill="#E01A3C" stroke="#15100A" strokeWidth="1.500" />
    </g>
  </svg>
)

export default function CourseMapNews({ onOpenMap, onClose }: Props) {
  const close = () => { markCourseMapNewsSeen(); onClose() }
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center px-5" role="dialog" aria-modal="true" aria-label="Новый экран курса" data-testid="course-map-news"
      style={{ background: 'rgba(21,16,10,.55)', paddingTop: 'var(--safe-t)', paddingBottom: 'var(--safe-b-root)' }}
      onClick={close}>
      <div className="w-full max-w-[360px] rounded-[26px] border-[1.5px] border-jewelInk bg-cream px-5 pb-5 pt-4" style={{ boxShadow: '3px 3px 0 #15100A' }}
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <div className="mn-eyebrow text-ruby">Новое в TraleBot</div>
          <button type="button" onClick={close} aria-label="Закрыть" data-testid="course-map-news-close"
            className="-mr-2 flex h-11 w-11 items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#5A4735" strokeWidth="2" strokeLinecap="round"><path d="M3.500 3.500l9 9M12.500 3.500l-9 9" /></svg>
          </button>
        </div>
        <div className="mt-1 overflow-hidden rounded-[18px] border-[1.5px] border-jewelInk"><Picture /></div>
        <h2 className="mt-4 font-sans text-[22px] font-extrabold leading-tight text-jewelInk" style={{ textWrap: 'balance' as any }}>
          Курс стал путешествием по Грузии
        </h2>
        <p className="mt-2 font-sans text-[15px] leading-snug text-jewelInk-mid">
          Мы переделали экран курса. Теперь это карта: едешь от Батуми в горы, а после каждого урока город вокруг оживает. Весь твой прогресс на месте.
        </p>
        <button type="button" className="jewel-btn bg-navy text-cream w-full mt-5" data-testid="course-map-news-go"
          onClick={() => { appEvents.tap('cmap-news-go'); markCourseMapNewsSeen(); onClose(); onOpenMap() }}>
          <span className="relative z-[1]">Посмотреть карту</span>
        </button>
      </div>
    </div>
  )
}
