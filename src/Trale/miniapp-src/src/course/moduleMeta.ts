// Иконка, грузинская подпись и цвет модуля — общие для «Курса» и шторок.
import { A2_MODULES } from '../lessonkit/modules'

export const MODULE_ICONS: Record<string, string> = {
  'alphabet-progressive': 'ა', 'alphabet': 'ა', 'numbers': '①', 'my-day': 'დ', 'city': 'ქ', 'city-food': 'ყ', 'city-home': 'ბ',
  'postpositions': 'შ', 'adjectives': 'ლ',
  'past-yesterday': 'გ', 'past-who': 'ვ', 'past-weekend': 'შ',
  'plans-tomorrow': 'ხ', 'plans-requests': 'გ', 'plans-directions': 'შ', 'plans-doctor': 'ე',
  'verb-classes': 'ზ', 'version-vowels': 'უ', 'preverbs': 'და', 'imperfect': 'დ',
  'aorist': 'მ', 'pronoun-declension': 'ი', 'conditionals': 'თ',
  'imperative': 'ბ', 'future-tense': 'მ',
  'verbs-of-movement': 'ზ', 'cases': 'ბ', 'pronouns': 'მ',
  'present-tense': 'დ', 'cafe': 'ყ', 'taxi': 'ტ', 'doctor': 'ე',
  'shopping': 'ხ', 'intro': 'გ', 'emergency': 'ს', 'my-vocabulary': 'ლ',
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
}

export const MODULE_ACCENTS: Record<string, 'navy' | 'ruby' | 'gold'> = {
  'alphabet': 'navy', 'my-day': 'ruby', 'city': 'gold', 'city-food': 'ruby', 'city-home': 'navy', 'verbs-of-movement': 'ruby', 'cases': 'navy',
  'pronouns': 'ruby', 'present-tense': 'navy', 'cafe': 'gold',
  'taxi': 'ruby', 'doctor': 'ruby', 'shopping': 'gold',
  'intro': 'navy', 'emergency': 'ruby', 'my-vocabulary': 'gold',
  'past-yesterday': 'navy', 'past-who': 'ruby', 'past-weekend': 'gold',
  'plans-tomorrow': 'navy', 'plans-requests': 'gold', 'plans-directions': 'navy', 'plans-doctor': 'ruby',
}

