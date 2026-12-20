// «Истории на слух» модуля «Нравится» (план B1, разделы 4.3 и 8): только данные. Их играет storyListen,
// читает экзамен «Рубеж B1» (b1/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs like-taste --story all
// Реплики — целые строки таблицы 17.4 (✔, ✔¹, ✔п по «Проверке 20.12»), целые предложения Tatoeba по номеру (tat)
// и строки соседних модулей («У врача»: თავი მტკივა, წამალი მჭირდება; «Знакомство»: საქართველო მოგწონს?).
// Сами истории собраны из этих строк — они ⚑ (составные), так помечено у каждой.
// Кадры (живые сцены, кукла Бомборы, свои движения) — в storyArt.ts.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, QPICS, STORY_CSS } from './storyArt'

/** История А «В лавке» (урок 2, ступень 1: комикс с переводом). ⚑ */
const SHOP: StoryDef = {
  id: 'shop', title: 'В лавке', place: 'cafe', css: STORY_CSS, frames: FRAMES.shop,
  lines: [
    { who: 'nino', frame: 0, tat: 7749788, ka: 'მოგწონს?', ru: 'Тебе нравится?', gloss: { 'მოგწონს': 'тебе нравится' } },
    { who: 'bombora', frame: 0, tat: 13939752, ka: 'ძალიან მომწონს.', ru: 'Очень нравится.', gloss: { 'ძალიან': 'очень', 'მომწონს': 'мне нравится' } },
    { who: 'bombora', frame: 1, tat: 10852433, ka: 'მომწონს ეს საათი.', ru: 'Мне нравятся эти часы.', gloss: { 'მომწონს': 'мне нравится', 'ეს': 'эти', 'საათი': 'часы' } },
    { who: 'nino', frame: 1, ka: 'მწვანე უფრო მომწონს.', ru: 'А мне больше нравится зелёный.', gloss: { 'მწვანე': 'зелёный', 'უფრო': 'больше', 'მომწონს': 'мне нравится' } },
    { who: 'cat', frame: 2, tat: 13934403, ka: 'ქვიშა არ მომწონს.', ru: 'Я не люблю песок.', gloss: { 'ქვიშა': 'песок', 'არ': 'не', 'მომწონს': 'мне нравится' } },
    { who: 'nino', frame: 2, ka: 'რა მოგწონს?', ru: 'А что тебе нравится?', gloss: { 'რა': 'что', 'მოგწონს': 'тебе нравится' } },
    { who: 'cat', frame: 3, ka: 'თევზი!', ru: 'Рыба!', gloss: { 'თევზი': 'рыба' } },
    { who: 'nino', frame: 3, ka: 'კატას თევზი მოსწონს.', ru: 'Коту нравится рыба.', gloss: { 'კატას': 'коту', 'თევზი': 'рыба', 'მოსწონს': 'ему нравится' } },
  ],
}

/** История Б «Вечером в городе» (урок 5, ступень 2: без перевода, перевод — долгим нажатием). ⚑ */
const EVENING: StoryDef = {
  id: 'evening', title: 'Вечером в городе', place: 'street', css: STORY_CSS, frames: FRAMES.evening,
  lines: [
    { who: 'bombora', frame: 0, ka: 'ეს ქალაქი მომწონს.', ru: 'Мне нравится этот город.' },
    { who: 'nino', frame: 0, tat: 13939752, ka: 'ძალიან მომწონს.', ru: 'Мне очень нравится.' },
    { who: 'nino', frame: 1, tat: 13934403, ka: 'ქვიშა არ მომწონს.', ru: 'Я не люблю песок.' },
    { who: 'bombora', frame: 1, tat: 7700811, ka: 'ბინდი მომწონს.', ru: 'Мне нравятся сумерки.' },
    { who: 'bombora', frame: 2, ka: 'ეს ფილმი მომწონს.', ru: 'Мне нравится этот фильм.' },
    { who: 'nino', frame: 3, ka: 'მოგეწონა?', ru: 'Тебе понравилось?' },
    { who: 'bombora', frame: 3, ka: 'მომეწონა.', ru: 'Понравилось.' },
    { who: 'nino', frame: 3, ka: 'არ მომეწონა.', ru: 'А мне не понравилось.' },
  ],
}

