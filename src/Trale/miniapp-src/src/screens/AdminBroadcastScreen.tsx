import { useEffect, useState } from 'react'
import AdminPage, { phaseOf, type AdminPhase } from '../components/admin/AdminPage'
import { AUDIENCES, audienceName } from '../admin/words'
import { adminBack, setInnerBack } from '../admin/adminNav'
import { draft as drafts, useDraft, useFocusMode } from '../admin/useKept'
import { parsePastedBroadcast, readClipboard } from '../admin/pastedBroadcast'
import { scheduledText, tomorrow, wallToUtc, zoneName, ZONES } from '../admin/schedule'
import { adminCampaigns, ApiError, type CampaignAudience, type CampaignStatusDto } from '../api'
import type { Screen } from '../types'

// Одна рассылка. Новая собирается по шагам, каждый на своём экране: текст → кнопка и куда она ведёт →
// подарок → кому → отправка (сначала себе, потом людям порциями по 25). Имя кампании даёт сервер;
// своё можно задать на шаге «Кому». Открытая по имени — сразу на отправке: дослать выбранным, выбрать
// остальных или ещё одну группу. Группа добавляется в ту же кампанию, поэтому сообщение и подарок
// человек получает один раз, в какой бы группе он ни оказался. Вместо отправки руками рассылке можно назначить
// день, час и пояс: тогда сервер сам выберет всю группу и разошлёт в этот момент. Готовую рассылку можно вставить одним куском
// текста (формат — в admin/pastedBroadcast.ts): все шаги заполнятся, и откроется отправка.

interface Props {
  /** Имя существующей кампании — открыть её отправку. */
  campaignKey?: string
  /** Открыть с черновиком, сохранённым на этом устройстве. */
  useDraft?: boolean
  /** Готовая рассылка из буфера (кнопка в списке рассылок): разобралась — сразу на отправку, нет — открыто поле с ошибкой. */
  pasted?: string
  navigate: (s: Screen) => void
}

const STEPS = ['Текст', 'Кнопка', 'Подарок', 'Кому', 'Отправка']
const PEOPLE = AUDIENCES.filter(a => a.id !== 'owner')
/** Куда может вести кнопка — экраны мини-аппа по именам; адрес подставляется сам. */
const DESTINATIONS = [
  { id: 'home', name: 'Главная', query: '' },
  { id: 'verbs', name: 'Раздел «Глаголы»', query: 'screen=verbs' },
  { id: 'vocabulary', name: 'Мой словарь', query: 'screen=vocabulary' },
  { id: 'paywall', name: 'Экран покупки', query: 'paywall=1' },
  { id: 'feedback', name: '«Написать автору»', query: 'screen=feedback' },
  { id: 'feed', name: 'Покормить Бомбору', query: 'screen=feed' },
  { id: 'custom', name: 'Свой адрес', query: '' }
]
const GIFTS = [0, 3, 7, 14]

const primary = 'jewel-btn jewel-btn-gold flex-1 font-sans text-[16px] font-extrabold'
const secondary = 'jewel-btn jewel-btn-cream font-sans text-[15px] font-extrabold'
const action = 'w-full min-h-[52px] px-4 rounded-xl border-[1.5px] border-jewelInk font-sans text-[15px] font-extrabold text-jewelInk disabled:opacity-40'
const small = 'font-sans text-[12px] text-jewelInk-mid'
const field = 'w-full px-3 py-2 rounded-xl border-[1.5px] border-jewelInk bg-white font-sans text-[15px] text-jewelInk'
const pick = (on: boolean) => ({ borderColor: on ? '#15100A' : 'rgba(21,16,10,0.18)', background: on ? '#FBF6EC' : '#FFFEFA', boxShadow: on ? '0 2px 0 #15100A' : 'none' })
const option = 'text-left px-4 py-2 rounded-xl border-2 min-h-[52px] font-sans text-[15px] font-bold text-jewelInk'

function errorText(e: unknown): string {
  if (e instanceof ApiError) {
    try { return JSON.parse(e.body).error ?? `ошибка ${e.status}` } catch { return `ошибка ${e.status}` }
  }
  return 'не получилось — проверь связь и попробуй ещё раз'
}

