// «Истории на слух» модуля «Потому что и чтобы» (план B1, разделы 4.3 и 13): только данные. Их играет storyListen,
// читает экзамен «Рубеж B1» (b1/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs if-why --story all
// Тексты — копией из таблицы 17.9 плана, material.json соседних модулей и цитат Tatoeba (tat). Реплика с пометкой ⚑ собрана
// из двух проверенных кусков (список — material.json, compose). Кадры (живые сцены, кукла Бомборы) — в storyArt.ts. Бомбора — он.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { ART } from './art'

/** История 1 «Кот и сыр» (урок 2, ступень 1: комикс с переводом). */
const CHEESE: StoryDef = {
  id: 'cheese', title: 'Кот и сыр', place: 'kitchen', css: STORY_CSS, frames: FRAMES.cheese,
  lines: [
    { who: 'nino', frame: 0, ka: 'კატამ ყველი შეჭამა.', ru: 'Кот съел сыр.', gloss: { 'კატამ': 'кот', 'ყველი': 'сыр', 'შეჭამა': 'съел' } },
    { who: 'bombora', frame: 0, ka: 'რატომ?', ru: 'Почему?', gloss: { 'რატომ': 'почему' } },
    // ⚑ იმიტომ, რომ + მშია
    { who: 'cat', frame: 1, ka: 'იმიტომ, რომ მშია.', ru: 'Потому что я голоден.', gloss: { 'იმიტომ': 'потому', 'რომ': 'что', 'მშია': 'я голоден' } },
    { who: 'nino', frame: 2, tat: 8488799, ka: 'რძე გინდა?', ru: 'Хочешь молока?', gloss: { 'რძე': 'молоко', 'გინდა': 'ты хочешь' } },
    { who: 'cat', frame: 2, tat: 8463687, ka: 'რა თქმა უნდა.', ru: 'Конечно.', gloss: { 'რა': 'что', 'თქმა': 'сказать', 'უნდა': 'надо' } },
    { who: 'bombora', frame: 3, tat: 9547971, ka: 'მე მშია!', ru: 'Я голоден!', gloss: { 'მე': 'я', 'მშია': 'голоден' } },
    { who: 'nino', frame: 4, ka: 'ჩაი გინდა?', ru: 'Хочешь чаю?', gloss: { 'ჩაი': 'чай', 'გინდა': 'ты хочешь' } },
    { who: 'bombora', frame: 4, ka: 'კი, მადლობა.', ru: 'Да, спасибо.', gloss: { 'კი': 'да', 'მადლობა': 'спасибо' } },
    { who: 'cat', frame: 4, ka: 'კატას თევზი უყვარს.', ru: 'Коты любят рыбу.', gloss: { 'კატას': 'кот(у)', 'თევზი': 'рыба', 'უყვარს': 'любит' } },
  ],
}

/** История 2 «Холодный день» (урок 5, ступень 2: без перевода, перевод — долгим нажатием). */
const COLD: StoryDef = {
  id: 'cold', title: 'Холодный день', place: 'kitchen', css: STORY_CSS, frames: FRAMES.cold,
  lines: [
    { who: 'nino', frame: 0, ka: 'დღეს ცივა, ამიტომ სახლში ვართ.', ru: 'Сегодня холодно, поэтому мы дома.' },
    { who: 'bombora', frame: 0, ka: 'მცივა.', ru: 'Мне холодно.' },
    { who: 'nino', frame: 1, ka: 'ფანჯარა დახურე.', ru: 'Закрой окно.' },
    { who: 'cat', frame: 1, ka: 'რატომ?', ru: 'Почему?' },
    // ⚑ იმიტომ, რომ + მცივა
    { who: 'bombora', frame: 1, ka: 'იმიტომ, რომ მცივა.', ru: 'Потому что мне холодно.' },
    { who: 'nino', frame: 2, ka: 'ჩაი გინდა?', ru: 'Хочешь чаю?' },
    { who: 'bombora', frame: 2, ka: 'კი, მადლობა.', ru: 'Да, спасибо.' },
    { who: 'nino', frame: 3, tat: 8488799, ka: 'რძე გინდა?', ru: 'Хочешь молока?' },
    { who: 'cat', frame: 3, tat: 8463687, ka: 'რა თქმა უნდა.', ru: 'Конечно.' },
  ],
}