/** История В «Что тебе нужно?» (урок 7, ступень 3: картинки и голос). ⚑ */
const NEED: StoryDef = {
  id: 'need', title: 'Что тебе нужно?', place: 'rain', css: STORY_CSS, frames: FRAMES.need,
  lines: [
    { who: 'nino', frame: 0, tat: 10849163, ka: 'რა გჭირდება?', ru: 'Что тебе нужно?' },
    { who: 'bombora', frame: 0, tat: 13877586, ka: 'შაქარი მჭირდება.', ru: 'Мне нужен сахар.' },
    { who: 'bombora', frame: 1, tat: 8450252, ka: 'მე მჭირდება მზე.', ru: 'Мне нужно солнце.' },
    { who: 'bombora', frame: 1, ka: 'ქოლგა მჭირდება.', ru: 'Мне нужен зонт.' },
    { who: 'nino', frame: 2, tat: 13191817, ka: 'რა სჭირდება მას?', ru: 'А что нужно ему?' },
    { who: 'cat', frame: 2, ka: 'თევზი!', ru: 'Рыба!' },
    { who: 'nino', frame: 2, ka: 'კატას თევზი უყვარს.', ru: 'Кот любит рыбу.' },
    { who: 'bombora', frame: 3, ka: 'ფული მჭირდება.', ru: 'Мне нужны деньги.' },
    { who: 'nino', frame: 3, tat: 13042292, ka: 'დახმარება მჭირდება.', ru: 'А мне нужна помощь.' },
    { who: 'nino', frame: 3, tat: 8090995, ka: 'დრო ფულია.', ru: 'Время — деньги.' },
  ],
}

/** История Г «Бомбора простыл» (урок 9, ступень 4: кадры по порядку). ⚑ */
const SICK: StoryDef = {
  id: 'sick', title: 'Бомбора простыл', place: 'kitchen', css: STORY_CSS, frames: FRAMES.sick,
  lines: [
    { who: 'bombora', frame: 0, ka: 'თავი მტკივა.', ru: 'У меня болит голова.' },
    { who: 'bombora', frame: 0, tat: 13042292, ka: 'დახმარება მჭირდება.', ru: 'Мне нужна помощь.' },
    { who: 'nino', frame: 1, tat: 10849163, ka: 'რა გჭირდება?', ru: 'Что тебе нужно?' },
    { who: 'bombora', frame: 1, ka: 'ექიმი მჭირდება.', ru: 'Мне нужен врач.' },
    { who: 'nino', frame: 2, ka: 'წამალი მჭირდება.', ru: 'Мне нужно лекарство.' },
    { who: 'bombora', frame: 3, tat: 8457349, ka: 'მე ეს არ მაინტერესებს!', ru: 'Мне это не интересно!' },
    { who: 'bombora', frame: 4, ka: 'ეს ფილმი მომწონს.', ru: 'А этот фильм мне нравится.' },
    { who: 'bombora', frame: 4, ka: 'დრო მჭირდება.', ru: 'Мне нужно время.' },
  ],
}

