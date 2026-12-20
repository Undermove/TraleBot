// Объёмные картинки модуля «В детстве» (по образцу city/foodArt.ts; стиль B1 — план, раздел 4.8): ключ → SVG-строка 64×64.
// Сами рисунки — в pics.ts. Здесь к каждой картинке добавлены два вида:
//   <ключ>_then — старая фотокарточка в сепии (photo(), «тогда, подолгу»),
//   <ключ>_once — та же картинка с часами назад (timed(…, 'past'), «один раз», как в «Вчера»).
// id градиентов и фильтров — с префиксом bc-, чтобы не пересекаться с чужими.
import { photo, timed } from '../../lessonkit/timeBadge'
import { BASE_ICONS } from '../../lessonkit/icons'
import { ART as PY } from '../../a2/past-yesterday/art'
import { PICS, QPICS } from './pics'

const base: Record<string, string> = {
  ...PICS,
  work: BASE_ICONS.work,
  yes: PY.ki,
  no: QPICS.no,
}
base.once = timed(base.ball, 'past')

export const ART: Record<string, string> = { ...base }
for (const [k, svg] of Object.entries(base)) {
  ART[k + '_then'] = photo(svg, 'bc-' + k)
  ART[k + '_once'] = timed(svg, 'past')
}
