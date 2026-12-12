import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

// tralebot.com/pay — paying for Pro by a bank transfer, for people whose card Telegram Stars refuse:
// a Russian card (rubles by СБП) or a Georgian one (lari by IBAN). A plain web page only: main.tsx draws it
// on /pay when the page is NOT opened inside Telegram. Steps: log in with the Telegram Login Widget → pick
// the card and a plan → transfer the exact sum → upload the receipt. `?card=ge` opens on the Georgian card.
// The owner approves in the bot; the person gets a message there. Backend: PayController (/api/pay/*).

export type Currency = 'RUB' | 'GEL'

export interface PayPlan {
  plan: string
  title: string
  currency: Currency
  price: number
  regularPrice: number
}

export interface PayState {
  available: boolean
  botUsername?: string
  currencies: Currency[]
  plans: PayPlan[]
  // The New Year promo «Подари грузинский»: gift prices and until when; absent after the promo.
  giftPlans?: { plan: string; title: string; currency: Currency; price: number }[]
  giftPromo?: { endsAtUtc: string; newYearUtc: string; canOpenAtNewYear: boolean } | null
  oldPrices: boolean
  session: { name?: string | null; username?: string | null } | null
  knownUser: boolean
  request: {
    id: string
    plan: string
    planTitle: string
    currency: Currency
    amount: string
    status: 'pending' | 'approved' | 'rejected'
    receiptSent: boolean
    isGift?: boolean
    giftLink?: string | null
  } | null
  transfer: { phone: string; bank: string; recipient: string } | null
  transferGel: { iban: string; bank: string; recipient: string } | null
  proUntilUtc?: string | null
  isLifetime: boolean
}

const SUPPORT = 'https://t.me/TraleBotSupport'
const MAX_BYTES = 10 * 1024 * 1024
// The server takes up to 10 MB, but anything over ~1 MB may be cut off on the way, so pictures are shrunk here first.
const SAFE_BYTES = 900 * 1024

function canvasBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
}

/** Shrinks a receipt photo/screenshot to a small JPEG; leaves small files and PDFs as they are. */
export async function shrinkReceipt(f: File): Promise<File> {
  if (!f.type.startsWith('image/') || f.size <= SAFE_BYTES) return f
  let bitmap: ImageBitmap
  try { bitmap = await createImageBitmap(f) } catch { return f }
  for (const [side, quality] of [[1800, 0.82], [1400, 0.7], [1100, 0.6]] as const) {
    const k = Math.min(1, side / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * k)
    canvas.height = Math.round(bitmap.height * k)
    const ctx = canvas.getContext('2d')
    if (!ctx) return f
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await canvasBlob(canvas, quality)
    if (blob && blob.size <= SAFE_BYTES) return new File([blob], 'receipt.jpg', { type: 'image/jpeg' })
  }
  return f
}
const ACCEPT = 'image/jpeg,image/png,image/webp,application/pdf'

const ERRORS: Record<string, string> = {
  bad_login: 'Не получилось войти. Попробуйте ещё раз.',
  no_session: 'Сессия закончилась — войдите ещё раз.',
  unavailable: 'Оплата картой временно недоступна.',
  unknown_user: 'Сначала откройте бота в Telegram.',
  unknown_plan: 'Такого тарифа нет.',
  already_lifetime: 'У вас уже Pro навсегда.',
  no_file: 'Выберите файл с чеком.',
  too_large: 'Файл слишком большой. Пришлите скриншот чека — картинку мы сожмём сами.',
  pdf_too_large: 'PDF больше 1 МБ. Пришлите вместо него скриншот чека — картинку мы сожмём сами.',
  bad_type: 'Нужен чек в JPG, PNG, WEBP или PDF.',
  no_request: 'Сначала выберите тариф.',
  unknown_currency: 'Такой способ оплаты не поддерживается.',
  promo_over: 'Акция «Подари грузинский» закончилась.',
}

