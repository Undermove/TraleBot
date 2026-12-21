// «Истории на слух» модуля «Что лучше?» (план, раздел 5): только данные. Их играет storyListen и озвучивает скрипт:
// node scripts/audio/gen-clips.mjs city-compare --story all --data src/a2/city-compare/stories.ts
// Каждая реплика — целая строка таблицы раздела 8 плана (снимок material.json): ✔, ✔¹, ✔п, ⚑п (склеенные по образцу
// помечены у реплики) и целые предложения Tatoeba по номеру (tat). Сами истории собраны из этих строк — они ⚑.
// Кадры — в storyArt.ts.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, QPICS, STORY_CSS } from './storyArt'

/** История А «На рынке» (урок 2, ступень 1: комикс с переводом). ⚑ */
const MARKET: StoryDef = {
  id: 'market', title: 'На рынке', place: 'street', css: STORY_CSS, frames: FRAMES.market,
  lines: [
    { who: 'bombora', frame: 0, tat: 11133145, ka: 'რაღაც იაფი მინდა.', ru: 'Хочу что-нибудь дешёвое.', gloss: { 'რაღაც': 'что-нибудь', 'იაფი': 'дешёвое', 'მინდა': 'хочу' } },
    { who: 'nino', frame: 0, ka: 'ეს უფრო ძვირია.', ru: 'Это дороже.', gloss: { 'ეს': 'это', 'უფრო': 'более', 'ძვირია': 'дорого' } },
    { who: 'cat', frame: 1, tat: 8470745, ka: 'ძალიან ძვირია!', ru: 'Слишком дорого!', gloss: { 'ძალიან': 'очень', 'ძვირია': 'дорого' } },
    { who: 'bombora', frame: 1, tat: 8479016, ka: 'ძვირი.', ru: 'Дороговато.', gloss: { 'ძვირი': 'дорогой' } },
    { who: 'nino', frame: 2, ka: 'ეს უფრო იაფია.', ru: 'Это дешевле.', gloss: { 'ეს': 'это', 'უფრო': 'более', 'იაფია': 'дёшево' } },
    { who: 'bombora', frame: 2, tat: 8463950, ka: 'იაფი.', ru: 'Дёшево.', gloss: { 'იაფი': 'дешёвый' } },
    { who: 'nino', frame: 3, ka: 'ეს ღვინო უფრო ძვირია იმაზე.', ru: 'Это вино дороже того.', gloss: { 'ეს': 'это', 'ღვინო': 'вино', 'უფრო': 'более', 'ძვირია': 'дорого', 'იმაზე': 'чем то' } },
    { who: 'bombora', frame: 3, ka: 'ეს უფრო იაფია იმაზე.', ru: 'А это дешевле того.', gloss: { 'ეს': 'это', 'უფრო': 'более', 'იაფია': 'дёшево', 'იმაზე': 'чем то' } },
  ],
}

/** История Б «Какой дом?» (урок 4, ступень 2: без перевода, перевод — долгим нажатием). ⚑ */
const HOUSE: StoryDef = {
  id: 'house', title: 'Какой дом?', place: 'street', css: STORY_CSS, frames: FRAMES.house,
  lines: [
    { who: 'nino', frame: 0, ka: 'ეს სახლი უფრო ძვირია.', ru: 'Этот дом дороже.' },
    { who: 'bombora', frame: 0, tat: 8470745, ka: 'ძალიან ძვირია!', ru: 'Слишком дорого!' },
    { who: 'cat', frame: 1, tat: 8474183, ka: 'მე მაღალი ვარ.', ru: 'Я высокий.' },
    { who: 'bombora', frame: 1, tat: 8474185, ka: 'მე ძალიან მაღალი ვარ.', ru: 'А я очень высокий.' },
    { who: 'bombora', frame: 2, tat: 11133145, ka: 'რაღაც იაფი მინდა.', ru: 'Хочу что-нибудь дешёвое.' },
    { who: 'nino', frame: 2, ka: 'ეს უფრო იაფია.', ru: 'Этот дешевле.' },
    { who: 'nino', frame: 2, ka: 'ეს უფრო იაფია იმაზე.', ru: 'Этот дешевле того.' },
    { who: 'bombora', frame: 3, tat: 8463950, ka: 'იაფი.', ru: 'Дёшево.' },
    { who: 'bombora', frame: 3, ka: 'ეს ჩემი სახლია.', ru: 'Это мой дом.' },
  ],
}

