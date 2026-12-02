// Иконка, грузинская подпись и цвет модуля — общие для «Курса» и шторок.
export const MODULE_ICONS: Record<string, string> = {
  'alphabet-progressive': 'ა', 'alphabet': 'ა', 'numbers': '①', 'my-day': 'დ', 'city': 'ქ', 'city-food': 'ყ',
  'postpositions': 'შ', 'adjectives': 'ლ',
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
}

export const MODULE_ACCENTS: Record<string, 'navy' | 'ruby' | 'gold'> = {
  'alphabet': 'navy', 'my-day': 'ruby', 'city': 'gold', 'city-food': 'ruby', 'verbs-of-movement': 'ruby', 'cases': 'navy',
  'pronouns': 'ruby', 'present-tense': 'navy', 'cafe': 'gold',
  'taxi': 'ruby', 'doctor': 'ruby', 'shopping': 'gold',
  'intro': 'navy', 'emergency': 'ruby', 'my-vocabulary': 'gold',
}