const SYMBOL: Record<Currency, string> = { RUB: '₽', GEL: '₾' }
const CARD_TITLE: Record<Currency, string> = { RUB: 'Российская карта (СБП)', GEL: 'Грузинская карта (₾)' }

/** The card picked at first: the pending request's, else `?card=ge` for lari, else rubles — of those on offer. */
function initialCurrency(state: PayState): Currency {
  const offered = state.currencies ?? []
  if (state.request?.status === 'pending' && offered.includes(state.request.currency)) return state.request.currency
  const wanted: Currency = /^(ge|gel|ka)$/i.test(new URLSearchParams(window.location.search).get('card') ?? '') ? 'GEL' : 'RUB'
  return offered.includes(wanted) ? wanted : offered[0] ?? 'RUB'
}

async function call(path: string, init?: RequestInit): Promise<PayState> {
  const res = await fetch(path, { credentials: 'same-origin', ...init })
  let body: any = null
  try { body = await res.json() } catch {}
  if (!res.ok) throw new Error(ERRORS[body?.error] ?? 'Что-то пошло не так. Попробуйте ещё раз.')
  return body as PayState
}

const postJson = (path: string, data: unknown) =>
  call(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })

function money(n: number) {
  return n.toLocaleString('ru-RU').replace(/ /g, ' ')
}