/** Сообщение так, как его увидит человек в Telegram. */
function Preview({ message, buttonText, picture }: { message: string; buttonText: string | null; picture?: string | null }) {
  return (
    <div className="rounded-2xl p-3" style={{ background: '#D5E0D0' }} data-testid="broadcast-preview">
      <div className="max-w-[92%]">
        {picture && <img src={picture} alt="Картинка рассылки" className="block w-full rounded-t-2xl" data-testid="broadcast-preview-picture" />}
        <div className="rounded-2xl rounded-bl-md bg-white px-3 py-2 font-sans text-[15px] text-jewelInk whitespace-pre-wrap break-words shadow-sm">
          {message.trim() || <span className="text-jewelInk-hint">Здесь будет текст сообщения</span>}
        </div>
        {buttonText && (
          <div className="rounded-lg px-2 py-2 mt-1 text-center font-sans text-[14px] font-bold text-white truncate" style={{ background: 'rgba(60,80,60,0.55)' }}>{buttonText}</div>
        )}
      </div>
    </div>
  )
}

interface Draft { step: number; message: string; picture?: string | null; hasButton: boolean; buttonText: string; destination: string; customQuery: string; giftDays: number; audience: CampaignAudience; sampleFirst: boolean; sampleSize: number; ownName: string }

