// «Истории на слух» модуля «Для кого» (план B1, разделы 4.3 и 10): только данные. Их играет storyListen,
// читает экзамен «Рубеж B1» (b1/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs like-gift --story all
// Тексты — копией из таблицы 17.6 плана и соседних модулей (material.json рядом). Реплика без номера Tatoeba (tat)
// собрана из материала — она ⚑ (составная, список — material.json, compose). Кадры — storyArt.ts. Бомбора — он.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { ART } from './art'

/** История 1 «Список подарков» (урок 2, ступень 1: комикс с переводом). Кот выясняет, кому какой подарок. */
const LIST: StoryDef = {
  id: 'list', title: 'Список подарков', place: 'kitchen', css: STORY_CSS, frames: FRAMES.list,
  lines: [
    { who: 'cat', frame: 0, ka: 'ეს ვისთვის?', ru: 'Это для кого?', gloss: { 'ეს': 'это', 'ვისთვის': 'для кого' } },
    { who: 'cat', frame: 0, ka: 'ჩემთვის?', ru: 'Для меня?', gloss: { 'ჩემთვის': 'для меня' } },
    { who: 'bombora', frame: 1, ka: 'არა, დედისთვის.', ru: 'Нет, для мамы.', gloss: { 'არა': 'нет', 'დედისთვის': 'для мамы' } },
    { who: 'bombora', frame: 1, ka: 'დედას ყვავილები ვუყიდე.', ru: 'Я купил маме цветы.', gloss: { 'დედას': 'маме', 'ყვავილები': 'цветы', 'ვუყიდე': 'я купил (ей)' } },
    { who: 'cat', frame: 2, ka: 'ნინოსთვის?', ru: 'Для Нино?', gloss: { 'ნინოსთვის': 'для Нино' } },
    { who: 'bombora', frame: 2, ka: 'ნინოსთვის ტორტი ვიყიდე.', ru: 'Для Нино я купил торт.', gloss: { 'ნინოსთვის': 'для Нино', 'ტორტი': 'торт', 'ვიყიდე': 'я купил' } },
    { who: 'cat', frame: 3, ka: 'და ჩემთვის?', ru: 'А для меня?', gloss: { 'და': 'а, и', 'ჩემთვის': 'для меня' } },
    { who: 'bombora', frame: 3, ka: 'ეს შენთვისაა!', ru: 'Это для тебя!', gloss: { 'ეს': 'это', 'შენთვისაა': 'для тебя' } },
    { who: 'bombora', frame: 3, tat: 11719977, ka: 'გთხოვ მიიღე ეს პატარა საჩუქარი.', ru: 'Прими, пожалуйста, этот маленький подарок.', gloss: { 'გთხოვ': 'пожалуйста', 'მიიღე': 'прими', 'ეს': 'этот', 'პატარა': 'маленький', 'საჩუქარი': 'подарок' } },
  ],
}

/** История 2 «Утро» (урок 5, ступень 2: без перевода, перевод — долгим нажатием). Себе — завтрак, маме — письмо и подарок. */
const MORNING: StoryDef = {
  id: 'morning', title: 'Утро', place: 'kitchen', css: STORY_CSS, frames: FRAMES.morning,
  lines: [
    { who: 'bombora', frame: 0, ka: 'საუზმეს ვიკეთებ.', ru: 'Я делаю себе завтрак.' },
    { who: 'cat', frame: 0, ka: 'ჩემთვის?', ru: 'Для меня?' },
    { who: 'bombora', frame: 0, ka: 'არა, ჩემთვის.', ru: 'Нет, для себя.' },
    { who: 'bombora', frame: 1, ka: 'დედას ვუწერ წერილს.', ru: 'Я пишу маме письмо.' },
    { who: 'cat', frame: 1, ka: 'ვისთვის?', ru: 'Для кого?' },
    { who: 'bombora', frame: 1, ka: 'დედისთვის.', ru: 'Для мамы.' },
    { who: 'bombora', frame: 2, ka: 'მას ვუკეთებ საჩუქარს.', ru: 'Я делаю ей подарок.' },
    { who: 'cat', frame: 3, ka: 'ეს ჩემთვის?', ru: 'Это для меня?' },
    { who: 'bombora', frame: 3, ka: 'არა, დედისთვის!', ru: 'Нет, для мамы!' },
  ],
}

