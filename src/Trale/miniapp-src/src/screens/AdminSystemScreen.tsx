import React, { useEffect, useState } from 'react'
import AdminPage, { phaseOf, type AdminPhase } from '../components/admin/AdminPage'
import { api, adminSections, type AdminJobsDto } from '../api'
import { adminBack } from '../admin/adminNav'
import type { Screen } from '../types'
import { courseMapToggle, setCourseMapToggle } from '../coursemap/flag'

// «Система» — служебное: фоновые задачи, тестовые пуши самому себе и старая разовая рассылка по сегменту. Ничего здесь не уходит людям без отдельного подтверждения.

interface Props {
  navigate: (s: Screen) => void
}

const pushButton = 'px-3 min-h-[44px] rounded-xl font-sans text-[13px] font-bold border-[1.5px] bg-white text-jewelInk border-jewelInk/30 disabled:opacity-50'

export default function AdminSystemScreen({ navigate }: Props) {
  const [phase, setPhase] = useState<AdminPhase>('loading')
  const [jobs, setJobs] = useState<AdminJobsDto | null>(null)
  const [pushBusy, setPushBusy] = useState(false)
  const [pushMsg, setPushMsg] = useState<string | null>(null)
  const [courseMap, setCourseMap] = useState(() => courseMapToggle())

  const load = () => {
    setPhase('loading')
    adminSections.jobs()
      .then(j => { setJobs(j); setPhase('ready') })
      .catch(e => setPhase(phaseOf(e)))
  }
  useEffect(load, [])

  async function push(send: () => Promise<{ ok: boolean }>, done: string) {
    setPushBusy(true)
    setPushMsg(null)
    try {
      const r = await send()
      setPushMsg(r.ok === false ? 'Уведомления выключены в профиле — пуш не отправлен (так же его пропустит и авторассылка).' : done)
    } catch (e) {
      setPushMsg('Ошибка: ' + (e instanceof Error ? e.message : String(e)))
    } finally {
      setPushBusy(false)
    }
  }

  return (
    <AdminPage title="Система" section="админка · ещё" onBack={() => navigate(adminBack())} phase={phase} onRetry={load} testId="admin-system">
      {jobs && (
        <>
          <div className="mn-eyebrow mb-2">Новое — только тебе</div>
          <div className="jewel-tile px-4 py-3 mb-5" data-testid="system-course-map">
            <div className="relative z-[1] flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-sans text-[15px] font-extrabold text-jewelInk leading-tight">Карта на вкладке «Курс»</div>
                <div className="font-sans text-[12px] text-jewelInk-mid mt-0.5">
                  Путешествие по Грузии вместо списка модулей. Видно только тебе и только в этом браузере; у всех остальных вкладка прежняя.
                </div>
              </div>
              <button type="button" role="switch" aria-checked={courseMap} aria-label="Карта на вкладке «Курс»" data-testid="system-course-map-toggle"
                onClick={() => { setCourseMapToggle(!courseMap); setCourseMap(!courseMap) }}
                className={`relative shrink-0 w-[52px] h-[44px] flex items-center`}>
                <span className={`block w-[52px] h-[30px] rounded-full border-[1.5px] border-jewelInk transition-colors ${courseMap ? 'bg-navy' : 'bg-cream-deep'}`} />
                <span className="absolute top-[10px] w-[24px] h-[24px] rounded-full bg-white border-[1.5px] border-jewelInk transition-all" style={{ left: courseMap ? 25 : 3 }} />
              </button>
            </div>
          </div>

          <div className="mn-eyebrow mb-2">Фоновые задачи</div>
          <div className="jewel-tile px-4 py-3 mb-5" data-testid="system-jobs">
            <div className="relative z-[1] font-sans text-[13px] text-jewelInk tabular-nums leading-relaxed">
              <>
                  Очередь: ждут {jobs.queue.enqueued} · по расписанию {jobs.queue.scheduled} · выполняются {jobs.queue.processing} · упали {jobs.queue.failed}
                  <br />Выполнено всего {fmt(jobs.queue.succeeded)} · серверов очереди {jobs.queue.servers}
                  <br />Переводы за сутки: ждут {jobs.translationsLast24h.pending} · готово {jobs.translationsLast24h.done} · не вышло {jobs.translationsLast24h.failed}
              </>
            </div>
          </div>

          <div className="mn-eyebrow mb-2">Тестовые пуши — только себе</div>
          <div className="jewel-tile px-4 py-4 mb-5" data-testid="system-pushes">
            <div className="relative z-[1]">
              <div className="font-sans text-[12px] text-jewelInk-mid mb-3">
                Настоящие сообщения бота тебе самому — проверить текст и кнопку. «Вернись»-пуши — те же, что уходят людям утром;
                остальные идут мимо утреннего окна и пауз. «Все праздники» присылает весь календарь подряд.
              </div>
              <div className="grid grid-cols-2 gap-2">
                {([['feed', 'Покормить Бомбору'], ['earn', 'Заработать опыт'], ['miss', 'Скучаю'], ['module', 'Продолжить модуль']] as const).map(([variant, label]) => (
                  <button key={variant} type="button" className={pushButton} disabled={pushBusy}
                    onClick={() => push(() => api.adminTestReturnPush({ variant }), `Отправил «${label}» — проверь чат с ботом.`)}>
                    {label}
                  </button>
                ))}
                <button type="button" className={pushButton} disabled={pushBusy} onClick={() => push(() => api.adminTestHolidayPush(), 'Отправил все праздники — проверь чат с ботом.')}>Все праздники</button>
                <button type="button" className={pushButton} disabled={pushBusy} onClick={() => push(() => api.adminTestCoinsPush(), 'Отправил «голодную Бомбору» — проверь чат с ботом.')}>Голодная Бомбора</button>
                {([7, 30, 100] as const).map(m => (
                  <button key={m} type="button" className={pushButton} disabled={pushBusy} onClick={() => push(() => api.adminTestStreakPush(m), `Отправил пуш про ${m} дней подряд — проверь чат с ботом.`)}>
                    {m} дней подряд
                  </button>
                ))}
              </div>
              {pushMsg && <div className="font-sans text-[13px] text-jewelInk mt-3" data-testid="system-push-note">{pushMsg}</div>}
            </div>
          </div>

          <BroadcastPanel />
        </>
      )}
    </AdminPage>
  )
}

