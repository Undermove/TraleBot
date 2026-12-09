import { ApiError, getInitData, type ProgressDto } from '../api'
import type { PartScore } from './pool'

// Сервер экзамена «Рубеж A1» (MiniAppController, /api/miniapp/exam/a1). Правила — серверные:
// сколько попыток в день, сколько ошибок можно, сдан ли рубеж.

export interface ExamLastDto { passed: boolean; mistakes: number; failedPart: string | null; parts: PartScore[]; finishedAtUtc: string }
export interface ExamStateDto {
  code: string
  passedAtUtc: string | null
  attemptsLeft: number
  attemptsPerDay: number
  /** Когда откроется следующая попытка: начало следующих суток по UTC — как у серии и «Задания дня». */
  nextAttemptAtUtc: string
  mistakesAllowed: number
  tasks: number
  passXp: number
  last: ExamLastDto | null
}
export type ExamStart = { ok: true; attemptId: string; state: ExamStateDto } | { ok: false; error: 'no_attempts' | 'already_passed'; state: ExamStateDto }
export interface ExamFinishDto { passed: boolean; xpEarned: number; progress: ProgressDto; state: ExamStateDto }
export type ExamDevAction = 'reset-attempts' | 'pass' | 'reset-pass'

const BASE = '/api/miniapp/exam/a1'

async function call(path: string, body?: unknown): Promise<Response> {
  return fetch(BASE + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'X-Telegram-Init-Data': getInitData(), 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}
async function json<T>(resp: Response): Promise<T> {
  if (!resp.ok) throw new ApiError(resp.status, await resp.text().catch(() => ''))
  return (await resp.json()) as T
}

export const examApi = {
  /** dev — сервер запущен как локальный стенд: можно показывать служебные кнопки. */
  state: async () => json<{ state: ExamStateDto; dev: boolean }>(await call('')),

  /** Начать попытку. Отказ (попытки кончились или рубеж уже сдан) — не ошибка, а ответ с состоянием. */
  start: async (): Promise<ExamStart> => {
    const resp = await call('/start', {})
    if (resp.status === 409) {
      const body = await resp.json()
      return { ok: false, error: body.error, state: body.state }
    }
    const body = await json<{ attemptId: string; state: ExamStateDto }>(resp)
    return { ok: true, ...body }
  },

  finish: async (attemptId: string, parts: PartScore[]) => json<ExamFinishDto>(await call('/finish', { attemptId, parts })),

  /** Только локальный стенд. */
  dev: async (action: ExamDevAction) => json<{ state: ExamStateDto; progress: ProgressDto }>(await call('/dev', { action })),
}

/** Праздник на карте после сдачи играет один раз: сдача оставляет метку, карта её забирает. */
const PARTY_KEY = 'course-exam-party'
export function leaveParty(code: string) { try { localStorage.setItem(PARTY_KEY, code) } catch { /* без праздника */ } }
export function pendingParty(): string | null { try { return localStorage.getItem(PARTY_KEY) } catch { return null } }
export function clearParty() { try { localStorage.removeItem(PARTY_KEY) } catch { /* ignore */ } }