export default function AdminBroadcastScreen({ campaignKey, useDraft: withDraft, pasted: fromList, navigate }: Props) {
  const [saved] = useState(() => (withDraft && !campaignKey ? drafts.read<Draft>('broadcast') : null))
  const [phase, setPhase] = useState<AdminPhase>(campaignKey ? 'loading' : 'ready')
  const [step, setStep] = useState(campaignKey ? 5 : saved?.step ?? 1)

  const [message, setMessage] = useState(saved?.message ?? '')
  // Картинка над сообщением — путь к файлу мини-аппа (/gift/broadcast.jpg); задаётся строкой «картинка:» в готовом тексте.
  const [picture, setPicture] = useState<string | null>(saved?.picture ?? null)
  const [hasButton, setHasButton] = useState(saved?.hasButton ?? true)
  const [buttonText, setButtonText] = useState(saved?.buttonText ?? 'Открыть TraleBot')
  const [destination, setDestination] = useState(saved?.destination ?? 'home')
  const [customQuery, setCustomQuery] = useState(saved?.customQuery ?? '')
  const [giftDays, setGiftDays] = useState(saved?.giftDays ?? 0)
  const [counts, setCounts] = useState<Partial<Record<CampaignAudience, number>>>({})
  const [audience, setAudience] = useState<CampaignAudience>(saved?.audience ?? 'accessEnded')
  const [sampleFirst, setSampleFirst] = useState(saved?.sampleFirst ?? true)
  const [sampleSize, setSampleSize] = useState(saved?.sampleSize ?? 100)
  const [ownName, setOwnName] = useState(saved?.ownName ?? '')

  /** Имя кампании на сервере; появляется, когда выбраны получатели. */
  const [key, setKey] = useState<string | null>(campaignKey ?? null)
  const [status, setStatus] = useState<CampaignStatusDto | null>(null)
  /** Ещё одна группа для той же кампании. */
  const [another, setAnother] = useState<CampaignAudience | null>(null)
  /** Когда отправить саму: день и время по часам выбранного пояса. */
  const [sendDate, setSendDate] = useState(tomorrow)
  const [sendTime, setSendTime] = useState('12:00')
  const [sendZone, setSendZone] = useState(ZONES[0].id)
  /** Отправить не сейчас, а в назначенный день и час. */
  const [sendLater, setSendLater] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  /** Поле «Вставить готовую рассылку» открыто. */
  const [pasting, setPasting] = useState(false)
  const [pasted, setPasted] = useState('')
  const [pasteProblem, setPasteProblem] = useState<string | null>(null)

  const frozen = key !== null
  // Пошаговый сценарий занимает весь экран — панель вкладок на это время спрятана.
  useFocusMode(true)
  // Незаконченная рассылка сохраняется на устройстве, пока получатели не выбраны: случайное закрытие её не сотрёт.
  const unsaved = !frozen && message.trim().length > 0
  useDraft('broadcast', unsaved ? { step, message, picture, hasButton, buttonText, destination, customQuery, giftDays, audience, sampleFirst, sampleSize, ownName } satisfies Draft : null)
  const go = (next: number) => { setStep(next); setNote(null); window.scrollTo(0, 0) }

  useEffect(() => { adminCampaigns.audiences().then(setCounts).catch(() => {}) }, [])
  const open = (name: string) => adminCampaigns.status(name).then(s => {
    setStatus(s)
    setMessage(s.message)
    setPicture(s.picture ?? null)
    setHasButton(Boolean(s.buttonText))
    setButtonText(s.buttonText ?? '')
    const known = DESTINATIONS.find(d => d.id !== 'custom' && d.query === (s.buttonQuery ?? ''))
    setDestination(known?.id ?? 'custom')
    setCustomQuery(known ? '' : s.buttonQuery ?? '')
    setGiftDays(s.giftDays)
    setAudience(s.audience)
    setPhase('ready')
  })
  useEffect(() => { if (campaignKey) open(campaignKey).catch(e => setPhase(phaseOf(e))) }, [campaignKey]) // eslint-disable-line react-hooks/exhaustive-deps

  // «Назад» внутри рассылки: на шаг раньше, пока получатели не выбраны.
  useEffect(() => {
    setInnerBack(() => { if (!frozen && step > 1) go(step - 1); else close(); return true })
    return () => setInnerBack(null)
  }, [step, frozen]) // eslint-disable-line react-hooks/exhaustive-deps

  const text = message.trim()
  const button = hasButton ? buttonText.trim() : ''
  const query = destination === 'custom' ? customQuery.trim().replace(/^\?/, '') : DESTINATIONS.find(d => d.id === destination)!.query
  const name = ownName.trim()
  // Почему пока нельзя дальше — одной фразой; null — всё в порядке. Сервер проверяет то же.
  const problem =
    step === 1 ? (!text ? 'Напиши текст сообщения.' : text.length > 4000 ? 'Сообщение длиннее 4000 символов.' : null)
      : step === 2 ? (hasButton && !button ? 'Напиши текст кнопки или выбери «Без кнопки».' : button.length > 64 ? 'Текст кнопки длиннее 64 символов.'
        : hasButton && destination === 'custom' && !/^[A-Za-z0-9_.~%=&-]{0,256}$/.test(query) ? 'Адрес — только параметры вида screen=verbs, без пробелов.' : null)
        : step === 4 ? (name && !/^[a-z0-9][a-z0-9_-]{2,47}$/.test(name) ? 'Имя кампании: 3–48 символов, латиница в нижнем регистре, цифры, «-» и «_».' : null)
          : null

  const waiting = (status?.pending ?? 0) > 0
  const draft = (to: CampaignAudience, sample: number | null, dryRun: boolean, extra: object = {}) => ({
    key: key ?? name, newBroadcast: !key && !name, audience: to, message: text, picture,
    buttonText: button || null, buttonQuery: button ? query || null : null, giftDays: button ? giftDays : 0,
    sampleSize: sample, dryRun, ...extra
  })

  /** Заполняет все шаги из готового текста и открывает отправку; не разобралось — поле с текстом и ошибкой. */
  const applyPaste = (raw: string) => {
    const r = parsePastedBroadcast(raw)
    if (typeof r === 'string') { setPasting(true); setPasted(raw); setPasteProblem(raw.trim() ? r : null); return }
    setMessage(r.message)
    setPicture(r.picture)
    setHasButton(r.button !== null)
    if (r.button) setButtonText(r.button)
    const known = DESTINATIONS.find(d => d.id !== 'custom' && d.query === r.query)
    setDestination(known?.id ?? 'custom')
    setCustomQuery(known ? '' : r.query)
    setGiftDays(r.giftDays)
    setAudience(r.audience)
    setSampleFirst(r.sample !== null)
    if (r.sample !== null) setSampleSize(r.sample)
    setOwnName(r.name)
    if (r.when) { setSendDate(r.when.date); setSendTime(r.when.time); setSendZone(r.when.zone) }
    setSendLater(r.when !== null)
    setPasting(false)
    setPasted('')
    setPasteProblem(null)
    go(STEPS.length)
  }

  useEffect(() => { if (fromList !== undefined && !campaignKey) applyPaste(fromList) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const pasteFromClipboard = async () => applyPaste(await readClipboard())

  async function run(work: () => Promise<string | null>) {
    setBusy(true)
    setNote(null)
    try { setNote(await work()) } catch (e) { setNote(errorText(e)) } finally { setBusy(false) }
  }

  // Себе — каждый раз новой пробной кампанией: людям она не уходит и в списке рассылок не появляется.
  const sendToMe = () => run(async () => {
    const trial = await adminCampaigns.prepare({ ...draft('owner', null, false), key: '', newBroadcast: true, newBroadcastSuffix: 'test' })
    if (trial.picked === 0) return 'Себе отправить не вышло: у тебя выключены уведомления бота.'
    const sent = await adminCampaigns.send(trial.key, 1)
    return sent.sent === 1 ? 'Отправил тебе в чат с ботом — посмотри, как выглядит, и нажми кнопку.' : 'Telegram не принял сообщение. Попробуй ещё раз.'
  })

  // Одной кнопкой: записать получателей и сразу отдать рассылку серверу — он шлёт порциями, мини-апп можно закрыть.
  const sendNow = (to: CampaignAudience, sample: number | null, who: string, extra: object = {}) => run(async () => {
    const plan = await adminCampaigns.prepare(draft(to, sample, true, extra))
    if (plan.picked === 0) return `Отправлять некому: в группе «${audienceName(to)}» нет никого, кто ещё не получил эту рассылку.`
    const already = plan.alreadyInCampaign > 0 ? ` Ещё ${plan.alreadyInCampaign} из этой группы уже в рассылке — второй раз они её не получат.` : ''
    const gift = giftDays > 0 && button ? `\n\nС подарком: ${giftDays} дн. доступа тому, кто откроет кнопку.` : ''
    if (!confirm(`ОТПРАВИТЬ ${who}: ${plan.picked} чел. (${audienceName(to)})?${already}\n\n${picture ? `[картинка ${picture}]\n` : ''}${text}${gift}\n\nЭто настоящая отправка через бота.`)) return null
    const done = await adminCampaigns.prepare(draft(to, sample, false, extra))
    setKey(done.key)
    drafts.clear('broadcast')
    setAnother(null)
    // Получатели уже записаны: не запустилась отправка — на экране останется кнопка «Отправить — ждут N».
    try { setStatus(await adminCampaigns.sendAll(done.key)) } catch (e) { setStatus(await adminCampaigns.status(done.key)); throw e }
    return null
  })

  // Тем, кто уже выбран, но сообщения не получил (отправку остановили или она не запустилась).
  const sendAll = () => run(async () => {
    if (!key) return null
    const current = await adminCampaigns.status(key)
    setStatus(current)
    if (current.pending === 0) return 'Отправлять некого: все выбранные уже получили сообщение.'
    const gift = current.giftDays > 0 ? `\n\nС подарком: ${current.giftDays} дн. доступа тому, кто откроет кнопку.` : ''
    if (!confirm(`ОТПРАВИТЬ ${current.pending} сообщений?\n\n${current.message}${gift}\n\nЭто настоящая отправка через бота.`)) return null
    setStatus(await adminCampaigns.sendAll(key))
    return null
  })

  const stopSending = () => run(async () => {
    if (!key) return null
    const s = await adminCampaigns.stop(key)
    setStatus(s)
    return `Остановил. Дошло ${s.sent}, ждут ${s.pending} — можно продолжить позже.`
  })

  // По расписанию: получателей сейчас никто не выбирает — сервер выберет всю группу, когда придёт время, и разошлёт сам.
  const schedule = () => run(async () => {
    const at = wallToUtc(sendDate, sendTime, sendZone)
    if (!at) return 'Выбери день и время отправки.'
    if (at.getTime() <= Date.now()) return 'Это время уже прошло. Назначь время в будущем.'
    const time = { sendAtUtc: at.toISOString(), sendAtTimeZone: sendZone }
    const plan = await adminCampaigns.prepare(draft(audience, null, true, time))
    const text = scheduledText(time.sendAtUtc, sendZone)
    const gift = giftDays > 0 && button ? `\n\nС подарком: ${giftDays} дн. доступа тому, кто откроет кнопку.` : ''
    if (!confirm(`ЗАПЛАНИРОВАТЬ на ${text}?\n\n${message.trim()}${gift}\n\nУйдёт само всем, кто в этот момент будет в группе «${audienceName(audience)}» — сейчас это ${plan.picked} чел.`)) return null
    const done = await adminCampaigns.prepare(draft(audience, null, false, time))
    setKey(done.key)
    drafts.clear('broadcast')
    setStatus(await adminCampaigns.status(done.key))
    return null
  })

  const cancelSchedule = () => run(async () => {
    if (!key) return null
    if (!confirm('Отменить отправку по расписанию? Сообщения не уйдут.')) return null
    setStatus(await adminCampaigns.stop(key))
    return 'Расписание отменил. Сообщения не ушли.'
  })

  // Пока сервер рассылает или рассылка ждёт своего часа — обновлять счётчики; закончил — сказать итог.
  const sending = status?.sendingAll === true
  const scheduledAt = status?.scheduledAtUtc ?? null
  useEffect(() => {
    if (!key || !(sending || scheduledAt)) return
    const timer = setInterval(() => {
      adminCampaigns.status(key).then(s => {
        setStatus(s)
        if (!s.sendingAll && !s.scheduledAtUtc && s.pending === 0)
          setNote(`Готово. Дошло ${s.sent}, заблокировали бота ${s.blocked}, отказ ${s.rejected}, без ответа ${s.unknown}.`)
      }).catch(() => {})
    }, sending ? 3000 : 15000)
    return () => clearInterval(timer)
  }, [key, sending, scheduledAt])

  const close = () => {
    if (unsaved && !confirm('Закрыть рассылку? Черновик останется на этом устройстве — к нему можно вернуться из списка рассылок.')) return
    navigate(adminBack())
  }
  const total = counts[audience]
  // Никому ещё не уходила и не запланирована: одна главная кнопка — отправить сейчас или назначить время.
  const fresh = !scheduledAt && (!frozen || status?.total === 0)
  const asTrial = !frozen && sampleFirst && !sendLater
  const sendAt = wallToUtc(sendDate, sendTime, sendZone)
  // Главная кнопка шага закреплена внизу экрана.
  const footer = !frozen && (step > 1 || step < STEPS.length) ? (
    <div className="flex gap-3">
      {step > 1 && <button type="button" className={secondary} onClick={() => go(step - 1)} data-testid="broadcast-back">Назад</button>}
      {step < STEPS.length && <button type="button" className={primary} disabled={problem !== null} onClick={() => go(step + 1)} data-testid="broadcast-next">Дальше</button>}
    </div>
  ) : undefined

  return (
    <AdminPage title={frozen ? 'Рассылка' : 'Новая рассылка'} section={frozen ? 'рассылки' : `шаг ${step} из ${STEPS.length}`} close
      onBack={close} phase={phase} footer={footer} onRetry={() => { if (campaignKey) { setPhase('loading'); open(campaignKey).catch(e => setPhase(phaseOf(e))) } }} testId="admin-broadcast">
      <div className="flex flex-col gap-3">
        <div className="font-sans text-[20px] font-extrabold text-jewelInk leading-tight" data-testid="broadcast-step-title">{STEPS[step - 1]}</div>

        {step === 1 && (
          <>
            <div className={small}>Что напишет бот. Можно несколько абзацев.</div>
            <textarea className={field} rows={8} autoFocus value={message} maxLength={4000} aria-label="Текст сообщения" placeholder="Текст сообщения" onChange={e => setMessage(e.target.value)} />
            <div className={`${small} text-right tabular-nums`}>{text.length} / 4000</div>

            {!pasting ? (
              <button type="button" className={action} onClick={pasteFromClipboard} data-testid="broadcast-paste-open">Вставить готовую из буфера</button>
            ) : (
              <div className="jewel-tile px-4 py-3" data-testid="broadcast-paste">
                <div className="relative z-[1] flex flex-col gap-2">
                  <div className="font-sans text-[15px] font-extrabold text-jewelInk">Готовая рассылка</div>
                  <div className={small}>Буфер прочитать не вышло или в нём не рассылка. Вставь сюда блок «имя / кому / кнопка… --- текст» долгим нажатием — все шаги заполнятся, и откроется отправка.</div>
                  <textarea className={field} rows={8} value={pasted} aria-label="Готовая рассылка" placeholder={'кому: inactiveLong\nкнопка: Открыть\n---\nТекст сообщения'}
                    onChange={e => { setPasted(e.target.value); setPasteProblem(null) }} />
                  {pasteProblem && <div className="font-sans text-[13px] text-ruby" data-testid="broadcast-paste-problem">{pasteProblem}</div>}
                  <div className="flex gap-2">
                    <button type="button" className={secondary} onClick={() => { setPasting(false); setPasteProblem(null) }}>Отмена</button>
                    <button type="button" className={primary} disabled={!pasted.trim()} onClick={() => applyPaste(pasted)} data-testid="broadcast-paste-apply">Заполнить</button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <Preview message={text} buttonText={button || null} picture={picture} />
            <div className="flex gap-2" role="radiogroup" aria-label="Кнопка">
              {[true, false].map(on => (
                <button key={String(on)} type="button" role="radio" aria-checked={hasButton === on} onClick={() => setHasButton(on)}
                  className="flex-1 px-2 rounded-xl border-2 min-h-[48px] font-sans text-[14px] font-bold text-jewelInk" style={pick(hasButton === on)}>
                  {on ? 'С кнопкой' : 'Без кнопки'}
                </button>
              ))}
            </div>
            {hasButton && (
              <>
                <div className="mn-eyebrow mt-1">Текст кнопки</div>
                <input className={`${field} min-h-[48px]`} value={buttonText} maxLength={64} aria-label="Текст кнопки" onChange={e => setButtonText(e.target.value)} />
                <div className="mn-eyebrow mt-1">Куда ведёт</div>
                <div className="flex flex-col gap-2" role="radiogroup" aria-label="Куда ведёт кнопка" data-testid="broadcast-destinations">
                  {DESTINATIONS.map(d => (
                    <button key={d.id} type="button" role="radio" aria-checked={destination === d.id} onClick={() => setDestination(d.id)} className={option} style={pick(destination === d.id)}>
                      {d.name}
                    </button>
                  ))}
                </div>
                {destination === 'custom' && (
                  <>
                    <input className={`${field} min-h-[48px]`} value={customQuery} aria-label="Свой адрес" placeholder="moduleId=cases&lessonId=1" onChange={e => setCustomQuery(e.target.value)} />
                    <div className={small}>Параметры, с которыми откроется мини-апп, — как в ссылках на уроки.</div>
                  </>
                )}
              </>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <div className={small}>
              Дни полного доступа тому, кто откроет мини-апп кнопкой из сообщения. Дни начинаются с открытия, а не с отправки; один раз на человека;
              получить можно 14 дней с создания рассылки. У кого доступа и так больше — ничего не меняется.
            </div>
            {!button && <div className="font-sans text-[13px] font-bold text-ruby" data-testid="broadcast-gift-needs-button">Подарок получают по кнопке — у этого сообщения кнопки нет. Вернись на шаг назад и добавь её.</div>}
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="Подарок">
              {GIFTS.map(days => (
                <button key={days} type="button" role="radio" aria-checked={giftDays === days} disabled={!button && days > 0} onClick={() => setGiftDays(days)}
                  className={`${option} disabled:opacity-40`} style={pick(giftDays === days)}>
                  {days === 0 ? 'Без подарка' : `${days} дн. полного доступа`}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2">
              <span className={small}>своё число дней (до 30)</span>
              <input type="number" min={0} max={30} value={giftDays} disabled={!button} aria-label="Дней доступа в подарок"
                onChange={e => setGiftDays(Math.min(30, Math.max(0, parseInt(e.target.value) || 0)))}
                className="w-24 px-2 min-h-[44px] rounded-xl border-[1.5px] border-jewelInk/40 bg-white font-sans text-[15px] tabular-nums disabled:opacity-40" />
            </label>
          </>
        )}

        {step === 4 && (
          <>
            <div className={small}>Без тех, кто заблокировал бота или выключил уведомления.</div>
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="Кому отправить">
              {PEOPLE.map(a => (
                <button key={a.id} type="button" role="radio" aria-checked={a.id === audience} onClick={() => setAudience(a.id)} data-testid={`broadcast-audience-${a.id}`}
                  className={`${option} flex items-center justify-between gap-3`} style={pick(a.id === audience)}>
                  <span className="first-letter:uppercase min-w-0">{a.name}</span>
                  <span className="tabular-nums font-extrabold shrink-0">{counts[a.id] ?? '…'}</span>
                </button>
              ))}
            </div>
            <div className={small}>Потом в эту же рассылку можно добавить ещё группу — кто уже получил сообщение, второй раз его не получит.</div>

            <div className="mn-eyebrow mt-2">С кого начать</div>
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="С кого начать">
              {[true, false].map(first => (
                <button key={String(first)} type="button" role="radio" aria-checked={first === sampleFirst} onClick={() => setSampleFirst(first)} className={option} style={pick(first === sampleFirst)}>
                  {first ? 'Сначала пробной группе' : 'Сразу всем'}
                  <div className={`${small} font-normal`}>{first ? 'Случайные люди из группы; остальным — потом' : 'Всей группе'}</div>
                </button>
              ))}
            </div>
            {sampleFirst && (
              <label className="flex items-center gap-2">
                <span className={small}>в пробной группе, человек</span>
                <input type="number" min={1} max={1000} value={sampleSize} aria-label="Размер пробной группы" onChange={e => setSampleSize(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-24 px-2 min-h-[44px] rounded-xl border-[1.5px] border-jewelInk/40 bg-white font-sans text-[15px] tabular-nums" />
              </label>
            )}

            <div className="mn-eyebrow mt-2">Имя кампании</div>
            <input className={`${field} min-h-[48px]`} value={ownName} aria-label="Имя кампании" placeholder="само: broadcast-год-месяц" onChange={e => setOwnName(e.target.value)} />
            <div className={small}>Можно не трогать — имя появится само. Своё пригодится, чтобы потом найти рассылку в отчётах. Если такое имя уже есть, получатели добавятся в ту рассылку.</div>
          </>
        )}

        {step === 5 && (
          <>
            <Preview message={text} buttonText={button || null} picture={picture} />
            <div className={small} data-testid="broadcast-summary">
              {button ? `Кнопка ведёт: ${destination === 'custom' ? `/?${query}` : DESTINATIONS.find(d => d.id === destination)!.name}. ` : 'Без кнопки. '}
              {picture ? `С картинкой ${picture}. ` : ''}
              {giftDays > 0 && button ? `Подарок: ${giftDays} дн. доступа. ` : ''}
              Кому: {audienceName(audience)}{total != null ? ` — ${total} чел.` : ''}{asTrial ? `, сначала пробной группе из ${Math.min(sampleSize, total ?? sampleSize)}` : ''}
            </div>

            <button type="button" className={action} disabled={busy} onClick={sendToMe} data-testid="broadcast-send-me">Сначала отправить себе</button>

            {fresh && (
              <>
                <div className="mn-eyebrow mt-2">Когда отправить людям</div>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Когда отправить">
                  {[false, true].map(later => (
                    <button key={String(later)} type="button" role="radio" aria-checked={later === sendLater} onClick={() => setSendLater(later)}
                      className={`${option} min-w-0`} style={pick(later === sendLater)} data-testid={later ? 'broadcast-when-later' : 'broadcast-when-now'}>
                      {later ? 'Позже' : 'Сейчас'}
                    </button>
                  ))}
                </div>
                {sendLater && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="date" className={`${field} min-h-[48px] min-w-0`} value={sendDate} aria-label="День отправки" onChange={e => setSendDate(e.target.value)} data-testid="broadcast-schedule-date" />
                      <input type="time" className={`${field} min-h-[48px] min-w-0`} value={sendTime} aria-label="Время отправки" onChange={e => setSendTime(e.target.value)} data-testid="broadcast-schedule-time" />
                    </div>
                    <select className={`${field} min-h-[48px]`} value={sendZone} aria-label="Часовой пояс" onChange={e => setSendZone(e.target.value)} data-testid="broadcast-schedule-zone">
                      {(ZONES.some(z => z.id === sendZone) ? ZONES : [...ZONES, { id: sendZone, name: zoneName(sendZone) }]).map(z => (
                        <option key={z.id} value={z.id}>по времени: {z.name}</option>
                      ))}
                    </select>
                  </>
                )}
                {sendLater ? (
                  <button type="button" className={action} style={{ background: '#F5B820' }} disabled={busy || !sendAt} onClick={schedule} data-testid="broadcast-schedule">
                    {sendAt ? `Запланировать на ${scheduledText(sendAt.toISOString(), sendZone)}` : 'Запланировать'}
                  </button>
                ) : (
                  <button type="button" className={action} style={{ background: '#F5B820' }} disabled={busy} data-testid="broadcast-send-now"
                    onClick={() => sendNow(audience, asTrial ? sampleSize : null, asTrial ? 'пробной группе' : 'всем')}>
                    {asTrial ? `Отправить пробной группе — ${Math.min(sampleSize, total ?? sampleSize)} чел.` : `Отправить всем${total != null ? ` — ${total} чел.` : ''}`}
                  </button>
                )}
                <div className={small} data-testid="broadcast-send-hint">
                  {sendLater
                    ? `В назначенный час сообщение получит вся группа «${audienceName(audience)}» — кто будет в ней в этот момент. Бот напишет, когда разошлёт.`
                    : 'Покажу, сколько человек получит сообщение, и спрошу подтверждение. Дальше рассылка идёт сама: мини-апп можно закрыть, бот напишет, когда закончит.'}
                </div>
              </>
            )}

            {scheduledAt && (
              <>
                <div className="mn-eyebrow mt-2">Уйдёт сама</div>
                <div className="font-sans text-[15px] text-jewelInk tabular-nums" data-testid="broadcast-scheduled">
                  Запланирована на {scheduledText(scheduledAt, status!.scheduledTimeZone)}. Уйдёт сама всем, кто в этот момент будет в группе «{audienceName(audience)}».
                  Мини-апп можно закрыть — бот напишет, когда разошлёт.
                </div>
                <button type="button" className={action} disabled={busy} onClick={cancelSchedule} data-testid="broadcast-schedule-cancel">Отменить расписание</button>
              </>
            )}

            {!fresh && !scheduledAt && (sending ? (
              <>
                <div className="font-sans text-[15px] text-jewelInk tabular-nums mt-2" data-testid="broadcast-sending">
                  Рассылается: дошло {status!.sent}, ждут {status!.pending}. Мини-апп можно закрыть — бот напишет, когда закончит.
                </div>
                <button type="button" className={action} disabled={busy} onClick={stopSending} data-testid="broadcast-stop">Остановить</button>
              </>
            ) : waiting ? (
              <>
                <button type="button" className={`${action} mt-2`} style={{ background: '#F5B820' }} disabled={busy} onClick={sendAll} data-testid="broadcast-send-all">
                  Отправить — ждут {status!.pending} чел.
                </button>
                <div className={small} data-testid="broadcast-send-hint">Получатели записаны, но сообщения им ещё не ушли.</div>
              </>
            ) : (
              <button type="button" className={`${action} mt-2`} disabled={busy} onClick={() => sendNow(audience, null, 'остальным')} data-testid="broadcast-send-rest">
                Отправить остальным из группы «{audienceName(audience)}»
              </button>
            ))}

            {note && <div className="font-sans text-[14px] text-jewelInk" data-testid="broadcast-note">{note}</div>}
            {status && status.total > 0 && (
              <div className={`${small} tabular-nums`} data-testid="broadcast-status">
                Получателей {status.total} · ждут {status.pending} · дошло {status.sent} · заблокировали {status.blocked} · отказ {status.rejected} · без
                ответа Telegram {status.unknown}{status.buttonText ? ` · открыли по кнопке ${status.opened}` : ''}
                {status.giftDays > 0 ? ` · подарков выдано ${status.gifted}` : ''}
              </div>
            )}

            {!fresh && !scheduledAt && !sending && !waiting && (
              <div className="jewel-tile px-4 py-3 mt-2" data-testid="broadcast-another">
                <div className="relative z-[1] flex flex-col gap-2">
                  <div className="font-sans text-[15px] font-extrabold text-jewelInk">Дослать ещё одной группе</div>
                  <div className={small}>
                    Это будет та же рассылка: кто уже получил сообщение, второй раз его не получит{status && status.giftDays > 0 ? ', и подарок достаётся человеку один раз' : ''} —
                    даже если он попадает в обе группы.
                  </div>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Ещё одна группа">
                    {PEOPLE.filter(a => a.id !== audience).map(a => (
                      <button key={a.id} type="button" role="radio" aria-checked={another === a.id} onClick={() => setAnother(a.id)}
                        className="px-3 min-h-[44px] rounded-xl border-2 font-sans text-[13px] font-bold text-jewelInk tabular-nums" style={pick(another === a.id)}>
                        {a.name}{counts[a.id] != null ? ` · ${counts[a.id]}` : ''}
                      </button>
                    ))}
                  </div>
                  {another && (
                    <button type="button" className={action} disabled={busy} data-testid="broadcast-send-another"
                      onClick={() => sendNow(another, null, 'ещё одной группе', { anotherAudience: true })}>
                      Отправить группе «{audienceName(another)}»
                    </button>
                  )}
                </div>
              </div>
            )}
            {frozen && <div className={small}>{status?.total === 0 ? 'Рассылка записана' : 'Получатели выбраны'} — текст, кнопку и подарок уже не поменять. Имя рассылки: {key}.</div>}
          </>
        )}

        {problem && <div className="font-sans text-[13px] text-ruby" data-testid="broadcast-problem">{problem}</div>}
      </div>
    </AdminPage>
  )
}