/** История В «Тбилиси и Батуми» (урок 7, ступень 3: картинки и голос). ⚑ */
const CITIES: StoryDef = {
  id: 'cities', title: 'Тбилиси и Батуми', place: 'train', css: STORY_CSS, frames: FRAMES.cities,
  lines: [
    { who: 'teller', frame: 0, ka: 'თბილისი უფრო დიდია ბათუმზე.', ru: 'Тбилиси больше Батуми.' },
    { who: 'nino', frame: 0, ka: 'ბათუმი უფრო პატარაა თბილისზე.', ru: 'Батуми меньше Тбилиси.' }, // ⚑п
    { who: 'bombora', frame: 1, ka: 'მატარებელი უფრო სწრაფია ავტობუსზე.', ru: 'Поезд быстрее автобуса.' },
    { who: 'cat', frame: 1, tat: 8457264, ka: 'უფრო სწრაფად, გეთაყვა.', ru: 'Быстрее, пожалуйста.' },
    { who: 'nino', frame: 2, ka: 'დღეს ცივი ამინდია.', ru: 'Сегодня холодная погода.' },
    { who: 'bombora', frame: 2, tat: 3662958, ka: 'ცივა.', ru: 'Холодно.' },
    { who: 'cat', frame: 3, tat: 8463933, ka: 'თბილა.', ru: 'Тепло.' },
    { who: 'nino', frame: 3, tat: 2789410, ka: 'დღეს კარგი ამინდია.', ru: 'Сегодня хорошая погода.' },
  ],
}

/** История Г «В кафе» (урок 9, ступень 4: кадры по порядку). ⚑ */
const CAFE: StoryDef = {
  id: 'cafe', title: 'В кафе', place: 'cafe', css: STORY_CSS, frames: FRAMES.cafe,
  lines: [
    { who: 'nino', frame: 0, ka: 'ყავა უფრო ძვირია ჩაიზე.', ru: 'Кофе дороже чая.' }, // ⚑п
    { who: 'bombora', frame: 0, ka: 'ჩაი უფრო იაფია ყავაზე.', ru: 'Чай дешевле кофе.' }, // ⚑п
    { who: 'cat', frame: 1, tat: 8470687, ka: 'წვენი არის უფრო ძვირი ვიდრე ყავა?', ru: 'Сок дороже, чем кофе?' },
    { who: 'nino', frame: 1, tat: 8479016, ka: 'ძვირი.', ru: 'Дороговато.' },
    { who: 'bombora', frame: 2, ka: 'ღვინო უფრო ძვირია ლუდზე.', ru: 'Вино дороже пива.' }, // ⚑п
    { who: 'nino', frame: 2, ka: 'ეს ღვინო უფრო ძვირია იმაზე.', ru: 'Это вино дороже того.' },
    { who: 'bombora', frame: 2, tat: 8470745, ka: 'ძალიან ძვირია!', ru: 'Слишком дорого!' },
    { who: 'nino', frame: 3, ka: 'წყალი უფრო იაფია ღვინოზე.', ru: 'Вода дешевле вина.' }, // ⚑п
    { who: 'bombora', frame: 3, ka: 'ეს უფრო იაფია.', ru: 'Это дешевле.' },
  ],
}

/** История Д «Лучший день» (урок 13, ступень 5: голосовое). ⚑ */
const BEST: StoryDef = {
  id: 'best', title: 'Лучший день', place: 'cafe', css: STORY_CSS, frames: FRAMES.best,
  lines: [
    { who: 'bombora', frame: 0, tat: 8804359, ka: 'დღეს ცუდი ამინდია. ხვალ იქნება უკეთესი.', ru: 'Сегодня плохая погода. Завтра будет лучше.' },
    { who: 'nino', frame: 1, ka: 'ეს საუკეთესო რესტორანია.', ru: 'Это лучший ресторан.' },
    { who: 'nino', frame: 1, ka: 'ეს საუკეთესო ხაჭაპურია!', ru: 'Это лучший хачапури!' },
    { who: 'nino', frame: 1, ka: 'ყველაზე გემრიელი ხინკალი.', ru: 'Самые вкусные хинкали.' },
    { who: 'bombora', frame: 2, ka: 'ეს ღვინო უკეთესია.', ru: 'Это вино лучше.' },
    { who: 'nino', frame: 2, tat: 8091117, ka: 'წითელი უკეთესია?', ru: 'Красное лучше?' },
    { who: 'bombora', frame: 3, ka: 'ეს ყველაზე ძვირი სასტუმროა.', ru: 'Это самая дорогая гостиница.' },
    { who: 'nino', frame: 3, tat: 8470745, ka: 'ძალიან ძვირია!', ru: 'Слишком дорого!' },
    { who: 'nino', frame: 3, tat: 2789410, ka: 'დღეს კარგი ამინდია.', ru: 'Сегодня хорошая погода.' },
  ],
}