function fmt(n: number): string {
  return n.toLocaleString('ru-RU')
}

function BroadcastPanel() {
  const [minVocab, setMinVocab] = useState(10)
  const [useActivity, setUseActivity] = useState(false)
  const [days, setDays] = useState(365)
  const [useRegisteredRange, setUseRegisteredRange] = useState(false)
  const [registeredAfterDate, setRegisteredAfterDate] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() - 1)
    return d.toISOString().slice(0, 10) // YYYY-MM-DD
  })
  const [registeredBeforeDate, setRegisteredBeforeDate] = useState('') // empty = no upper bound
  const [proStatus, setProStatus] = useState<'any' | 'active' | 'free'>('any')
  // Default: no Pro grant — broadcast is just a message. Owner picks a plan explicitly.
  const [grantPlan, setGrantPlan] = useState<string>('')
  const [includeMiniAppButton, setIncludeMiniAppButton] = useState(true)
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState<{ totalRecipients: number; sampleTelegramIds: number[] } | null>(null)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  // Build UTC midnight ISO strings for the registration range. Empty = no bound.
  const registeredAfterUtcIso = useRegisteredRange && registeredAfterDate
    ? new Date(registeredAfterDate + 'T00:00:00Z').toISOString()
    : null
  const registeredBeforeUtcIso = useRegisteredRange && registeredBeforeDate
    ? new Date(registeredBeforeDate + 'T00:00:00Z').toISOString()
    : null
  const proStatusParam: 'active' | 'free' | null = proStatus === 'any' ? null : proStatus

  function segmentSummary() {
    const parts: string[] = []
    if (minVocab > 0) parts.push(`словарь ≥ ${minVocab}`)
    if (useActivity) parts.push(`активные за ${days}д`)
    if (useRegisteredRange) {
      const a = registeredAfterDate || '…'
      const b = registeredBeforeDate || 'сейчас'
      parts.push(`зарегались ${a} → ${b}`)
    }
    if (proStatus === 'active') parts.push('только с активной подпиской')
    if (proStatus === 'free') parts.push('только без активной подписки')
    if (parts.length === 0) parts.push('все юзеры')
    return parts.join(' + ')
  }

  function buildBody(dryRun: boolean) {
    return {
      activeWithinDays: useActivity ? days : null,
      minVocabularyCount: minVocab,
      registeredAfterUtc: registeredAfterUtcIso,
      registeredBeforeUtc: registeredBeforeUtcIso,
      proStatus: proStatusParam,
      message,
      grantPlan: grantPlan || null,
      dryRun,
      includeMiniAppButton
    }
  }

  async function doPreview() {
    setBusy(true)
    setResult(null)
    try {
      const p = await api.adminBroadcastPreview({
        activeWithinDays: useActivity ? days : null,
        minVocab,
        registeredAfterUtc: registeredAfterUtcIso,
        registeredBeforeUtc: registeredBeforeUtcIso,
        proStatus: proStatusParam
      })
      setPreview(p)
    } catch {
      setResult('preview failed')
    } finally {
      setBusy(false)
    }
  }

  async function doDryRun() {
    if (!message.trim()) {
      setResult('пустое сообщение')
      return
    }
    setBusy(true)
    setResult(null)
    try {
      const r = await api.adminBroadcast(buildBody(true))
      setResult(`dry-run: получателей ${r.totalRecipients} (никому не отправлено)`)
    } catch (e: any) {
      setResult(`ошибка: ${e?.message ?? 'unknown'}`)
    } finally {
      setBusy(false)
    }
  }

  async function doSend() {
    if (!message.trim()) {
      setResult('пустое сообщение')
      return
    }
    if (!confirm(
      `ОТПРАВИТЬ?\nСегмент: ${segmentSummary()}\n` +
      (grantPlan ? `+ выдать Pro план: ${grantPlan}\n` : '') +
      (includeMiniAppButton ? '+ кнопка «Открыть TraleBot» в сообщении\n' : '') +
      `Сообщение длиной ${message.length} символов.\n\n` +
      'Это РЕАЛЬНАЯ отправка через бота.'
    )) return

    setBusy(true)
    setResult(null)
    try {
      const r = await api.adminBroadcast(buildBody(false))
      setResult(`Отправлено ${r.sent}/${r.totalRecipients}, выдано Pro: ${r.granted}, ошибок: ${r.failed}`)
    } catch (e: any) {
      setResult(`ошибка: ${e?.message ?? 'unknown'}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mb-5">
      <div className="mn-eyebrow mb-2">Старая разовая рассылка по сегменту</div>
      <div className="jewel-tile px-4 py-4">
        <div className="relative z-[1] flex flex-col gap-3">
          {/* Min vocabulary filter — primary "wake dormant users" knob */}
          <div className="flex gap-2 items-center">
            <label className="font-sans text-[12px] text-jewelInk-mid">слов в словаре ≥</label>
            <input
              type="number"
              min={0}
              max={1000}
              value={minVocab}
              onChange={(e) => setMinVocab(parseInt(e.target.value) || 0)}
              className="w-20 px-2 py-1 rounded border-[1.5px] border-jewelInk/40 font-sans text-[13px] tabular-nums"
            />
          </div>

          {/* Optional activity filter */}
          <label className="flex gap-2 items-center">
            <input
              type="checkbox"
              checked={useActivity}
              onChange={(e) => setUseActivity(e.target.checked)}
            />
            <span className="font-sans text-[12px] text-jewelInk-mid">+ активные за</span>
            <input
              type="number"
              min={1}
              max={365}
              value={days}
              disabled={!useActivity}
              onChange={(e) => setDays(parseInt(e.target.value) || 30)}
              className="w-16 px-2 py-1 rounded border-[1.5px] border-jewelInk/40 font-sans text-[13px] tabular-nums disabled:opacity-50"
            />
            <span className="font-sans text-[12px] text-jewelInk-mid">дней</span>
          </label>

          {/* Registration-date range — for cohort targeting (e.g. signups May 1-5). */}
          <div className="flex flex-col gap-1.5">
            <label className="flex gap-2 items-center">
              <input
                type="checkbox"
                checked={useRegisteredRange}
                onChange={(e) => setUseRegisteredRange(e.target.checked)}
              />
              <span className="font-sans text-[12px] text-jewelInk-mid">+ зарегались в интервал</span>
            </label>
            <div className="flex flex-wrap gap-2 items-center pl-6">
              <span className="font-sans text-[11px] text-jewelInk-mid">с</span>
              <input
                type="date"
                value={registeredAfterDate}
                disabled={!useRegisteredRange}
                onChange={(e) => setRegisteredAfterDate(e.target.value)}
                className="min-w-0 flex-1 px-2 py-1 rounded border-[1.5px] border-jewelInk/40 font-sans text-[13px] disabled:opacity-50"
              />
              <span className="font-sans text-[11px] text-jewelInk-mid">по</span>
              <input
                type="date"
                value={registeredBeforeDate}
                disabled={!useRegisteredRange}
                placeholder="сейчас"
                onChange={(e) => setRegisteredBeforeDate(e.target.value)}
                className="min-w-0 flex-1 px-2 py-1 rounded border-[1.5px] border-jewelInk/40 font-sans text-[13px] disabled:opacity-50"
              />
            </div>
          </div>

          {/* Pro entitlement filter */}
          <div className="flex gap-2 items-center">
            <span className="font-sans text-[12px] text-jewelInk-mid">подписка:</span>
            <select
              value={proStatus}
              onChange={(e) => setProStatus(e.target.value as 'any' | 'active' | 'free')}
              className="px-2 py-1.5 rounded border-[1.5px] border-jewelInk/40 font-sans text-[13px] bg-cream"
            >
              <option value="any">не важно</option>
              <option value="active">только с активной</option>
              <option value="free">только без активной</option>
            </select>
          </div>

          <div className="flex justify-between items-center">
            <span className="font-sans text-[11px] text-jewelInk-mid">
              сегмент: <strong className="text-jewelInk">{segmentSummary()}</strong>
            </span>
            <button
              onClick={doPreview}
              disabled={busy}
              className="px-3 py-1 rounded font-sans text-[11px] font-bold border-[1.5px] border-jewelInk/40 active:opacity-70"
            >
              preview
            </button>
          </div>

          {preview && (
            <div className="font-sans text-[11px] text-jewelInk-mid">
              получателей: <strong className="text-jewelInk">{preview.totalRecipients}</strong>
              {preview.sampleTelegramIds.length > 0 && (
                <div className="mt-1 truncate">
                  пример: {preview.sampleTelegramIds.slice(0, 5).join(', ')}
                  {preview.totalRecipients > 5 && ' …'}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="font-sans text-[12px] text-jewelInk-mid">выдать Pro план (опц.)</label>
            <select
              value={grantPlan}
              onChange={(e) => setGrantPlan(e.target.value)}
              className="w-full mt-1 px-2 py-1.5 rounded border-[1.5px] border-jewelInk/40 font-sans text-[13px] bg-cream"
            >
              <option value="">— без granta —</option>
              <option value="Month">1 месяц</option>
              <option value="Quarter">3 месяца</option>
              <option value="HalfYear">6 месяцев</option>
              <option value="Year">1 год</option>
              <option value="Lifetime">Навсегда</option>
            </select>
          </div>

          <label className="flex gap-2 items-center">
            <input
              type="checkbox"
              checked={includeMiniAppButton}
              onChange={(e) => setIncludeMiniAppButton(e.target.checked)}
            />
            <span className="font-sans text-[12px] text-jewelInk-mid">кнопка «Открыть TraleBot» в сообщении</span>
          </label>

          <div>
            <label className="font-sans text-[12px] text-jewelInk-mid">сообщение</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              maxLength={4000}
              placeholder="Текст сообщения для рассылки…"
              className="w-full mt-1 px-2 py-2 rounded border-[1.5px] border-jewelInk/40 font-sans text-[13px] bg-cream text-jewelInk"
            />
            <div className="font-sans text-[10px] text-jewelInk-hint text-right mt-0.5">
              {message.length} / 4000
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={doDryRun}
              disabled={busy}
              className="flex-1 font-sans text-[13px] font-bold py-2 rounded border-[1.5px] border-jewelInk/40 active:opacity-70"
            >
              dry-run
            </button>
            <button
              onClick={doSend}
              disabled={busy}
              className="flex-1 font-sans text-[13px] font-extrabold text-cream py-2 rounded border-[1.5px] border-jewelInk active:opacity-70"
              style={{ background: '#b54e5e', boxShadow: '0 2px 0 #15100A' }}
            >
              {busy ? '…' : 'РЕАЛЬНО ОТПРАВИТЬ'}
            </button>
          </div>

          {result && (
            <div className="font-sans text-[11px] text-jewelInk text-center">
              {result}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
