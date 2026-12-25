// Модули A2 по порядку курса («Дом и адрес» — третий модуль «Города», перед «Вчера»): только лёгкие описания (meta.ts). Строки вписаны заранее — модуль правит свой meta.ts.
import type { ModuleMeta } from './meta'
import { META as cityHome } from '../a2/city-home/meta'
import { META as cityCompare } from '../a2/city-compare/meta'
import { META as pastYesterday } from '../a2/past-yesterday/meta'
import { META as pastWho } from '../a2/past-who/meta'
import { META as pastWeekend } from '../a2/past-weekend/meta'
import { META as plansTomorrow } from '../a2/plans-tomorrow/meta'
import { META as plansRequests } from '../a2/plans-requests/meta'
import { META as plansDirections } from '../a2/plans-directions/meta'
import { META as plansDoctor } from '../a2/plans-doctor/meta'
import { META as plansYard } from '../a2/plans-yard/meta'

export const A2_MODULES: ModuleMeta[] = [cityHome, cityCompare, pastYesterday, pastWho, pastWeekend, plansTomorrow, plansRequests, plansDirections, plansDoctor, plansYard]
export const A2_MODULE_IDS = A2_MODULES.map((m) => m.id)

// Модули B1 по порядку курса (план B1, раздел 0). Заготовки с soon: true — строитель правит свой b1/<id>/meta.ts.
import { META as beforeChild } from '../b1/before-child/meta'
import { META as beforeSuddenly } from '../b1/before-suddenly/meta'
import { META as beforeRoad } from '../b1/before-road/meta'
import { META as likeTaste } from '../b1/like-taste/meta'
import { META as likeFeel } from '../b1/like-feel/meta'
import { META as likeGift } from '../b1/like-gift/meta'
import { META as ifThen } from '../b1/if-then/meta'
import { META as ifDream } from '../b1/if-dream/meta'
import { META as ifWhy } from '../b1/if-why/meta'

export const B1_MODULES: ModuleMeta[] = [beforeChild, beforeSuddenly, beforeRoad, likeTaste, likeFeel, likeGift, ifThen, ifDream, ifWhy]
export const B1_MODULE_IDS = B1_MODULES.map((m) => m.id)
// Модули B2 по порядку курса (_plans/b2/00-concept.md). Заготовки с soon: true — строитель правит свой b2/<id>/meta.ts.
import { META as sayTurnsOut } from '../b2/say-turns-out/meta'
import { META as sayNever } from '../b2/say-never/meta'
import { META as sayTold } from '../b2/say-told/meta'
import { META as realWhich } from '../b2/real-which/meta'
import { META as realSigns } from '../b2/real-signs/meta'
import { META as realNews } from '../b2/real-news/meta'
import { META as mindAgree } from '../b2/mind-agree/meta'
import { META as mindShould } from '../b2/mind-should/meta'
import { META as mindDebate } from '../b2/mind-debate/meta'

export const B2_MODULES: ModuleMeta[] = [sayTurnsOut, sayNever, sayTold, realWhich, realSigns, realNews, mindAgree, mindShould, mindDebate]
export const B2_MODULE_IDS = B2_MODULES.map((m) => m.id)
/** Модули, которых у ученика пока нет: строятся (soon) или без готовых уроков. Каталог с сервера их не показывает (api.ts). */
export const HIDDEN_MODULE_IDS: ReadonlySet<string> = new Set([...B1_MODULES, ...B2_MODULES].filter((m) => m.soon || m.lessons === 0).map((m) => m.id))