/** История 3 «Подарки под ёлкой» (урок 7 — ступень 3, урок 15 — ступень 5). Нино и Бомбора дарят друг другу. */
const TREE: StoryDef = {
  id: 'tree', title: 'Подарки под ёлкой', place: 'kitchen', css: STORY_CSS, frames: FRAMES.tree,
  lines: [
    { who: 'nino', frame: 0, ka: 'ეს შენთვის.', ru: 'Это тебе.' },
    { who: 'bombora', frame: 0, ka: 'ეს ჩემთვის?', ru: 'Это для меня?' },
    { who: 'nino', frame: 0, ka: 'კი, ეს შენთვისაა.', ru: 'Да, это для тебя.' },
    { who: 'bombora', frame: 1, ka: 'შარფი!', ru: 'Шарф!' },
    { who: 'bombora', frame: 1, ka: 'მადლობა!', ru: 'Спасибо!' },
    { who: 'nino', frame: 2, tat: 8090891, ka: 'მამამ მიყიდა მე წიგნი.', ru: 'Папа купил мне книгу.' },
    { who: 'nino', frame: 2, ka: 'და ჩემთვის?', ru: 'А для меня?' },
    { who: 'bombora', frame: 3, ka: 'შენ საჩუქარი გიყიდე.', ru: 'Я купил тебе подарок.' },
    { who: 'nino', frame: 3, ka: 'მადლობა!', ru: 'Спасибо!' },
    { who: 'bombora', frame: 3, ka: 'გილოცავ!', ru: 'Поздравляю!' },
  ],
}

/** История 4 «Рынок подарков» (урок 9, ступень 4: по кадрам). Кому что купил на базаре. */
const MARKET: StoryDef = {
  id: 'market', title: 'Рынок подарков', place: 'street', css: STORY_CSS, frames: FRAMES.market,
  lines: [
    { who: 'bombora', frame: 0, ka: 'ნინოსთვის წიგნი ვიყიდე.', ru: 'Для Нино я купил книгу.' },
    { who: 'bombora', frame: 1, ka: 'დედას ყვავილები ვუყიდე.', ru: 'Маме я купил цветы.' },
    { who: 'bombora', frame: 2, ka: 'მერე ტორტი ვიყიდე.', ru: 'Потом я купил торт.' },
    { who: 'cat', frame: 2, ka: 'ვისთვის?', ru: 'Для кого?' },
    { who: 'bombora', frame: 2, ka: 'ჩემთვის!', ru: 'Для себя!' },
    { who: 'cat', frame: 3, ka: 'და ჩემთვის?', ru: 'А для меня?' },
    { who: 'bombora', frame: 4, ka: 'შენ საჩუქარი გიყიდე.', ru: 'Я купил тебе подарок.' },
    { who: 'bombora', frame: 4, ka: 'ეს შენთვისაა.', ru: 'Это для тебя.' },
  ],
}

/** История 5 «Кто кому звонил» (урок 12, ступень 5: голосовое без картинок-подсказок). */
const CALLS: StoryDef = {
  id: 'calls', title: 'Кто кому звонил', place: 'kitchen', css: STORY_CSS, frames: FRAMES.calls,
  lines: [
    { who: 'bombora', frame: 0, ka: 'დედას დავურეკე.', ru: 'Я позвонил маме.' },
    { who: 'bombora', frame: 0, tat: 8470207, ka: 'მე თვითონ ვუთხარი მას.', ru: 'Я сам ей сказал.' },
    { who: 'bombora', frame: 1, ka: 'მერე ნინომ დამირეკა.', ru: 'Потом мне позвонила Нино.' },
    { who: 'nino', frame: 1, ka: 'თუ მოხვალ, სადილს გაგიკეთებ.', ru: 'Если придёшь, приготовлю тебе обед.' },
    { who: 'nino', frame: 2, tat: 13298860, ka: 'შეტყობინება გამოგიგზავნე.', ru: 'Я отправила тебе сообщение.' },
    { who: 'bombora', frame: 2, ka: 'ნინომ შეტყობინება გამომიგზავნა.', ru: 'Нино прислала мне сообщение.' },
    { who: 'bombora', frame: 3, ka: 'დედას ვახშამი მოვუმზადე.', ru: 'Я приготовил маме ужин.' },
    { who: 'bombora', frame: 3, ka: 'ნინოსთვის ტორტი ვიყიდე.', ru: 'Для Нино я купил торт.' },
    { who: 'cat', frame: 4, ka: 'და ჩემთვის?', ru: 'А для меня?' },
    { who: 'bombora', frame: 4, ka: 'ეს შენთვისაა!', ru: 'Это для тебя!' },
  ],
}

export const STORIES: StoryDef[] = [LIST, MORNING, TREE, MARKET, CALLS]
export const STORY = { list: LIST, morning: MORNING, tree: TREE, market: MARKET, calls: CALLS }

