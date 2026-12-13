import React from 'react'
import { useGiftPromo } from './promo'
import { appEvents } from '../analytics/appEvents'

/** Коробка с бантом — значок подарка (не эмодзи). */
export function GiftBoxIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <g stroke="#15100A" strokeWidth="2.4" strokeLinejoin="round">
        <rect x="6" y="17" width="28" height="19" rx="3" fill="#E01A3C" />
        <rect x="4" y="11" width="32" height="8" rx="2.5" fill="#F0506C" />
        <rect x="17" y="11" width="6" height="25" fill="#F5B820" />
        <path d="M20 11 C14 2 7 5 10 9 C12 12 17 11 20 11Z M20 11 C26 2 33 5 30 9 C28 12 23 11 20 11Z" fill="#F5B820" />
      </g>
    </svg>
  )
}

/**
 * «Подари грузинский к Новому году — до 7 января» с отсчётом. Пока идёт акция (по часам сервера) — на главной и в
 * шторке покупки; тап — экран покупки подарка. После конца акции не показывается.
 */
export default function GiftBanner({ onOpen, where }: { onOpen: () => void; where: 'home' | 'paywall' }) {
  const { active, leftText } = useGiftPromo()
  if (!active) return null
  const tap = () => { appEvents.tap(`gift-banner-${where}`); onOpen() }
  // На главной — плотная ленточка в две короткие строки: экран «Сегодня» должен влезать без прокрутки.
  if (where === 'home') return (
    <button
      type="button"
      data-testid="gift-banner-home"
      onClick={tap}
      className="w-full text-left flex items-center gap-2 rounded-2xl pl-2 pr-2.5 py-1 min-h-[44px] active:translate-y-[2px] transition-transform"
      style={{ background: '#0E3F7D', border: '1.5px solid #15100A', boxShadow: '2px 2px 0 #15100A' }}
    >
      <span className="shrink-0"><GiftBoxIcon size={26} /></span>
      <span className="flex-1 min-w-0">
        <span className="block truncate font-sans text-[13px] font-extrabold leading-tight text-cream">
          Подари грузинский к Новому году
        </span>
        <span className="block truncate font-sans text-[11px] font-bold leading-tight" style={{ color: '#FCD76D' }}>
          до 7 января · осталось <span className="tabular-nums" data-testid="gift-banner-left">{leftText}</span>
        </span>
      </span>
      <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
        <path d="M6 3 L11 8 L6 13" fill="none" stroke="#FDFAEF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
  return (
    <button
      type="button"
      data-testid={`gift-banner-${where}`}
      onClick={tap}
      className="w-full text-left flex items-center gap-3 rounded-2xl px-3 py-2 min-h-[52px] active:translate-y-[2px] transition-transform"
      style={{ background: '#0E3F7D', border: '2px solid #15100A', boxShadow: '0 3px 0 #15100A' }}
    >
      <span className="shrink-0"><GiftBoxIcon size={32} /></span>
      <span className="flex-1 min-w-0">
        <span className="block font-sans text-[14px] font-extrabold leading-tight text-cream">
          Подари грузинский к Новому году — до 7 января
        </span>
        <span className="block font-sans text-[12px] font-bold leading-tight mt-0.5" style={{ color: '#FCD76D' }}>
          Осталось <span className="tabular-nums" data-testid="gift-banner-left">{leftText}</span>
        </span>
      </span>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
        <path d="M6 3 L11 8 L6 13" fill="none" stroke="#FDFAEF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
