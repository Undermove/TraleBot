import type { CatalogDto, Screen } from './types'

// Человек пришёл со страницы сайта про глагол или тему грамматики (метка seo_…): при первом открытии мини-аппа
// он попадает туда, за чем пришёл, — на карточку этого глагола в разделе «Глаголы» или в модуль курса, —
// а не в общее знакомство с первой буквой. Куда ведёт метка, решает сервер (Application/MiniApp/SeoLanding.cs):
//   кнопка под ответом на /start:  …/?screen=verb&verbId=<лемма>&src=seo_verbs_<slug>
//                                  …/?screen=verbs&src=seo_…   …/?moduleId=<модуль>&src=seo_…   …/?screen=course&src=seo_…
//   открыл мини-апп кнопкой меню (адрес без параметров):  то же самое приходит в профиле — me.landing.
// Срабатывает один раз — пока у человека не выбран уровень: вместе с переходом уровень ставится «уже что-то знаю»,
// и дальше мини-апп открывается как обычно («Курс», потом главная). Знакомство с буквой никуда не делось —
// это первый урок «Алфавита» в «Курсе».

export interface LandingDto {
  kind: 'verb' | 'verbs' | 'module' | 'course'
  verbId?: string | null
  moduleId?: string | null
  source?: string | null
}

const TAG = /^seo_[A-Za-z0-9_-]{1,60}$/

/** Куда ведёт адрес с меткой сайта; адрес без такой метки — null (обычные ссылки работают как раньше). */
export function landingFromUrl(params: URLSearchParams): LandingDto | null {
  const source = params.get('src') ?? ''
  if (!TAG.test(source)) return null
  const screen = params.get('screen')
  const verbId = (params.get('verbId') ?? '').trim()
  const moduleId = (params.get('moduleId') ?? '').trim()
  if (screen === 'verb' && verbId) return { kind: 'verb', verbId, source }
  if (screen === 'verbs') return { kind: 'verbs', source }
  if (moduleId) return { kind: 'module', moduleId, source }
  if (screen === 'course') return { kind: 'course', source }
  return null
}

/** То же из профиля (me.landing): только знакомые виды. */
export function landingFromProfile(raw: unknown): LandingDto | null {
  const l = raw as LandingDto | null | undefined
  if (!l || typeof l !== 'object') return null
  if (l.kind === 'verb') return l.verbId ? l : null
  if (l.kind === 'module') return l.moduleId ? l : null
  return l.kind === 'verbs' || l.kind === 'course' ? l : null
}

/** Экран, на который попадает пришедший с сайта. Карточка глагола — только с доступом, иначе просто раздел. */
export function landingScreen(landing: LandingDto, catalog: CatalogDto, hasAccess: boolean): Screen {
  const source = landing.source ?? undefined
  switch (landing.kind) {
    case 'verb':
      return hasAccess && landing.verbId ? { kind: 'verbs', source, verb: { verbId: landing.verbId } } : { kind: 'verbs', source }
    case 'verbs':
      return { kind: 'verbs', source }
    case 'module':
      return catalog.modules.some((m) => m.id === landing.moduleId) ? { kind: 'module', moduleId: landing.moduleId! } : { kind: 'course' }
    default:
      return { kind: 'course' }
  }
}