const p = (k: string) => ART[k]
// варианты пишутся верным первым; rot сдвигает их по кругу, чтобы верный стоял на разных местах
const rot = (q: StoryQ, k: number): StoryQ => {
  const n = q.options.length, at = (i: number) => (i + k) % n, idx = [...Array(n).keys()].map((i) => (i - k + n * 2) % n)
  return { ...q, options: idx.map((i) => q.options[i]), icons: q.icons && idx.map((i) => q.icons![i]), who: q.who && idx.map((i) => q.who![i]), right: at(q.right) }
}
// Вопросы по ступеням: кому что; line — реплика (с нуля), которая отвечает. Картинки в одном вопросе — разные.
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  list: {
    1: [
      rot({ ask: 'Что Бомбора купил маме?', options: ['цветы', 'торт', 'книгу'], icons: [p('flowers'), p('cake'), p('book')], right: 0, line: 3 }, 0),
      rot({ ask: 'Для кого торт?', options: ['для Нино', 'для мамы', 'для кота'], icons: [p('r_nino'), p('r_mom'), p('r_he')], right: 0, line: 5 }, 1),
      rot({ ask: 'Кто спрашивает «а для меня?»', options: ['кот', 'Нино', 'Бомбора'], who: ['cat', 'nino', 'bombora'], right: 0, line: 6 }, 2),
    ],
  },
  morning: {
    2: [
      rot({ ask: 'Для кого завтрак?', options: ['Бомборе, себе', 'коту', 'маме'], icons: [p('r_self'), p('r_he'), p('r_mom')], right: 0, line: 2 }, 1),
      rot({ ask: 'Что Бомбора пишет маме?', options: ['письмо', 'сообщение', 'список'], icons: [p('letter_mom'), p('message'), p('note_self')], right: 0, line: 3 }, 2),
      rot({ ask: 'Кому подарок на столе?', options: ['маме', 'коту', 'Нино'], icons: [p('r_mom'), p('r_he'), p('r_nino')], right: 0, line: 8 }, 0),
    ],
  },
  tree: {
    3: [
      rot({ ask: 'Что Нино подарила Бомборе?', options: ['шарф', 'книгу', 'торт'], icons: [p('scarf'), p('book'), p('cake')], right: 0, line: 3 }, 1),
      rot({ ask: 'Кто купил Нино книгу?', options: ['папа', 'мама', 'Бомбора'], icons: [p('r_dad'), p('r_mom'), p('r_self')], right: 0, line: 5 }, 2),
      rot({ ask: 'Кто сказал «поздравляю»?', options: ['Бомбора', 'Нино', 'кот'], who: ['bombora', 'nino', 'cat'], right: 0, line: 9 }, 0),
    ],
    5: [
      rot({ ask: 'Что было в подарке Нино?', options: ['шарф', 'цветы', 'вино'], icons: [p('scarf'), p('flowers'), p('wine')], right: 0, line: 3 }, 2),
      rot({ ask: 'Что сказал Бомбора про подарок Нино?', options: ['купил ей подарок', 'сделал ей обед', 'отправил письмо'], icons: [p('gift_you'), p('lunch_you'), p('send_you')], right: 0, line: 7 }, 1),
      rot({ ask: 'Кто купил Нино книгу?', options: ['папа', 'Бомбора', 'кот'], icons: [p('r_dad'), p('r_self'), p('r_he')], right: 0, line: 5 }, 0),
    ],
  },
  market: {
    4: [
      rot({ ask: 'Для кого книга?', options: ['для Нино', 'для мамы', 'для себя'], icons: [p('r_nino'), p('r_mom'), p('r_self')], right: 0, line: 0 }, 0),
      rot({ ask: 'Что Бомбора купил маме?', options: ['цветы', 'торт', 'шарф'], icons: [p('flowers'), p('cake'), p('scarf')], right: 0, line: 1 }, 2),
      rot({ ask: 'Для кого торт?', options: ['для себя', 'для кота', 'для мамы'], icons: [p('r_self'), p('r_he'), p('r_mom')], right: 0, line: 4 }, 1),
    ],
  },
  calls: {
    5: [
      rot({ ask: 'Кому Бомбора позвонил сначала?', options: ['маме', 'Нино', 'коту'], icons: [p('r_mom'), p('r_nino'), p('r_he')], right: 0, line: 0 }, 1),
      rot({ ask: 'Что Нино приготовит, если Бомбора придёт?', options: ['обед', 'торт', 'завтрак'], icons: [p('lunch'), p('cake'), p('breakfast')], right: 0, line: 3 }, 0),
      rot({ ask: 'Что Бомбора приготовил маме?', options: ['ужин', 'обед', 'торт'], icons: [p('dinner'), p('lunch'), p('cake')], right: 0, line: 6 }, 2),
    ],
  },
}