function ddmmyyyy(iso: string) {
  // Tbilisi time (UTC+4), as in the bot's messages.
  const d = new Date(new Date(iso).getTime() + 4 * 3600_000)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getUTCDate())}.${p(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`
}

export default function PayScreen() {
  const [state, setState] = useState<PayState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [choosing, setChoosing] = useState(false)

  const run = useCallback(async (action: () => Promise<PayState>) => {
    setBusy(true)
    setError(null)
    try {
      setState(await action())
      setChoosing(false)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => {
    document.title = 'Оплата картой — TraleBot'
    run(() => call('/api/pay/state'))
  }, [run])

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <div className="mn-kilim-full" />
      <main className="w-full max-w-[440px] mx-auto px-4 pt-8 pb-12 flex-1">
        <a href="/" className="mn-eyebrow text-navy">TraleBot · ისწავლე ქართული</a>
        <h1 className="font-sans text-[28px] font-extrabold text-jewelInk leading-tight mt-2 mb-5">
          Оплата картой
        </h1>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border-[1.5px] border-ruby bg-ruby-wash px-4 py-3 font-sans text-[14px] text-ruby-deep">
            {error}
          </div>
        )}

        {!state ? (
          <p className="font-sans text-[14px] text-jewelInk-mid">Загружаем…</p>
        ) : (
          <Body state={state} busy={busy} run={run} choosing={choosing} setChoosing={setChoosing} setError={setError} />
        )}
      </main>
      <footer className="w-full max-w-[440px] mx-auto px-4 pb-8 font-sans text-[13px] text-jewelInk-hint">
        Вопросы об оплате — <a className="underline text-navy" href={SUPPORT} target="_blank" rel="noopener noreferrer">поддержка в Telegram</a>
      </footer>
    </div>
  )
}

interface BodyProps {
  state: PayState
  busy: boolean
  run: (action: () => Promise<PayState>) => Promise<void>
  choosing: boolean
  setChoosing: (v: boolean) => void
  setError: (v: string | null) => void
}

function Body({ state, busy, run, choosing, setChoosing, setError }: BodyProps) {
  const bot = state.botUsername || 'trale_bot'
  const botLink = `https://t.me/${bot}`

  if (!state.available) {
    return (
      <Card>
        <Title>Оплата картой временно недоступна</Title>
        <Text>Оплатить Pro можно звёздами прямо в боте или напишите в поддержку — подскажем.</Text>
        <a className="jewel-btn jewel-btn-navy w-full mt-4" href={botLink}>Открыть @{bot}</a>
      </Card>
    )
  }

  if (!state.session) return <Login bot={bot} run={run} />

  const logout = (
    <button
      type="button"
      onClick={() => run(() => call('/api/pay/logout', { method: 'POST' }))}
      className="font-sans text-[13px] text-jewelInk-hint underline min-h-[44px]"
    >
      Выйти{state.session.username ? ` (@${state.session.username})` : ''}
    </button>
  )

  if (!state.knownUser) {
    return (
      <>
        <Card>
          <Title>Сначала откройте @{bot}</Title>
          <Text>Мы не нашли вас среди учеников. Откройте бота в Telegram, нажмите «Старт» — и возвращайтесь сюда.</Text>
          <a className="jewel-btn jewel-btn-navy w-full mt-4" href={`${botLink}?start=pay`}>Открыть @{bot}</a>
        </Card>
        {logout}
      </>
    )
  }

  if (state.isLifetime) {
    return (
      <>
        <Card>
          <Title>У вас уже Pro навсегда</Title>
          <Text>Платить больше не нужно — всё открыто в боте.</Text>
        </Card>
        {logout}
      </>
    )
  }

  const r = state.request
  if (r && r.status === 'pending' && r.receiptSent) {
    return (
      <>
        <Card>
          <Title>Чек получен</Title>
          <Text>{r.isGift
            ? 'Проверим перевод в течение нескольких часов — ссылка на подарок придёт в бот.'
            : 'Включим доступ в течение нескольких часов — сообщение придёт в бот.'}</Text>
          <Text muted>{r.planTitle} · {r.amount} {SYMBOL[r.currency] ?? '₽'}</Text>
        </Card>
        {logout}
      </>
    )
  }

  if (r && r.status === 'pending' && !choosing && (r.currency === 'GEL' ? state.transferGel : state.transfer)) {
    return (
      <>
        <Transfer state={state} busy={busy} run={run} setError={setError} onChangePlan={() => setChoosing(true)} />
        {logout}
      </>
    )
  }

  return (
    <>
      {r?.status === 'approved' && !choosing && r.isGift && r.giftLink && (
        <Card>
          <Title>Подарок оплачен</Title>
          <Text>Отправьте эту ссылку тому, кому дарите. Вам — +30 дней Pro.</Text>
          <div data-testid="pay-gift-link">
            <CopyRow label="Ссылка на подарок" value={r.giftLink} copy={r.giftLink} />
          </div>
        </Card>
      )}
      {r?.status === 'approved' && !choosing && !r.isGift && (
        <Card>
          <Title>Pro включён</Title>
          <Text>{state.proUntilUtc ? `Доступ открыт до ${ddmmyyyy(state.proUntilUtc)}.` : 'Доступ открыт.'} Продлить можно здесь же.</Text>
        </Card>
      )}
      {r?.status === 'rejected' && !choosing && (
        <Card>
          <Title>Не нашли перевод</Title>
          <Text>
            Напишите в <a className="underline text-navy" href={SUPPORT} target="_blank" rel="noopener noreferrer">поддержку</a> — разберёмся. Или оформите оплату заново.
          </Text>
        </Card>
      )}
      <Plans state={state} busy={busy} run={run} />
      {r?.status === 'pending' && (
        <button type="button" onClick={() => setChoosing(false)} className="font-sans text-[14px] text-navy underline min-h-[44px] mr-4">
          Назад к оплате
        </button>
      )}
      {logout}
    </>
  )
}

function Login({ bot, run }: { bot: string; run: BodyProps['run'] }) {
  const box = useRef<HTMLDivElement>(null)
  const local = ['localhost', '127.0.0.1'].includes(window.location.hostname)

  useEffect(() => {
    ;(window as any).onTelegramAuth = (user: Record<string, unknown>) => {
      const fields = Object.fromEntries(Object.entries(user).map(([k, v]) => [k, String(v)]))
      run(() => postJson('/api/pay/login', fields))
    }
    const el = box.current
    if (!el) return
    const s = document.createElement('script')
    s.async = true
    s.src = 'https://telegram.org/js/telegram-widget.js?22'
    s.setAttribute('data-telegram-login', bot)
    s.setAttribute('data-size', 'large')
    s.setAttribute('data-radius', '12')
    s.setAttribute('data-userpic', 'false')
    s.setAttribute('data-request-access', 'write')
    s.setAttribute('data-onauth', 'onTelegramAuth(user)')
    el.appendChild(s)
    return () => { el.innerHTML = '' }
  }, [bot, run])

  return (
    <Card>
      <Title>Войти через Telegram</Title>
      <Text>Чтобы мы знали, кому включить Pro. Войдите тем же аккаунтом, в котором занимаетесь в @{bot}.</Text>
      <div ref={box} className="mt-4 min-h-[48px] flex justify-center" data-testid="tg-login" />
      {local && (
        <button
          type="button"
          className="jewel-btn jewel-btn-cream w-full mt-4"
          onClick={() => {
            const id = Number(prompt('Telegram id для входа на стенде') || 0)
            if (id) run(() => postJson('/api/pay/dev-login', { telegramId: id, name: 'Тест', username: 'stand' }))
          }}
        >
          Войти на стенде
        </button>
      )}
    </Card>
  )
}

function Plans({ state, busy, run }: Pick<BodyProps, 'state' | 'busy' | 'run'>) {
  const [currency, setCurrency] = useState<Currency>(() => initialCurrency(state))
  const promo = state.giftPromo ?? null
  const [gift, setGift] = useState(() => !!promo && /^gift$/i.test(new URLSearchParams(window.location.search).get('for') ?? ''))
  const [wish, setWish] = useState('')
  const [atNewYear, setAtNewYear] = useState(false)
  const giftPlans = (state.giftPlans ?? []).filter((p) => p.currency === currency)
  const plans: PayPlan[] = gift
    ? giftPlans.map((p) => ({ ...p, regularPrice: p.price }))
    : state.plans.filter((p) => p.currency === currency)
  const [picked, setPicked] = useState(state.request?.plan ?? plans.find((p) => p.plan === 'Year')?.plan ?? plans[0]?.plan)
  const chosen = plans.some((p) => p.plan === picked) ? picked : plans.find((p) => p.plan === 'Year')?.plan ?? plans[0]?.plan
  const offered = state.currencies ?? []
  return (
    <Card>
      {promo && giftPlans.length > 0 && (
        <>
          <Title>Кому</Title>
          <div className="flex gap-2 mt-3 mb-1" role="radiogroup" aria-label="Кому">
            {[false, true].map((g) => (
              <button
                key={String(g)}
                type="button"
                role="radio"
                aria-checked={g === gift}
                data-testid={g ? 'pay-for-gift' : 'pay-for-self'}
                onClick={() => setGift(g)}
                className={`flex-1 rounded-xl border-[1.5px] px-4 min-h-[52px] font-sans text-[15px] font-extrabold text-jewelInk ${g === gift ? 'border-jewelInk bg-gold-wash' : 'border-cream-edge bg-cream-tile'}`}
              >
                {g ? 'В подарок' : 'Себе'}
              </button>
            ))}
          </div>
          <Text muted>«Подари грузинский» — до 7 января. Тому, кому дарите, придёт ссылка, вам — +30 дней Pro.</Text>
          <div className="h-4" />
        </>
      )}
      {offered.length > 1 && (
        <>
          <Title>Какой картой платите</Title>
          <div className="flex flex-col gap-2 mt-3 mb-5" role="radiogroup" aria-label="Карта">
            {offered.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={c === currency}
                onClick={() => setCurrency(c)}
                className={`rounded-xl border-[1.5px] px-4 min-h-[52px] text-left font-sans text-[15px] font-extrabold text-jewelInk ${c === currency ? 'border-jewelInk bg-gold-wash' : 'border-cream-edge bg-cream-tile'}`}
              >
                {CARD_TITLE[c]}
              </button>
            ))}
          </div>
        </>
      )}
      <Title>Выберите тариф</Title>
      <div className="flex flex-col gap-2 mt-3" role="radiogroup" aria-label="Тариф">
        {plans.map((p) => {
          const active = p.plan === chosen
          const cheaper = p.price < p.regularPrice
          return (
            <button
              key={p.plan}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setPicked(p.plan)}
              className={`flex items-center justify-between rounded-xl border-[1.5px] px-4 min-h-[56px] text-left ${active ? 'border-jewelInk bg-gold-wash' : 'border-cream-edge bg-cream-tile'}`}
            >
              <span className="font-sans text-[15px] font-extrabold text-jewelInk">{p.title}</span>
              <span className="font-sans text-[16px] font-extrabold text-jewelInk whitespace-nowrap">
                {cheaper && <s className="text-[13px] font-bold text-jewelInk-hint mr-2">{money(p.regularPrice)} {SYMBOL[currency]}</s>}
                {money(p.price)} {SYMBOL[currency]}
              </span>
            </button>
          )
        })}
      </div>
      {!gift && state.oldPrices && plans.some((p) => p.price < p.regularPrice) && (
        <Text muted>Для вас — старые цены.</Text>
      )}
      {gift && (
        <div className="mt-4">
          <label className="font-sans text-[14px] font-bold text-jewelInk-mid" htmlFor="pay-gift-wish">Пожелание — по желанию</label>
          <textarea
            id="pay-gift-wish"
            data-testid="pay-gift-wish"
            maxLength={140}
            rows={3}
            value={wish}
            onChange={(e) => setWish(e.target.value.slice(0, 140))}
            className="mt-2 w-full rounded-xl border-[1.5px] border-cream-edge bg-white px-3 py-2 font-sans text-[15px] text-jewelInk"
          />
          {promo?.canOpenAtNewYear && (
            <label className="mt-3 flex items-center gap-3 min-h-[44px] font-sans text-[15px] text-jewelInk">
              <input type="checkbox" data-testid="pay-gift-newyear" checked={atNewYear} onChange={(e) => setAtNewYear(e.target.checked)} className="h-5 w-5" />
              Открыть в полночь 31 декабря
            </label>
          )}
        </div>
      )}
      <button
        type="button"
        disabled={busy || !chosen}
        onClick={() => run(() => postJson('/api/pay/request', gift
          ? { plan: chosen, currency, gift: true, wish: wish.trim() || null, openAtNewYear: atNewYear }
          : { plan: chosen, currency }))}
        className="jewel-btn jewel-btn-gold w-full mt-4"
      >
        Дальше
      </button>
    </Card>
  )
}

