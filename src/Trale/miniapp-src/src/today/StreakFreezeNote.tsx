import React, { useEffect, useState } from 'react'
import { Snowflake } from '../components/Snowflake'

// «Заморозка спасла серию» — один раз на каждую использованную заморозку (ключ — последний закрытый день),
// и только пока это свежая новость: не позже недели после пропущенного дня.

const KEY = 'streak-freeze-note:'
const FRESH_DAYS = 7

function utcToday(): string {
  return new Date().toISOString().slice(0, 10)
}

function daysBetween(fromDay: string, toDay: string): number {
  return Math.round((Date.parse(`${toDay}T00:00:00Z`) - Date.parse(`${fromDay}T00:00:00Z`)) / 86_400_000)
}

/** Показать ли заметку про последний день, который закрыла заморозка. */
export function shouldShowFreezeNote(lastFrozenDay: string | null | undefined, today = utcToday()): boolean {
  if (!lastFrozenDay || !/^\d{4}-\d{2}-\d{2}$/.test(lastFrozenDay)) return false
  const age = daysBetween(lastFrozenDay, today)
  if (!(age >= 0 && age <= FRESH_DAYS)) return false
  try { return localStorage.getItem(KEY + lastFrozenDay) !== '1' } catch { return false }
}

function markSeen(day: string) { try { localStorage.setItem(KEY + day, '1') } catch {} }

export function freezeNoteText(left: number): string {
  return `Заморозка спасла серию · осталось ${left}`
}

/** Одна строка над сценой «Сегодня». Видна до ухода с экрана, повторно не показывается. */
export default function StreakFreezeNote({ lastFrozenDay, freezesLeft }: { lastFrozenDay?: string | null; freezesLeft: number }) {
  // Прогресс может прийти уже после появления экрана — решаем, когда узнали день; отметка «видел» сразу,
  // а строка остаётся до ухода с экрана.
  const [shownFor, setShownFor] = useState<string | null>(null)
  useEffect(() => {
    if (lastFrozenDay && shouldShowFreezeNote(lastFrozenDay)) {
      markSeen(lastFrozenDay)
      setShownFor(lastFrozenDay)
    }
  }, [lastFrozenDay])
  if (!shownFor) return null
  return (
    <div className="px-5 pt-1" data-testid="streak-freeze-note">
      <div className="mx-auto flex w-fit max-w-full items-center gap-1.5 rounded-full border-[1.5px] border-jewelInk bg-[#D6ECFA] px-3 py-1 font-sans text-[12.5px] font-bold text-navy">
        <Snowflake size={14} />
        <span className="truncate">{freezeNoteText(freezesLeft)}</span>
      </div>
    </div>
  )
}
