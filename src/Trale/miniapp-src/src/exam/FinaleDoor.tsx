import React, { useEffect, useRef, useState } from 'react'
import { haptic, reducedMotion, unlockAudio } from '../alphabet/games/fx'
import { play as playRec, stopPlay } from '../lessonkit/player'
import { DOOR_LINES } from './b2.content'
import { doorSvg, insideSvg } from './b2.art'
import { recUrl, timingOf, type Timing } from './parts'

// Развязка «Рубежа B2»: дверь весь день была открыта — её никто не толкнул. Показываем только после сданного экзамена.
// Дверь ведут пальцем вправо или нажимают «Толкнуть»; дальше пять реплик двора с переводом. «Пропустить» — в любой момент.

const REC = { dir: 'exam-b2', story: 'door' }
const WHO: Record<string, string> = { all: 'весь двор', bomb: 'Бомбора', nino: 'Нино', cat: 'кот, не открывая глаз' }
export default function FinaleDoor({ onDone }: { onDone: () => void }) {
  const [pull, setPull] = useState(0)
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(-1)
  const [timing, setTiming] = useState<Timing | null>(null)
  const drag = useRef<number | null>(null)
  const voiced = useRef(false)
  const wide = useRef<HTMLDivElement>(null)
  useEffect(() => { void timingOf(REC).then(setTiming); return () => stopPlay() }, [])
  function push() {
    if (open) return
    void unlockAudio(); haptic('good'); drag.current = null
    setOpen(true); setPull(1)
    setTimeout(() => {
      setAt(0)
      if (!timing) return
      voiced.current = true
      void playRec(recUrl(REC, timing), { dur: timing.dur, onTick: (ms) => { if (voiced.current) setAt((x) => Math.max(x, timing.lines.filter(([a]) => ms >= a - 80).length - 1)) } })
    }, reducedMotion() ? 0 : 900)
  }
  const last = at >= DOOR_LINES.length - 1
  const next = () => {
    haptic('tap'); voiced.current = false; stopPlay()
    if (last) onDone(); else setAt(at + 1)
  }
  const line = at >= 0 ? DOOR_LINES[at] : null
  return (
    <div className={`xa xa-fit xc-finale ${open ? 'open' : ''}`} data-testid="exam-door" data-line={at}>
      <button type="button" className="xc-skip" data-testid="exam-door-skip" onClick={() => { stopPlay(); onDone() }}>Пропустить</button>
      <div className={`xc-doorway l${at}`} ref={wide}>
        <span className="in" aria-hidden="true" dangerouslySetInnerHTML={{ __html: insideSvg(last) }} />
        <div className={`leaf ${drag.current !== null ? 'held' : ''}`} style={{ transform: `perspective(700px) rotateY(${-pull * 104}deg)` }} role="button" tabIndex={-1} aria-label="Дверь пекарни" data-testid="exam-door-leaf"
          onPointerDown={(e) => { if (open) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = e.clientX }}
          onPointerMove={(e) => { if (drag.current === null || open) return; const k = Math.max(0, Math.min(1, (e.clientX - drag.current) / ((wide.current?.clientWidth ?? 260) * 0.6))); setPull(k * 0.8); if (k >= 0.7) push() }}
          onPointerUp={() => { if (!open) { drag.current = null; setPull(0) } }} onPointerCancel={() => { if (!open) { drag.current = null; setPull(0) } }}
          dangerouslySetInnerHTML={{ __html: doorSvg }} />
      </div>
      <div className="xc-said" aria-live="polite">
        {line ? <div key={at}><small>{WHO[line.who]}</small><b lang="ka" data-testid="exam-door-line">{line.ka}</b><span>{line.ru}</span></div> : !open && <div><b className="try">Попробуй сам</b><span>веди дверь вправо</span></div>}
      </div>
      <div className="xa-foot">
        {!open ? <button type="button" className="xa-btn gold" data-testid="exam-door-push" onClick={push}>Толкнуть</button>
          : <button type="button" className="xa-btn gold" data-testid="exam-door-next" disabled={at < 0} onClick={next}>{last ? 'Войти' : 'Дальше'}</button>}
      </div>
    </div>
  )
}