export const STORIES: StoryDef[] = [MARKET, HOUSE, CITIES, CAFE, BEST]
export const STORY = { market: MARKET, house: HOUSE, cities: CITIES, cafe: CAFE, best: BEST }

// варианты пишутся верным первым; rot сдвигает их по кругу и меняет ключи картинок на сами картинки (SVG)
const rot = (q0: StoryQ, k: number): StoryQ => {
  const q = { ...q0, icons: q0.icons?.map((c) => QPICS[c]) }
  const n = q.options.length, at = (i: number) => (i + k) % n, idx = [...Array(n).keys()].map((i) => (i - k + n * 2) % n)
  return { ...q, options: idx.map((i) => q.options[i]), icons: q.icons && idx.map((i) => q.icons![i]), who: q.who && idx.map((i) => q.who![i]), right: at(q.right) }
}
// Вопросы по ступеням; line — реплика (с нуля), которая отвечает. Картинки вариантов — ключи картинок (art.ts и общие).
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  market: {
    1: [
      rot({ ask: 'Что хочет Бомбора?', options: ['что-нибудь дешёвое', 'что-нибудь дорогое', 'что-нибудь вкусное'], icons: ['tag_lo', 'tag_hi', 'tasty'], right: 0, line: 0 }, 1),
      rot({ ask: 'Что сказал кот про цену?', options: ['слишком дорого', 'дёшево', 'вкусно'], icons: ['tag_more', 'tag_less', 'khach'], right: 0, line: 2 }, 2),
      rot({ ask: 'Что, по словам Нино, дороже?', options: ['вино', 'хлеб', 'вода'], icons: ['wine', 'bread', 'water'], right: 0, line: 6 }, 0),
    ],
  },
  house: {
    2: [
      rot({ ask: 'Что Бомбора сказал про первый дом?', options: ['слишком дорого', 'дёшево', 'маленький'], icons: ['tag_hi', 'tag_lo', 'melon_s'], right: 0, line: 1 }, 2),
      rot({ ask: 'Кто сказал «я высокий»?', options: ['кот', 'Нино', 'Бомбора'], who: ['cat', 'nino', 'bombora'], right: 0, line: 2 }, 1),
      rot({ ask: 'Какой дом выбрал Бомбора?', options: ['дешевле', 'дороже', 'самый высокий'], icons: ['tag_less', 'tag_more', 'tw_top'], right: 0, line: 6 }, 0),
    ],
  },
  cities: {
    3: [
      rot({ ask: 'Какой город больше?', options: ['Тбилиси', 'Батуми', 'Кутаиси'], icons: ['tbilisi', 'batumi', 'kutaisi'], right: 0, line: 0 }, 1),
      rot({ ask: 'Что быстрее?', options: ['поезд', 'автобус', 'такси'], icons: ['train', 'bus', 'taxi'], right: 0, line: 2 }, 2),
      rot({ ask: 'Что сказал кот в Батуми?', options: ['тепло', 'холодно', 'быстрее'], right: 0, line: 6 }, 0),
    ],
  },
  cafe: {
    4: [
      rot({ ask: 'Что дешевле, по словам Бомборы?', options: ['чай', 'кофе', 'сок'], icons: ['tea', 'coffee', 'juice'], right: 0, line: 1 }, 1),
      rot({ ask: 'О чём спросил кот?', options: ['о соке', 'о вине', 'о воде'], icons: ['juice', 'wine', 'water'], right: 0, line: 2 }, 2),
      rot({ ask: 'Что дороже: вино или пиво?', options: ['вино', 'пиво'], icons: ['wine', 'beer'], right: 0, line: 4 }, 1),
    ],
  },
  best: {
    5: [
      rot({ ask: 'Какая погода будет завтра?', options: ['лучше', 'хуже', 'такая же'], icons: ['sun_tomorrow', 'cloud_worse', 'cloud_bad'], right: 0, line: 0 }, 1),
      rot({ ask: 'Какой хачапури в ресторане?', options: ['лучший', 'дешёвый', 'хуже'], icons: ['kh3', 'tag_lo', 'kh1'], right: 0, line: 2 }, 2),
      rot({ ask: 'Что самое дорогое?', options: ['гостиница', 'ресторан', 'вино'], icons: ['hotel_top', 'cafe', 'wine'], right: 0, line: 6 }, 0),
    ],
  },
}
