import { useState } from 'react'

// Служебная панель карты — ТОЛЬКО в сборке локального стенда (VITE_COURSE_LAB=1). В прод-сборку этот файл не попадает:
// его подключает условие времени сборки в CourseMapScreen.tsx. Всё, что делают кнопки, живёт в памяти и в localStorage
// этого браузера; на сервер ничего не уходит.

interface Props {
  passed: string[]
  passExam: (code: string) => void
  closeStation: () => boolean
  reset: () => void
  showNews: () => void
}

const EXAMS = ['A1', 'A2', 'B1', 'B2']
const row = 'min-h-[40px] w-full rounded-lg border border-jewelInk/25 bg-white px-3 text-left font-sans text-[12.5px] font-bold text-jewelInk disabled:opacity-40'

export default function LabPanel({ passed, passExam, closeStation, reset, showNews }: Props) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const act = (fn: () => void) => { setNote(null); fn(); setOpen(false) }
  return (
    <div className="fixed left-2 z-[30] font-sans" style={{ top: 'calc(var(--safe-t) + 78px)' }} data-testid="course-map-lab">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} data-testid="course-map-lab-toggle"
        className="min-h-[32px] rounded-full border border-jewelInk/30 bg-cream/90 px-3 text-[11px] font-extrabold uppercase tracking-wider text-jewelInk-mid">
        стенд {open ? '×' : ''}
      </button>
      {open && (
        <div className="mt-1 flex w-[250px] flex-col gap-1.5 rounded-2xl border border-jewelInk/30 bg-cream p-2" style={{ boxShadow: '0 10px 20px -10px rgba(21,16,10,.5)' }}>
          <div className="px-1 text-[11px] font-bold leading-snug text-jewelInk-mid">Только на локальном стенде. На сервер ничего не уходит.</div>
          <div className="grid grid-cols-2 gap-1.5">
            {EXAMS.map((code) => (
              <button key={code} type="button" className={row} disabled={passed.includes(code)} data-testid={`course-map-lab-exam-${code}`}
                onClick={() => act(() => passExam(code))}>
                Сдать рубеж {code}
              </button>
            ))}
          </div>
          <button type="button" className={row} data-testid="course-map-lab-close"
            onClick={() => { if (closeStation()) setOpen(false); else setNote('Выбери станцию со своими уроками (1–3)') }}>
            Закрыть эту станцию, кроме последнего урока
          </button>
          <button type="button" className={row} data-testid="course-map-lab-news" onClick={() => act(showNews)}>Показать окошко «что нового» ещё раз</button>
          <button type="button" className={row} data-testid="course-map-lab-reset" onClick={() => act(reset)}>Сбросить служебное состояние</button>
          {note && <div className="px-1 text-[11.5px] font-bold text-ruby">{note}</div>}
        </div>
      )}
    </div>
  )
}