/** История 3 «Зачем?» (урок 7, ступень 3). */
const LEARN: StoryDef = {
  id: 'learn', title: 'Зачем?', place: 'kitchen', css: STORY_CSS, frames: FRAMES.learn,
  lines: [
    { who: 'bombora', frame: 0, ka: 'ვიყიდე ქართული წიგნი, რომ ვისწავლო.', ru: 'Я купил грузинскую книгу, чтобы учиться.' },
    { who: 'cat', frame: 0, ka: 'რატომ?', ru: 'Почему?' },
    { who: 'bombora', frame: 1, ka: 'ქართულს ვსწავლობ, რომ ქართველებს ვესაუბრო.', ru: 'Я учу грузинский, чтобы говорить с грузинами.' },
    { who: 'cat', frame: 1, tat: 7750162, ka: 'ქართული იცი?', ru: 'Ты знаешь грузинский?' },
    { who: 'bombora', frame: 1, ka: 'არა.', ru: 'Нет.' },
    { who: 'bombora', frame: 2, ka: 'ადრე დავწექი, რომ ადრე ავდგე.', ru: 'Я рано лёг, чтобы рано встать.' },
    { who: 'nino', frame: 3, ka: 'მოვედი, რომ გნახო.', ru: 'Я пришла, чтобы тебя увидеть.' },
    { who: 'bombora', frame: 3, ka: 'მიხარია შენი დანახვა.', ru: 'Рад тебя видеть.' },
    { who: 'nino', frame: 4, ka: 'ფანჯარა გავაღე, რომ ჰაერი შემოვიდეს.', ru: 'Я открыла окно, чтобы зашёл воздух.' },
    { who: 'cat', frame: 4, ka: 'მცივა!', ru: 'Мне холодно!' },
  ],
}

/** История 4 «Куртка» (урок 9 — ступень 4, урок 15 — ступень 5). */
const JACKET: StoryDef = {
  id: 'jacket', title: 'Куртка', place: 'street', css: STORY_CSS, frames: FRAMES.jacket,
  lines: [
    { who: 'bombora', frame: 0, ka: 'მცივა.', ru: 'Мне холодно.' },
    { who: 'nino', frame: 0, ka: 'ცივა, ქურთუკი ჩაიცვი.', ru: 'Холодно, надень куртку.' },
    { who: 'bombora', frame: 1, ka: 'ხვალ ქალაქში წავალ, რომ ქურთუკი ვიყიდო.', ru: 'Завтра поеду в город, чтобы купить куртку.' },
    { who: 'cat', frame: 1, tat: 8464108, ka: 'რატომაც არა?', ru: 'Почему бы и нет?' },
    { who: 'nino', frame: 2, ka: 'რატომ მოხვედი?', ru: 'Почему ты приехал?' },
    // ⚑ იმიტომ, რომ + მცივა
    { who: 'bombora', frame: 2, ka: 'იმიტომ, რომ მცივა.', ru: 'Потому что мне холодно.' },
    { who: 'nino', frame: 3, ka: 'ეს მომწონს.', ru: 'Мне это нравится.' },
    { who: 'bombora', frame: 3, ka: 'მართალი ხარ.', ru: 'Ты права.' },
    { who: 'bombora', frame: 4, ka: 'კარგად ვარ.', ru: 'Мне хорошо.' },
    { who: 'cat', frame: 4, tat: 9547971, ka: 'მე მშია!', ru: 'Я голоден!' },
  ],
}

