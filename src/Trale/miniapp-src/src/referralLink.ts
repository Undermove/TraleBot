import type { Screen } from './types'

// Прямая ссылка на «Позови друга» в профиле — её даёт поддержка и можно ставить в посты:
//   прямая ссылка на мини-апп:   https://t.me/trale_bot/app?startapp=invite   (или invite_<метка>, чтобы различать, откуда пришли)
//   кнопка бота / обычный адрес:  …/?screen=invite
// Открывает профиль, прокручивает к карточке приглашения и раскрывает её. Метку start_param, как и любую
// другую, отдельно записывает analytics/appEvents.ts (openSource) — здесь она только выбирает экран.

const TAG = /^[A-Za-z0-9_-]{1,64}$/

/** Профиль с карточкой «Позови друга», если адрес (или start_param Telegram) ведёт к ней; иначе null. */
export function parseInviteLink(params: URLSearchParams, startParam?: string | null): Screen | null {
  if (params.get('screen') === 'invite') return { kind: 'profile', focus: 'invite' }
  const start = startParam && TAG.test(startParam) ? startParam.toLowerCase() : undefined
  if (start && (start === 'invite' || start.startsWith('invite_'))) return { kind: 'profile', focus: 'invite' }
  return null
}