/** История Д «Что ты забыл?» (урок 12, ступень 5: голосовое). ⚑ */
const FORGOT: StoryDef = {
  id: 'forgot', title: 'Что ты забыл?', place: 'rain', css: STORY_CSS, frames: FRAMES.forgot,
  lines: [
    { who: 'nino', frame: 0, tat: 8491334, ka: 'პასპორტი არ დაგავიწყდეთ.', ru: 'Не забудьте паспорт.' },
    { who: 'bombora', frame: 0, ka: 'არ დამავიწყდება.', ru: 'Не забуду.' },
    { who: 'bombora', frame: 1, ka: 'გასაღები დამავიწყდა.', ru: 'Я забыл ключ.' },
    { who: 'nino', frame: 1, tat: 13934552, ka: 'ვის აქვს გასაღები?', ru: 'У кого ключ?' },
    { who: 'cat', frame: 1, tat: 8467824, ka: 'მე!', ru: 'У меня!' },
    { who: 'bombora', frame: 2, ka: 'ქოლგა დამავიწყდა.', ru: 'Я забыл зонт.' },
    { who: 'nino', frame: 3, tat: 10482178, ka: 'ფული დაგავიწყდა?', ru: 'Ты забыл деньги?' },
    { who: 'bombora', frame: 3, ka: 'არ მახსოვს.', ru: 'Не помню.' },
    { who: 'bombora', frame: 3, tat: 8480119, ka: 'ფული გაქრა.', ru: 'Деньги пропали.' },
    { who: 'nino', frame: 4, tat: 6365624, ka: 'გახსოვს?', ru: 'Помнишь?' },
    { who: 'bombora', frame: 4, tat: 8467536, ka: 'მე კარგად მახსოვს ის დღე.', ru: 'Я хорошо помню тот день.' },
  ],
}

/** История Е «Что тебе нравится?» (урок 15, ступень 5 — первый вопрос финала). ⚑ */
const TALK: StoryDef = {
  id: 'talk', title: 'Что тебе нравится?', place: 'cafe', css: STORY_CSS, frames: FRAMES.talk,
  lines: [
    { who: 'nino', frame: 0, ka: 'რა მოგწონს?', ru: 'Что тебе нравится?' },
    { who: 'bombora', frame: 0, tat: 7700811, ka: 'ბინდი მომწონს.', ru: 'Мне нравятся сумерки.' },
    { who: 'bombora', frame: 0, tat: 13934403, ka: 'ქვიშა არ მომწონს.', ru: 'Песок не люблю.' },
    { who: 'nino', frame: 1, ka: 'საქართველო მოგწონს?', ru: 'Тебе нравится Грузия?' },
    { who: 'bombora', frame: 1, tat: 13939752, ka: 'ძალიან მომწონს.', ru: 'Очень нравится.' },
    { who: 'nino', frame: 2, tat: 10849163, ka: 'რა გჭირდება?', ru: 'Что тебе нужно?' },
    { who: 'bombora', frame: 2, ka: 'დრო მჭირდება.', ru: 'Мне нужно время.' },
    { who: 'nino', frame: 3, tat: 9008563, ka: 'არ დაგავიწყდეს!', ru: 'Не забудь!' },
    { who: 'bombora', frame: 3, ka: 'არ დამავიწყდება.', ru: 'Не забуду.' },
  ],
}

export const STORIES: StoryDef[] = [SHOP, EVENING, NEED, SICK, FORGOT, TALK]
export const STORY = { shop: SHOP, evening: EVENING, need: NEED, sick: SICK, forgot: FORGOT, talk: TALK }