function Transfer({ state, busy, run, setError, onChangePlan }: Pick<BodyProps, 'state' | 'busy' | 'run' | 'setError'> & { onChangePlan: () => void }) {
  const r = state.request!
  const file = useRef<HTMLInputElement>(null)

  const upload = (picked: File | undefined) => {
    if (!picked) return
    if (picked.type === 'application/pdf' && picked.size > SAFE_BYTES) { setError(ERRORS.pdf_too_large); return }
    run(async () => {
      const f = await shrinkReceipt(picked)
      if (f.size > SAFE_BYTES || f.size > MAX_BYTES) throw new Error(ERRORS.too_large)
      const form = new FormData()
      form.append('file', f)
      return call('/api/pay/receipt', { method: 'POST', body: form })
    })
  }

  return (
    <Card>
      <div className="mn-eyebrow text-jewelInk-mid">{r.planTitle}</div>
      {r.currency === 'GEL' && state.transferGel ? (
        <>
          <p className="font-sans text-[17px] font-extrabold text-jewelInk leading-snug mt-1">
            Переведите {r.amount} ₾ на счёт {state.transferGel.iban} (банк {state.transferGel.bank}, получатель {state.transferGel.recipient})
          </p>
          <Text muted>Перевод по IBAN — из приложения любого грузинского банка. Сумма с тетри — именно по ней мы найдём ваш перевод.</Text>
          <div className="flex flex-col gap-2 mt-4">
            <CopyRow label="Сумма" value={`${r.amount} ₾`} copy={r.amount.replace(',', '.')} />
            <CopyRow label="IBAN" value={state.transferGel.iban} copy={state.transferGel.iban.replace(/\s/g, '')} />
            <CopyRow label="Получатель" value={state.transferGel.recipient} copy={state.transferGel.recipient} />
            <Row label="Банк" value={state.transferGel.bank} />
          </div>
        </>
      ) : (
        <>
          <p className="font-sans text-[17px] font-extrabold text-jewelInk leading-snug mt-1">
            Переведите {r.amount} ₽ по СБП на номер {state.transfer!.phone} (банк {state.transfer!.bank}, получатель {state.transfer!.recipient})
          </p>
          <Text muted>Сумма с копейками — именно по ней мы найдём ваш перевод.</Text>
          <div className="flex flex-col gap-2 mt-4">
            <CopyRow label="Сумма" value={`${r.amount} ₽`} copy={r.amount} />
            <CopyRow label="Телефон" value={state.transfer!.phone} copy={state.transfer!.phone.replace(/[^\d+]/g, '')} />
            <Row label="Банк" value={state.transfer!.bank} />
            <Row label="Получатель" value={state.transfer!.recipient} />
          </div>
        </>
      )}

      <div className="font-sans text-[15px] font-extrabold text-jewelInk mt-5">После перевода загрузите чек</div>
      <Text muted>Подойдёт скриншот из приложения банка. Большую картинку мы сожмём сами. PDF — до 1 МБ.</Text>
      <input
        ref={file}
        type="file"
        accept={ACCEPT}
        className="hidden"
        data-testid="receipt-input"
        onChange={(e) => upload(e.target.files?.[0])}
      />
      <button type="button" disabled={busy} onClick={() => file.current?.click()} className="jewel-btn jewel-btn-navy w-full mt-3">
        {busy ? 'Отправляем…' : 'Загрузить чек'}
      </button>
      <button type="button" onClick={onChangePlan} className="font-sans text-[14px] text-navy underline min-h-[44px] mt-2">
        {(state.currencies ?? []).length > 1 ? 'Сменить тариф или карту' : 'Сменить тариф'}
      </button>
    </Card>
  )
}

