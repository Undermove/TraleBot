import { ApiError, getInitData, type ProgressDto } from '../api'
import type { PartScore } from './pool'

// Сервер экзаменов-рубежей (MiniAppController, /api/miniapp/exam/<код>). Правила — серверные:
// сколько попыток в день, сколько ошибок можно, сдан ли рубеж; у A2 — ещё и счёт по частям и незаконченная попытка.

export interface ExamLastDto { passed: boolean; mistakes: number; failedPart: string | null; parts: PartScore[]; finishedAtUtc: string }

/** Часть экзамена, который сдают по частям (A2): лучший результат из тех, что ещё хранятся. */
export interface ExamPartStandingDto { id: string; best: number | null; passed: boolean; keptUntilUtc: string | null }
export interface ExamOpenPartDto { id: string; marks: boolean[]; done: boolean }
/** Незаконченная попытка: её можно продолжить. Задания строятся из seed и round — те же, что были. */
export interface ExamOpenDto { attemptId: string; seed: number; round: number; startedAtUtc: string; resumeUntilUtc: string; parts: ExamOpenPartDto[] }
export interface ExamByPartsDto {
  partTasks: number
  minPerPart: number
  minTotal: number
  keepDays: number
  resumeHours: number
  parts: ExamPartStandingDto[]
  total: number
  open: ExamOpenDto | null
  /** Части, которые возьмёт следующая попытка. */
  next: string[]
}

export interface ExamStateDto {
  code: string
  passedAtUtc: string | null
  attemptsLeft: number
  attemptsPerDay: number
  /** Когда откроется следующая попытка: начало следующих суток по UTC — как у серии и «Задания дня». */
  nextAttemptAtUtc: string
  /** Сколько ошибок прощается: в A1 — за всю попытку, в A2 — в одной части. */
  mistakesAllowed: number
  tasks: number
  passXp: number
  last: ExamLastDto | null
  /** Только у экзамена по частям (A2). */
  byParts?: ExamByPartsDto | null
}
export type ExamStart = { ok: true; attemptId: string; state: ExamStateDto } | { ok: false; error: 'no_attempts' | 'already_passed'; state: ExamStateDto }
export interface ExamFinishDto { passed: boolean; xpEarned: number; progress: ProgressDto; state: ExamStateDto }
export interface ExamSaveDto extends ExamFinishDto { finished: boolean }
/** pass-part — только у экзамена по частям: сдать текущую часть (или первую несданную). */
export type ExamDevAction = 'reset-attempts' | 'pass' | 'reset-pass' | 'pass-part'
export const EXAM_CODES = ['A1', 'A2', 'B1', 'B2'] as const
export type ExamCode = (typeof EXAM_CODES)[number]
/** Какой рубеж открыть по коду с карты, списка или праздника; незнакомый код — «Рубеж A1». */
export const examCodeOf = (code: string | undefined): ExamCode => EXAM_CODES.find((c) => c === code) ?? 'A1'

async function json<T>(resp: Response): Promise<T> {
  if (!resp.ok) throw new ApiError(resp.status, await resp.text().catch(() => ''))
  return (await resp.json()) as T
}

export function examApiFor(code: ExamCode) {
  const base = `/api/miniapp/exam/${code.toLowerCase()}`
  const call = (path: string, body?: unknown): Promise<Response> => fetch(base + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'X-Telegram-Init-Data': getInitData(), 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return {
    /** dev — сервер запущен как локальный стенд: можно показывать служебные кнопки. */
    state: async () => json<{ state: ExamStateDto; dev: boolean }>(await call('')),

    /** Начать попытку (у A2 — или продолжить незаконченную). Отказ (попытки кончились или рубеж уже сдан) — не ошибка, а ответ с состоянием. */
    start: async (): Promise<ExamStart> => {
      const resp = await call('/start', {})
      if (resp.status === 409) {
        const body = await resp.json()
        return { ok: false, error: body.error, state: body.state }
      }
      const body = await json<{ attemptId: string; state: ExamStateDto }>(resp)
      return { ok: true, ...body }
    },

    /** A1: итог попытки одним отчётом. */
    finish: async (attemptId: string, parts: PartScore[]) => json<ExamFinishDto>(await call('/finish', { attemptId, parts })),

    /** A2: ответы по ходу попытки — все, что уже даны (повторный отчёт ничего не меняет). Последний ответ последней части заканчивает попытку. */
    save: async (attemptId: string, parts: { id: string; marks: boolean[] }[]) => json<ExamSaveDto>(await call('/save', { attemptId, parts })),

    /** Только локальный стенд. */
    dev: async (action: ExamDevAction) => json<{ state: ExamStateDto; progress: ProgressDto }>(await call('/dev', { action })),
  }
}

/** Экзамен «Рубеж A1». */
export const examApi = examApiFor('A1')

/** Праздник на карте после сдачи играет один раз: сдача оставляет метку, карта её забирает. */
const PARTY_KEY = 'course-exam-party'
export function leaveParty(code: string) { try { localStorage.setItem(PARTY_KEY, code) } catch { /* без праздника */ } }
export function pendingParty(): string | null { try { return localStorage.getItem(PARTY_KEY) } catch { return null } }
export function clearParty() { try { localStorage.removeItem(PARTY_KEY) } catch { /* ignore */ } }
