// Модули A2 по порядку курса («Дом и адрес» — третий модуль «Города», перед «Вчера»): только лёгкие описания (meta.ts). Строки вписаны заранее — модуль правит свой meta.ts.
import type { ModuleMeta } from './meta'
import { META as cityHome } from '../a2/city-home/meta'
import { META as pastYesterday } from '../a2/past-yesterday/meta'
import { META as pastWho } from '../a2/past-who/meta'
import { META as pastWeekend } from '../a2/past-weekend/meta'
import { META as plansTomorrow } from '../a2/plans-tomorrow/meta'
import { META as plansRequests } from '../a2/plans-requests/meta'
import { META as plansDirections } from '../a2/plans-directions/meta'
import { META as plansDoctor } from '../a2/plans-doctor/meta'

export const A2_MODULES: ModuleMeta[] = [cityHome, pastYesterday, pastWho, pastWeekend, plansTomorrow, plansRequests, plansDirections, plansDoctor]
export const A2_MODULE_IDS = A2_MODULES.map((m) => m.id)
