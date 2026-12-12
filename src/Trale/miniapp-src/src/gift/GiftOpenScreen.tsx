import React, { useEffect, useMemo, useRef, useState } from 'react'
import { gifts, type GiftRedeemDto } from '../api'
import { shareReferral } from '../referralShare'
import { appEvents } from '../analytics/appEvents'
import LoaderLetter from '../components/LoaderLetter'
import Mascot from '../components/Mascot'
import PopupEnvelope from './PopupEnvelope'
import { giftMonths, serverClock } from './giftLogic'
import { useCountdown } from './promo'

const SHARE_TEXT = 'Тебе подарили грузинский! გილოცავთ ახალ წელს! (гилоцавт ахал целс!)'

interface Props {
  code: string
  /** Подарок открыт: доступ уже другой — профиль надо перечитать. */
  onRedeemed: () => void
  /** «Начать первый урок»: новичку — обычное знакомство, остальным — следующий урок. */
  onStart: () => void
}

/** Получатель открывает подарок: конверт с открыткой; до полуночи — запечатан, с отсчётом; чужой или занятый — объясняем. */
export default function GiftOpenScreen({ code, onRedeemed, onStart }: Props) {
  const [res, setRes] = useState<GiftRedeemDto | null>(null)
  const [failed, setFailed] = useState(false)
  const told = useRef(false)

  function redeem() {
    gifts.redeem(code).then((r) => {
      setRes(r)
      if ((r.status === 'redeemed' || r.status === 'already-yours') && !told.current) {
        told.current = true
        onRedeemed()
      }
    }).catch(() => setFailed(true))
  }
  useEffect(redeem, [code]) // eslint-disable-line react-hooks/exhaustive-deps

  const serverNow = res?.serverNowUtc
  const clock = useMemo(() => serverClock(serverNow), [serverNow])
  const opensAt = res?.status === 'not-yet' ? res.gift?.opensAtUtc ?? null : null
  const left = useCountdown(opensAt, clock)
  // Полночь наступила, пока экран открыт: спрашиваем сервер ещё раз — подарок откроется.
  useEffect(() => {
    if (opensAt && !left) { const t = setTimeout(redeem, 800); return () => clearTimeout(t) }
  }, [opensAt, Boolean(left)]) // eslint-disable-line react-hooks/exhaustive-deps

  if (failed) return <Plain title="Связь потерялась" text="Проверь интернет и открой ссылку ещё раз." action={{ label: 'Попробовать снова', onClick: () => { setFailed(false); redeem() } }} />
  if (!res) return <div className="min-h-[100dvh] flex items-center justify-center bg-cream"><LoaderLetter /></div>

  const g = res.gift
  if (res.status === 'not-found') return <Plain title="Не нашли такой подарок" text="Проверь ссылку — может, она скопировалась не целиком. А учиться можно и сейчас." action={{ label: 'Открыть TraleBot', onClick: onStart }} />
  if (res.status === 'used') return <Plain title="Этот подарок уже открыли" text="Ссылка работает один раз. Если подарок был для тебя — спроси у того, кто дарил." action={{ label: 'Открыть TraleBot', onClick: onStart }} />
  if (res.status === 'own' && g) {
    return <Plain title="Это твой подарок" text={`${g.title} Pro ждёт получателя. Отправь ему ссылку — он откроет конверт с открыткой.`}
      action={{ label: 'Отправить', onClick: () => g.link && shareReferral(g.link, SHARE_TEXT) }} secondary={{ label: 'Назад', onClick: onStart }} />
  }

  const locked = res.status === 'not-yet'
  const from = g?.fromName?.trim() || null
  const sheet = g ? (
    <>
      <div className="gs-from">
        <span className="gs-ava">{(from ?? 'T')[0].toUpperCase()}</span>
        <span>{from ? `${from} дарит тебе` : 'Тебе подарок'}</span>
      </div>
      <h1 className="gs-title">{g.title} <span className="accent">грузинского</span><br />в TraleBot</h1>
      {g.wish && <p className="gs-wish" data-testid="gift-wish-text">{g.wish}</p>}
      <button type="button" className="gs-cta" data-testid="gift-start" onClick={() => { appEvents.tap('gift-start'); onStart() }}>Начать первый урок</button>
      <div className="gs-sub">Pro открыт на {giftMonths(g.days)}</div>
    </>
  ) : null

  return (
    <>
      <PopupEnvelope
        locked={locked}
        hint={locked ? 'Подарок откроется в полночь 31 декабря' : 'Нажми на печать'}
        sheet={sheet}
        onOpened={() => appEvents.tap('gift-envelope')}
      />
      {locked && (
        <div className="fixed left-0 right-0 z-[40] flex justify-center px-4" style={{ bottom: 'calc(var(--safe-b) + 16px)' }} data-testid="gift-teaser">
          <div className="w-full max-w-[460px] rounded-[24px] px-5 py-4 text-center" style={{ background: '#FBF6EC', boxShadow: '0 3px 0 #E8DEC5, 0 -10px 40px -10px rgba(0,0,0,.45)' }}>
            <div className="font-sans text-[14px] font-bold text-jewelInk-mid">{from ? `Подарок от: ${from}` : 'Тебе приготовили подарок'}</div>
            <div className="font-sans text-[20px] font-extrabold text-jewelInk mt-1 leading-tight">Подарок откроется в полночь 31 декабря</div>
            <div className="flex justify-center gap-2 mt-3" data-testid="gift-teaser-countdown">
              {[['дн', left?.days], ['ч', left?.hours], ['мин', left?.minutes], ['сек', left?.seconds]].map(([label, v]) => (
                <div key={label as string} className="w-[60px] rounded-xl py-1.5" style={{ background: '#0E3F7D' }}>
                  <div className="font-sans text-[22px] font-extrabold tabular-nums" style={{ color: '#FCD76D' }}>{String(v ?? 0).padStart(2, '0')}</div>
                  <div className="font-sans text-[11px] font-bold" style={{ color: '#C9DBF0' }}>{label}</div>
                </div>
              ))}
            </div>
            <div className="font-sans text-[12px] text-jewelInk-hint mt-2">Загляни сюда в новогоднюю ночь — конверт будет ждать.</div>
          </div>
        </div>
      )}
    </>
  )
}

function Plain({ title, text, action, secondary }: {
  title: string; text: string; action: { label: string; onClick: () => void }; secondary?: { label: string; onClick: () => void }
}) {
  return (
    <div className="min-h-[100dvh] bg-cream flex flex-col items-center justify-center gap-4 px-6 text-center" data-testid="gift-plain"
      style={{ paddingTop: 'calc(var(--safe-t) + 24px)', paddingBottom: 'calc(var(--safe-b) + 24px)' }}>
      <Mascot mood="think" size={120} />
      <div className="font-sans text-[22px] font-extrabold text-jewelInk">{title}</div>
      <div className="font-sans text-[15px] text-jewelInk-mid max-w-[300px]">{text}</div>
      <button type="button" onClick={action.onClick} className="jewel-btn w-full max-w-[320px] min-h-[52px] font-sans text-[16px] font-extrabold"
        style={{ background: '#F5B820', color: '#15100A', border: '2px solid #15100A', boxShadow: '0 3px 0 #15100A' }}>{action.label}</button>
      {secondary && <button type="button" onClick={secondary.onClick} className="font-sans text-[14px] text-jewelInk-mid min-h-[44px]">{secondary.label}</button>}
    </div>
  )
}