// варианты пишутся верным первым; rot сдвигает их по кругу, чтобы верный стоял на разных местах,
// и меняет ключи картинок на сами картинки (SVG)
const rot = (q0: StoryQ, k: number): StoryQ => {
  const q = { ...q0, icons: q0.icons?.map((c) => QPICS[c]) }
  const n = q.options.length, at = (i: number) => (i + k) % n, idx = [...Array(n).keys()].map((i) => (i - k + n * 2) % n)
  return { ...q, options: idx.map((i) => q.options[i]), icons: q.icons && idx.map((i) => q.icons![i]), who: q.who && idx.map((i) => q.who![i]), right: at(q.right) }
}
// Вопросы по ступеням; line — реплика (с нуля), которая отвечает. Картинки вариантов — ключи картинок модуля (art.ts).
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  shop: {
    1: [
      rot({ ask: 'Что понравилось Бомборе?', options: ['часы', 'песок', 'зонт'], icons: ['watch', 'sand', 'umbrella'], right: 0, line: 2 }, 1),
      rot({ ask: 'Какой цвет больше нравится Нино?', options: ['зелёный', 'красный', 'синий'], icons: ['green', 'red', 'blue'], right: 0, line: 3 }, 2),
      rot({ ask: 'Что не нравится коту?', options: ['песок', 'рыба', 'часы'], icons: ['sand', 'fish', 'watch'], right: 0, line: 4 }, 0),
    ],
  },
  evening: {
    2: [
      rot({ ask: 'Что не нравится Нино у моря?', options: ['песок', 'море', 'закат'], icons: ['sand', 'sea', 'dusk'], right: 0, line: 2 }, 1),
      rot({ ask: 'Что нравится Бомборе у моря?', options: ['сумерки', 'песок', 'рыба'], icons: ['dusk', 'sand', 'fish'], right: 0, line: 3 }, 2),
      rot({ ask: 'Понравился фильм Нино?', options: ['нет', 'да', 'она не сказала'], icons: ['no_lt', 'yes_lt', 'ask_like'], right: 0, line: 7 }, 0),
    ],
  },
  need: {
    3: [
      rot({ ask: 'Что сначала нужно Бомборе?', options: ['сахар', 'рыба', 'деньги'], icons: ['sugar', 'fish', 'money'], right: 0, line: 1 }, 2),
      rot({ ask: 'Что нужно коту?', options: ['рыба', 'сахар', 'солнце'], icons: ['fish', 'sugar', 'sun'], right: 0, line: 5 }, 0),
      rot({ ask: 'Кто сказал: «мне нужна помощь»?', options: ['Нино', 'Бомбора', 'кот'], who: ['nino', 'bombora', 'cat'], right: 0, line: 8 }, 1),
    ],
  },
  sick: {
    4: [
      rot({ ask: 'Кто нужен Бомборе?', options: ['врач', 'кот', 'Нино'], icons: ['doctor', 'he', 'nino'], right: 0, line: 3 }, 1),
      rot({ ask: 'Что Бомборе неинтересно?', options: ['книга', 'фильм', 'лекарство'], icons: ['nointerest', 'film', 'pill_lt'], right: 0, line: 5 }, 2),
    ],
  },
  forgot: {
    5: [
      rot({ ask: 'Что Бомбора забыл дома?', options: ['ключ', 'паспорт', 'сахар'], icons: ['key', 'passport', 'sugar'], right: 0, line: 2 }, 1),
      rot({ ask: 'У кого был ключ?', options: ['у кота', 'у Нино', 'у Бомборы'], icons: ['he', 'nino', 'you'], right: 0, line: 4 }, 2),
      rot({ ask: 'Что Бомбора забыл на остановке?', options: ['зонт', 'ключ', 'адрес'], icons: ['umbrella', 'key', 'envelope'], right: 0, line: 5 }, 0),
      rot({ ask: 'Что Бомбора хорошо помнит?', options: ['тот день', 'имя', 'адрес'], icons: ['day_photo', 'nametag', 'envelope'], right: 0, line: 10 }, 1),
    ],
  },
  talk: {
    5: [
      rot({ ask: 'Что не нравится Бомборе?', options: ['песок', 'сумерки', 'Грузия'], icons: ['sand', 'dusk', 'cityv'], right: 0, line: 2 }, 2),
      rot({ ask: 'Что нужно Бомборе?', options: ['время', 'деньги', 'сахар'], icons: ['hourglass', 'money', 'sugar'], right: 0, line: 6 }, 0),
      rot({ ask: 'Что обещает Бомбора?', options: ['не забыть', 'купить сахар', 'позвонить'], icons: ['promise', 'sugar', 'need_you'], right: 0, line: 8 }, 1),
    ],
  },
}