/** История 5 «Кто съел ужин?» (урок 12, ступень 5: голосовое без текста). */
const DINNER: StoryDef = {
  id: 'dinner', title: 'Кто съел ужин?', place: 'kitchen', css: STORY_CSS, frames: FRAMES.dinner,
  lines: [
    { who: 'bombora', frame: 0, ka: 'ვახშამს ვამზადებდი.', ru: 'Я готовил ужин.' },
    // ⚑ მგონი + კატამ ყველი შეჭამა
    { who: 'bombora', frame: 1, ka: 'მგონი, კატამ ყველი შეჭამა.', ru: 'По-моему, кот съел сыр.' },
    { who: 'cat', frame: 1, ka: 'არ ვეთანხმები!', ru: 'Не согласен!' },
    // ⚑ ვიცი, რომ + კატამ ყველი შეჭამა
    { who: 'nino', frame: 2, ka: 'ვიცი, რომ კატამ ყველი შეჭამა.', ru: 'Я знаю, что кот съел сыр.' },
    // ⚑ კი, მაგრამ + მე მშია
    { who: 'cat', frame: 2, ka: 'კი, მაგრამ მე მშია!', ru: 'Да, но я голоден!' },
    { who: 'cat', frame: 3, tat: 12293379, ka: 'ქათამი შევჭამე, რომელიც მაცივარში იყო.', ru: 'Я съел курицу, которая была в холодильнике.' },
    { who: 'bombora', frame: 3, ka: 'რატომ?', ru: 'Почему?' },
    // ⚑ იმიტომ, რომ + გემრიელია
    { who: 'cat', frame: 3, ka: 'იმიტომ, რომ გემრიელია.', ru: 'Потому что вкусно.' },
    { who: 'nino', frame: 4, ka: 'კატას თევზი უყვარს.', ru: 'Коты любят рыбу.' },
    { who: 'cat', frame: 4, ka: 'მართალი ხარ!', ru: 'Ты права!' },
    { who: 'bombora', frame: 4, ka: 'ყველაფერი კარგად იქნება.', ru: 'Всё будет хорошо.' },
  ],
}

export const STORIES: StoryDef[] = [CHEESE, COLD, LEARN, JACKET, DINNER]
export const STORY: Record<'cheese' | 'cold' | 'learn' | 'jacket' | 'dinner', StoryDef> = { cheese: CHEESE, cold: COLD, learn: LEARN, jacket: JACKET, dinner: DINNER }

