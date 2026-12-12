import React, { useEffect, useRef, useState } from 'react'
import { gifts, type MyGiftDto } from '../api'
import { shareReferral } from '../referralShare'
import { appEvents } from '../analytics/appEvents'
import LoaderLetter from '../components/LoaderLetter'
import ProPaywall from '../components/ProPaywall'
import { GiftBoxIcon } from './GiftBanner'
import { useGiftPromo } from './promo'

type Step = 'form' | 'paying' | 'waiting' | 'error' | 'done'

const SHARE_TEXT_FALLBACK = 'Тебе подарили грузинский! გილოცავთ ახალ წელს! (гилоцавт ахал целс!)'

interface Props {
  /** Уже оплаченный подарок — сразу экран «отправь его». */
  giftId?: string
  onBack: () => void
  onPurchaseSuccess: () => void
}

/**
 * Акция «Подари грузинский»: полгода или год Pro в подарок, пожелание, «открыть в полночь», оплата звёздами.
 * После оплаты — открытка и кнопка «Отправить» со ссылкой t.me/<бот>?start=gift_<код>; дарящему +30 дней Pro.
 */
export default function GiftBuyScreen({ giftId, onBack, onPurchaseSuccess }: Props) {
  const { promo, active, leftText } = useGiftPromo()
  const [plan, setPlan] = useState('Year')
  const [wish, setWish] = useState('')
  const [atNewYear, setAtNewYear] = useState(false)
  const [step, setStep] = useState<Step>(giftId ? 'waiting' : 'form')
  const [mine, setMine] = useState<MyGiftDto[]>([])
  const [shareText, setShareText] = useState(SHARE_TEXT_FALLBACK)
  const [doneGift, setDoneGift] = useState<MyGiftDto | null>(null)
  const [selfPaywall, setSelfPaywall] = useState(false)
  const poll = useRef({ cancelled: false })

  function loadMine() {
    return gifts.mine().then((r) => { setMine(r.gifts); setShareText(r.shareText || SHARE_TEXT_FALLBACK); return r.gifts }).catch(() => [] as MyGiftDto[])
  }

  useEffect(() => {
    loadMine()
    if (giftId) waitFor(giftId)
    return () => { poll.current.cancelled = true }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Оплату подтверждает сервер (successful_payment приходит боту): ждём, пока подарок появится среди оплаченных.
  function waitFor(id: string) {
    const token = { cancelled: false }
    poll.current = token
    setStep('waiting')
    let attempt = 0
    const tick = async () => {
      if (token.cancelled) return
      attempt += 1
      const list = await loadMine()
      const found = list.find((g) => g.id === id)
      if (token.cancelled) return
      if (found) {
        setDoneGift(found)
        setStep('done')
        appEvents.tap('gift-paid')
        onPurchaseSuccess() // дарящему +30 дней Pro — профиль надо перечитать
        return
      }
      if (attempt >= 30) { setStep('error'); return }
      setTimeout(tick, 2000)
    }
    tick()
  }

  async function buy() {
    setStep('paying')
    try {
      const res = await gifts.purchase(plan, wish.trim(), atNewYear)
      const tg = (window as any).Telegram?.WebApp
      if (!res.invoiceLink || !res.giftId) { setStep('error'); return }
      const id = res.giftId
      if (tg?.openInvoice) {
        tg.openInvoice(res.invoiceLink, (status: string) => {
          if (status === 'paid') waitFor(id)
          else if (status === 'failed') setStep('error')
          else setStep('form')
        })
      } else {
        window.open(res.invoiceLink, '_blank')
        waitFor(id)
      }
    } catch {
      setStep('error')
    }
  }

  const maxWish = promo?.maxWishLength ?? 140
  const plans = promo?.plans ?? []
  const chosen = plans.find((p) => p.id === plan)

  if (step === 'done' && doneGift) {
    return <GiftReady gift={doneGift} shareText={shareText} bonusDays={promo?.bonusDays ?? 30} onMore={() => { setDoneGift(null); setWish(''); setStep('form') }} onBack={onBack} />
  }

  return (
    <div className="min-h-[100dvh] bg-cream flex flex-col" style={{ paddingTop: 'calc(var(--safe-t) + 12px)', paddingBottom: 'calc(var(--safe-b) + 16px)' }}>
      <div className="px-5 flex flex-col gap-4 max-w-[480px] w-full mx-auto">
        <div className="flex items-center gap-3">
          <GiftBoxIcon size={44} />
          <div className="min-w-0">
            <div className="font-geo text-[12px] font-bold text-gold-deep">«საჩუქარი» — подарок</div>
            <h1 className="font-sans text-[24px] font-extrabold text-jewelInk leading-tight">Подари грузинский</h1>
          </div>
        </div>

        {!promo ? (
          <div className="flex flex-col items-center gap-2 py-10"><LoaderLetter /></div>
        ) : !active ? (
          <div className="rounded-2xl border-2 border-jewelInk bg-white p-4 font-sans text-[15px] text-jewelInk" data-testid="gift-promo-over">
            Акция закончилась 7 января. Спасибо всем, кто дарил грузинский!
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 rounded-full self-start px-3 py-1.5 font-sans text-[13px] font-bold"
              style={{ background: '#0E3F7D', color: '#FDFAEF' }} data-testid="gift-deadline">
              До 7 января · осталось <span className="tabular-nums" style={{ color: '#FCD76D' }}>{leftText}</span>
            </div>

            <p className="font-sans text-[15px] text-jewelInk leading-snug">
              Полгода или год Pro — другу, родным, коллеге. Получатель откроет конверт с открыткой и сразу начнёт учиться.
              А тебе от нас <b>+{promo.bonusDays} дней Pro</b>.
            </p>

            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Что подарить">
              {plans.map((p) => {
                const on = p.id === plan
                return (
                  <button key={p.id} type="button" role="radio" aria-checked={on} data-testid={`gift-plan-${p.id}`}
                    onClick={() => setPlan(p.id)}
                    className="relative text-left rounded-xl border-2 px-3 py-3 min-h-[72px] flex flex-col justify-between"
                    style={{ borderColor: on ? '#15100A' : 'rgba(21,16,10,0.18)', background: on ? '#FBF6EC' : '#FFFEFA', boxShadow: on ? '0 2px 0 #15100A' : 'none' }}>
                    {p.id === 'Year' && (
                      <span className="absolute -top-2 right-2 px-1.5 py-0.5 rounded-full font-sans text-[9px] font-extrabold uppercase tracking-wider"
                        style={{ background: '#F5B820', color: '#15100A', border: '1.5px solid #15100A' }}>лучший подарок</span>
                    )}
                    <span className="font-sans text-[15px] font-extrabold text-jewelInk">{p.title}</span>
                    <span className="font-sans text-[18px] font-extrabold text-jewelInk">{p.stars} <span className="text-[14px]">⭐</span></span>
                  </button>
                )
              })}
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-sans text-[13px] font-bold text-jewelInk-mid">Пожелание — по желанию</span>
              <textarea
                data-testid="gift-wish"
                value={wish}
                maxLength={maxWish}
                rows={3}
                onChange={(e) => setWish(e.target.value.slice(0, maxWish))}
                placeholder="С Новым годом! Летом проверим твой грузинский в Тбилиси."
                className="w-full rounded-xl border-2 border-jewelInk/20 bg-white px-3 py-2 font-sans text-[15px] text-jewelInk outline-none focus:border-jewelInk resize-none"
              />
              <span className="self-end font-sans text-[11px] text-jewelInk-hint tabular-nums">{wish.length}/{maxWish}</span>
            </label>

            {promo.canOpenAtNewYear && (
              <button type="button" role="switch" aria-checked={atNewYear} data-testid="gift-newyear"
                onClick={() => setAtNewYear((v) => !v)}
                className="flex items-center gap-3 text-left rounded-xl border-2 border-jewelInk/15 bg-white px-3 py-2 min-h-[56px]">
                <span className="flex-1 min-w-0">
                  <span className="block font-sans text-[15px] font-bold text-jewelInk">Открыть в полночь 31 декабря</span>
                  <span className="block font-sans text-[12px] text-jewelInk-mid">До Нового года получатель увидит запечатанный конверт и отсчёт</span>
                </span>
                <span className="shrink-0 w-12 h-7 rounded-full relative transition-colors" style={{ background: atNewYear ? '#1B5FB0' : 'rgba(21,16,10,0.2)' }}>
                  <span className="absolute top-1 w-5 h-5 rounded-full bg-white transition-transform" style={{ left: 4, transform: atNewYear ? 'translateX(20px)' : 'none' }} />
                </span>
              </button>
            )}

            {step === 'paying' || step === 'waiting' ? (
              <div className="flex flex-col items-center gap-2 py-2" data-testid="gift-waiting">
                <LoaderLetter />
                <div className="font-sans text-[13px] text-jewelInk-mid">{step === 'paying' ? 'Открываем платёж…' : 'Ждём подтверждение оплаты…'}</div>
              </div>
            ) : (
              <>
                {step === 'error' && (
                  <div className="font-sans text-[13px] text-ruby text-center">Не получилось. Попробуй ещё раз — деньги не спишутся дважды.</div>
                )}
                <button type="button" onClick={buy} data-testid="gift-buy"
                  className="jewel-btn w-full min-h-[52px] font-sans text-[16px] font-extrabold"
                  style={{ background: '#E01A3C', color: '#FFFFFF', border: '2px solid #15100A', boxShadow: '0 3px 0 #15100A' }}>
                  {chosen ? `Подарить за ${chosen.stars} ⭐` : 'Подарить'}
                </button>
              </>
            )}

            <button type="button" onClick={() => setSelfPaywall(true)} data-testid="gift-self"
              className="font-sans text-[14px] font-bold text-navy underline min-h-[44px]">
              Купить себе по той же цене
            </button>
          </>
        )}

        {mine.length > 0 && (
          <section className="flex flex-col gap-2 pt-2" data-testid="gift-mine">
            <div className="font-sans text-[13px] font-extrabold uppercase tracking-wider text-jewelInk-mid">Твои подарки</div>
            {mine.map((g) => (
              <div key={g.id} className="flex items-center gap-3 rounded-xl border-2 border-jewelInk/15 bg-white px-3 py-2">
                <div className="flex-1 min-w-0">
                  <div className="font-sans text-[15px] font-bold text-jewelInk">{g.title} Pro</div>
                  <div className="font-sans text-[12px] text-jewelInk-mid">
                    {g.redeemed ? 'Открыт' : g.opensAtUtc ? 'Откроется в новогоднюю полночь' : 'Ждёт получателя'}
                  </div>
                </div>
                {!g.redeemed && (
                  <button type="button" onClick={() => shareReferral(g.link, shareText)}
                    className="shrink-0 rounded-full px-4 min-h-[44px] font-sans text-[14px] font-extrabold"
                    style={{ background: '#F5B820', color: '#15100A', border: '2px solid #15100A' }}>
                    Отправить
                  </button>
                )}
              </div>
            ))}
          </section>
        )}

        <button type="button" onClick={onBack} className="font-sans text-[14px] text-jewelInk-mid min-h-[44px]">Назад</button>
      </div>

      {selfPaywall && (
        <ProPaywall trigger="module" onClose={() => setSelfPaywall(false)}
          onPurchaseSuccess={() => { setSelfPaywall(false); onPurchaseSuccess() }} />
      )}
    </div>
  )
}

/** Подарок оплачен: открытка, «Отправить в Telegram», сохранить картинку. */
function GiftReady({ gift, shareText, bonusDays, onMore, onBack }: {
  gift: MyGiftDto; shareText: string; bonusDays: number; onMore: () => void; onBack: () => void
}) {
  const [copied, setCopied] = useState(false)
  const cardUrl = `${window.location.origin}/gift/card.jpg?v=2`

  function saveCard() {
    const tg = (window as any).Telegram?.WebApp
    try {
      if (tg?.downloadFile) { tg.downloadFile({ url: cardUrl, file_name: 'tralebot-podarok.jpg' }); return }
    } catch {}
    window.open(cardUrl, '_blank')
  }

  function copy() {
    navigator.clipboard?.writeText(`${shareText}\n${gift.link}`).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }).catch(() => {})
  }

  return (
    <div className="min-h-[100dvh] flex flex-col items-center" data-testid="gift-ready"
      style={{ background: 'radial-gradient(120% 80% at 50% 20%, #1B5FB0 0%, #0E3F7D 55%, #0A2A57 100%)', paddingTop: 'calc(var(--safe-t) + 16px)', paddingBottom: 'calc(var(--safe-b) + 16px)' }}>
      <div className="px-5 flex flex-col items-center gap-4 max-w-[480px] w-full">
        <img src="/gift/card.webp" alt="Открытка: «გილოცავთ ახალ წელს!» — С Новым годом!" width={720} height={900}
          className="w-[62%] max-w-[260px] h-auto rounded-2xl"
          style={{ border: '3px solid #15100A', boxShadow: '0 6px 0 #15100A', transform: 'rotate(-2deg)' }} />
        <div className="text-center">
          <h1 className="font-sans text-[24px] font-extrabold leading-tight" style={{ color: '#FDFAEF' }}>Подарок готов!</h1>
          <p className="font-sans text-[15px] mt-1 leading-snug" style={{ color: '#C9DBF0' }}>
            {gift.title} Pro — по ссылке. {gift.opensAtUtc ? 'Конверт откроется в полночь 31 декабря. ' : ''}
            Тебе — +{bonusDays} дней Pro.
          </p>
        </div>
        <button type="button" data-testid="gift-share" onClick={() => { appEvents.tap('gift-share'); shareReferral(gift.link, shareText) }}
          className="jewel-btn w-full min-h-[52px] font-sans text-[16px] font-extrabold"
          style={{ background: '#F5B820', color: '#15100A', border: '2px solid #15100A', boxShadow: '0 3px 0 #15100A' }}>
          Отправить в Telegram
        </button>
        <div className="grid grid-cols-2 gap-2 w-full">
          <button type="button" onClick={saveCard} className="min-h-[48px] rounded-xl font-sans text-[14px] font-bold"
            style={{ background: 'rgba(253,250,239,0.12)', color: '#FDFAEF', border: '2px solid rgba(253,250,239,0.4)' }}>
            Сохранить открытку
          </button>
          <button type="button" onClick={copy} className="min-h-[48px] rounded-xl font-sans text-[14px] font-bold"
            style={{ background: 'rgba(253,250,239,0.12)', color: '#FDFAEF', border: '2px solid rgba(253,250,239,0.4)' }}>
            {copied ? 'Скопировано' : 'Скопировать ссылку'}
          </button>
        </div>
        <div className="font-sans text-[12px] text-center break-all" style={{ color: '#C9DBF0' }} data-testid="gift-link">{gift.link}</div>
        <button type="button" onClick={onMore} className="font-sans text-[14px] font-bold min-h-[44px]" style={{ color: '#FCD76D' }}>Подарить ещё</button>
        <button type="button" onClick={onBack} className="font-sans text-[14px] min-h-[44px]" style={{ color: '#C9DBF0' }}>Готово</button>
      </div>
    </div>
  )
}