function CopyRow({ label, value, copy }: { label: string; value: string; copy: string }) {
  const [done, setDone] = useState(false)
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-cream-deep px-3 min-h-[52px]">
      <div className="min-w-0">
        <div className="font-sans text-[11px] text-jewelInk-hint">{label}</div>
        <div className="font-sans text-[16px] font-extrabold text-jewelInk truncate">{value}</div>
      </div>
      <button
        type="button"
        onClick={async () => {
          try { await navigator.clipboard.writeText(copy); setDone(true); setTimeout(() => setDone(false), 1500) } catch {}
        }}
        className="shrink-0 rounded-lg border-[1.5px] border-jewelInk bg-cream-tile px-3 min-h-[44px] font-sans text-[13px] font-bold text-jewelInk"
      >
        {done ? 'Скопировано' : 'Скопировать'}
      </button>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-cream-deep px-3 py-2">
      <div className="font-sans text-[11px] text-jewelInk-hint">{label}</div>
      <div className="font-sans text-[15px] font-bold text-jewelInk">{value}</div>
    </div>
  )
}

function Card({ children }: { children: ReactNode }) {
  return <section className="jewel-tile px-4 py-5 mb-4">{children}</section>
}

function Title({ children }: { children: ReactNode }) {
  return <h2 className="font-sans text-[20px] font-extrabold text-jewelInk leading-tight">{children}</h2>
}

function Text({ children, muted }: { children: ReactNode; muted?: boolean }) {
  return <p className={`font-sans text-[14px] leading-snug mt-2 ${muted ? 'text-jewelInk-hint' : 'text-jewelInk-soft'}`}>{children}</p>
}
