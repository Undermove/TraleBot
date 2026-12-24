// Иконка, грузинская подпись и цвет модуля — общие для «Курса» и шторок.
import { A2_MODULES, B1_MODULES, B2_MODULES } from '../lessonkit/modules'

export const MODULE_ICONS: Record<string, string> = {
  'alphabet-progressive': 'ა', 'alphabet': 'ა', 'numbers': '①', 'my-day': 'დ', 'city': 'ქ', 'city-food': 'ყ', 'city-home': 'ბ', 'city-compare': 'უ',
  'postpositions': 'შ', 'adjectives': 'ლ',
  'past-yesterday': 'გ', 'past-who': 'ვ', 'past-weekend': 'შ',
  'plans-tomorrow': 'ხ', 'plans-requests': 'გ', 'plans-directions': 'შ', 'plans-doctor': 'ე',
  'verb-classes': 'ზ', 'version-vowels': 'უ', 'preverbs': 'და', 'imperfect': 'დ',
  'aorist': 'მ', 'pronoun-declension': 'ი', 'conditionals': 'თ',
  'imperative': 'ბ', 'future-tense': 'მ',
  'verbs-of-movement': 'ზ', 'cases': 'ბ', 'pronouns': 'მ',
  'present-tense': 'დ', 'cafe': 'ყ', 'taxi': 'ტ', 'doctor': 'ე',
  'shopping': 'ხ', 'intro': 'გ', 'emergency': 'ს', 'my-vocabulary': 'ლ',
  // модули B1: первая буква грузинской подписи модуля
  'before-child': 'ბ', 'before-suddenly': 'უ', 'before-road': 'გ', 'like-taste': 'მ', 'like-feel': 'რ', 'like-gift': 'ვ',
  'if-then': 'თ', 'if-dream': 'ნ', 'if-why': 'რ',
  // модули B2 — так же
  'say-turns-out': 'თ', 'say-never': 'ა', 'say-told': 'მ', 'real-which': 'რ', 'real-signs': 'დ', 'real-news': 'ა', 'mind-agree': 'გ', 'mind-should': 'უ', 'mind-debate': 'კ',
}

export const MODULE_GEO: Record<string, string> = {
  'alphabet-progressive': 'ანბანი', 'alphabet': 'ანბანი',
  'numbers': 'რიცხვები', 'my-day': 'ჩემი დღე', 'city': 'ქალაქი', 'city-food': 'კაფე და ბაზარი', 'postpositions': 'თანდებულები', 'adjectives': 'ზედსართავები',
  'verb-classes': 'ზმნის კლასები', 'version-vowels': 'ვერსია', 'preverbs': 'პრევერბები',
  'imperfect': 'უწყვეტელი', 'aorist': 'წყვეტილი', 'pronoun-declension': 'ბრუნვა',
  'conditionals': 'პირობითი', 'imperative': 'ბრძანება', 'future-tense': 'მომავალი',
  'verbs-of-movement': 'ზმნები', 'cases': 'ბრუნვები',
  'pronouns': 'ნაცვალსახელები', 'present-tense': 'აწმყო', 'cafe': 'კაფე',
  'taxi': 'ტაქსი', 'doctor': 'ექიმი', 'shopping': 'მაღაზია',
  'intro': 'გაცნობა', 'emergency': 'დახმარება', 'my-vocabulary': 'ლექსიკონი',
  // модули A2: подписи — из шапок разделов 5–11 плана уровня (те же, что в a2/<id>/meta.ts)
  ...Object.fromEntries(A2_MODULES.map((m) => [m.id, m.ka])),
  // модули B1: подписи — из шапок разделов 5–13 плана B1 (b1/<id>/meta.ts)
  ...Object.fromEntries(B1_MODULES.map((m) => [m.id, m.ka])),
  // модули B2: подписи и источники — в b2/<id>/meta.ts
  ...Object.fromEntries(B2_MODULES.map((m) => [m.id, m.ka])),
}

export const MODULE_ACCENTS: Record<string, 'navy' | 'ruby' | 'gold'> = {
  'alphabet': 'navy', 'my-day': 'ruby', 'city': 'gold', 'city-food': 'ruby', 'city-home': 'navy', 'city-compare': 'gold', 'verbs-of-movement': 'ruby', 'cases': 'navy',
  'pronouns': 'ruby', 'present-tense': 'navy', 'cafe': 'gold',
  'taxi': 'ruby', 'doctor': 'ruby', 'shopping': 'gold',
  'intro': 'navy', 'emergency': 'ruby', 'my-vocabulary': 'gold',
  'past-yesterday': 'navy', 'past-who': 'ruby', 'past-weekend': 'gold',
  'plans-tomorrow': 'navy', 'plans-requests': 'gold', 'plans-directions': 'navy', 'plans-doctor': 'ruby',
  'before-child': 'gold', 'before-suddenly': 'ruby', 'before-road': 'navy', 'like-taste': 'ruby', 'like-feel': 'navy', 'like-gift': 'gold',
  'if-then': 'navy', 'if-dream': 'gold', 'if-why': 'ruby',
  'say-turns-out': 'navy', 'say-never': 'gold', 'say-told': 'ruby', 'real-which': 'navy', 'real-signs': 'ruby', 'real-news': 'gold', 'mind-agree': 'navy', 'mind-should': 'ruby', 'mind-debate': 'gold',
}