const p = (k: string) => ART[k]
// варианты пишутся верным первым; rot сдвигает их по кругу, чтобы верный стоял на разных местах
const rot = (q: StoryQ, k: number): StoryQ => {
  const n = q.options.length, at = (i: number) => (i + k) % n, idx = [...Array(n).keys()].map((i) => (i - k + n * 2) % n)
  return { ...q, options: idx.map((i) => q.options[i]), icons: q.icons && idx.map((i) => q.icons![i]), who: q.who && idx.map((i) => q.who![i]), right: at(q.right) }
}
// Вопросы по ступеням; line — реплика (с нуля), которая отвечает. Картинки в одном вопросе все разные.
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  cheese: {
    1: [
      rot({ ask: 'Кто съел сыр?', options: ['кот', 'Бомбора', 'Нино'], who: ['cat', 'bombora', 'nino'], right: 0, line: 0 }, 1),
      rot({ ask: 'Почему кот съел сыр?', options: ['он голоден', 'ему холодно', 'он устал'], icons: [p('f_hungry'), p('f_cold'), p('f_tired')], right: 0, line: 2 }, 0),
      rot({ ask: 'Что Нино предложила коту?', options: ['молоко', 'чай', 'хачапури'], icons: [p('milk'), p('tea'), p('khach')], right: 0, line: 3 }, 2),
      rot({ ask: 'Что любят коты?', options: ['рыбу', 'сыр', 'хлеб'], icons: [p('cat_fish'), p('plate_full'), p('bread')], right: 0, line: 8 }, 1),
    ],
  },
  cold: {
    2: [
      rot({ ask: 'Почему все дома?', options: ['холодно', 'жарко', 'идёт дождь'], icons: [p('out_cold'), p('out_hot'), p('rain')], right: 0, line: 0 }, 2),
      rot({ ask: 'Что Нино просит закрыть?', options: ['окно', 'дверь', 'холодильник'], icons: [p('win_close'), p('door_open'), p('fridge')], right: 0, line: 2 }, 0),
      rot({ ask: 'Почему Бомбора закрывает окно?', options: ['ему холодно', 'он устал', 'он голоден'], icons: [p('f_cold'), p('f_tired'), p('f_hungry')], right: 0, line: 4 }, 1),
      rot({ ask: 'Что получил кот?', options: ['молоко', 'чай', 'воду'], icons: [p('milk'), p('tea'), p('water')], right: 0, line: 7 }, 2),
    ],
  },
  learn: {
    3: [
      rot({ ask: 'Зачем Бомбора купил книгу?', options: ['чтобы учиться', 'чтобы рано встать', 'чтобы позвонить'], icons: [p('ka_book'), p('early'), p('call')], right: 0, line: 0 }, 1),
      rot({ ask: 'Зачем Бомбора учит грузинский?', options: ['чтобы говорить с грузинами', 'чтобы купить куртку', 'чтобы увидеть бабушку'], icons: [p('talk'), p('shop_jacket'), p('grandma')], right: 0, line: 2 }, 2),
      rot({ ask: 'Бомбора уже знает грузинский?', options: ['нет', 'да', 'немного'], right: 0, line: 4 }, 0),
      rot({ ask: 'Зачем Нино открыла окно?', options: ['чтобы зашёл воздух', 'потому что жарко', 'чтобы позвать кота'], icons: [p('air'), p('out_hot'), p('surprise_cat')], right: 0, line: 8 }, 1),
    ],
  },
  jacket: {
    4: [
      rot({ ask: 'Зачем Бомбора поедет в город?', options: ['купить куртку', 'увидеть Нино', 'учить грузинский'], icons: [p('shop_jacket'), p('came_see'), p('ka_book')], right: 0, line: 2 }, 0),
      rot({ ask: 'Что ответил кот?', options: ['почему бы и нет', 'всё равно', 'конечно'], icons: [p('whynot'), p('stubborn'), p('ofcourse')], right: 0, line: 3 }, 2),
      rot({ ask: 'Почему Бомбора приехал?', options: ['ему холодно', 'ему жарко', 'он голоден'], icons: [p('f_cold'), p('f_hot'), p('f_hungry')], right: 0, line: 5 }, 1),
    ],
    5: [
      rot({ ask: 'Кто сказал «надень куртку»?', options: ['Нино', 'Бомбора', 'кот'], who: ['nino', 'bombora', 'cat'], right: 0, line: 1 }, 1),
      rot({ ask: 'Кто спросил «почему ты приехал?»', options: ['Нино', 'кот', 'Бомбора'], who: ['nino', 'cat', 'bombora'], right: 0, line: 4 }, 2),
      rot({ ask: 'Что сказал Бомбора, когда Нино понравилась куртка?', options: ['ты права', 'не согласен', 'всё равно'], icons: [p('agree'), p('disagree'), p('stubborn')], right: 0, line: 7 }, 0),
      rot({ ask: 'Кто голоден в конце?', options: ['кот', 'Бомбора', 'Нино'], who: ['cat', 'bombora', 'nino'], right: 0, line: 9 }, 2),
    ],
  },
  dinner: {
    5: [
      rot({ ask: 'Что делал Бомбора?', options: ['готовил ужин', 'спал', 'учил грузинский'], icons: [p('cook'), p('pillow'), p('ka_book')], right: 0, line: 0 }, 1),
      rot({ ask: 'Что думает Бомбора?', options: ['кот съел сыр', 'Нино съела сыр', 'сыр в холодильнике'], right: 0, line: 1 }, 2),
      rot({ ask: 'Что ещё съел кот?', options: ['курицу из холодильника', 'рыбу', 'хачапури'], icons: [p('fridge_empty'), p('cat_fish'), p('khach')], right: 0, line: 5 }, 0),
      rot({ ask: 'Почему кот всё съел?', options: ['потому что вкусно', 'потому что холодно', 'потому что устал'], icons: [p('yum'), p('f_cold'), p('f_tired')], right: 0, line: 7 }, 1),
    ],
  },
}
