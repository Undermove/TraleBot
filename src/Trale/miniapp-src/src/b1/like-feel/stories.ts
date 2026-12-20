// «Истории на слух» модуля «Как ты?» (план B1, разделы 4.3 и 9): только данные. Их играет storyListen,
// читает экзамен «Рубеж B1» (b1/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs like-feel --story all
// Тексты — копией из таблицы 17.5 плана (material.json рядом) и цитат Tatoeba из её столбца источников (tat).
// Кадры (живые сцены, кукла Бомборы) — в storyArt.ts. Бомбора — он.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { ART } from './art'

/** История 1 «Зимний вечер» (урок 2, ступень 1: комикс с переводом). */
const WINTER: StoryDef = {
  id: 'winter', title: 'Зимний вечер', place: 'kitchen', css: STORY_CSS, frames: FRAMES.winter,
  lines: [
    { who: 'nino', frame: 0, tat: 698756, ka: 'როგორ ხარ?', ru: 'Как ты?', gloss: { 'როგორ': 'как', 'ხარ': 'ты (есть)' } },
    { who: 'bombora', frame: 0, ka: 'ცუდად ვარ.', ru: 'Мне плохо.', gloss: { 'ცუდად': 'плохо', 'ვარ': 'я (есть)' } },
    { who: 'nino', frame: 1, ka: 'გცივა?', ru: 'Тебе холодно?', gloss: { 'გცივა': 'тебе холодно' } },
    { who: 'bombora', frame: 1, ka: 'ძალიან მცივა.', ru: 'Мне очень холодно.', gloss: { 'ძალიან': 'очень', 'მცივა': 'мне холодно' } },
    { who: 'bombora', frame: 1, tat: 13900388, ka: 'აქ ყოველთვის ცივა.', ru: 'Здесь всегда холодно.', gloss: { 'აქ': 'здесь', 'ყოველთვის': 'всегда', 'ცივა': 'холодно' } },
    { who: 'bombora', frame: 1, tat: 502686, ka: 'მცივა. შეიძლება ფანჯარა დავხურო?', ru: 'Мне холодно. Можно я закрою окно?', gloss: { 'მცივა': 'мне холодно', 'შეიძლება': 'можно', 'ფანჯარა': 'окно', 'დავხურო': 'я закрою' } },
    { who: 'nino', frame: 2, ka: 'ფანჯარა დახურე.', ru: 'Закрой окно.', gloss: { 'ფანჯარა': 'окно', 'დახურე': 'закрой' } },
    { who: 'nino', frame: 3, ka: 'ცივა, ქურთუკი ჩაიცვი.', ru: 'Холодно, надень куртку.', gloss: { 'ცივა': 'холодно', 'ქურთუკი': 'куртка', 'ჩაიცვი': 'надень' } },
    { who: 'nino', frame: 4, ka: 'ჩაი გინდა?', ru: 'Хочешь чаю?', gloss: { 'ჩაი': 'чай', 'გინდა': 'ты хочешь' } },
    { who: 'bombora', frame: 4, ka: 'კი, მადლობა.', ru: 'Да, спасибо.', gloss: { 'კი': 'да', 'მადლობა': 'спасибо' } },
  ],
}

/** История 2 «Жаркий день» (урок 5, ступень 2: без перевода, перевод — долгим нажатием). */
const HOT: StoryDef = {
  id: 'hot', title: 'Жаркий день', place: 'yard', css: STORY_CSS, frames: FRAMES.hot,
  lines: [
    { who: 'bombora', frame: 0, tat: 8468176, ka: 'ცხელა.', ru: 'Жарко.' },
    { who: 'nino', frame: 0, ka: 'როგორ ხარ?', ru: 'Как ты?' },
    { who: 'bombora', frame: 0, ka: 'ძალიან მცხელა.', ru: 'Мне очень жарко.' },
    { who: 'bombora', frame: 1, ka: 'აქ ძალიან ცხელა.', ru: 'Здесь очень жарко.' },
    { who: 'nino', frame: 1, ka: 'ფანჯარა გააღე.', ru: 'Открой окно.' },
    { who: 'nino', frame: 2, ka: 'წყალი გინდა?', ru: 'Хочешь воды?' },
    { who: 'bombora', frame: 2, ka: 'კი, მადლობა.', ru: 'Да, спасибо.' },
    { who: 'bombora', frame: 3, tat: 9080799, ka: 'მინდა ნაყინი შევჭამო.', ru: 'Хочу съесть мороженое.' },
    { who: 'bombora', frame: 3, ka: 'კარგად ვარ.', ru: 'Мне хорошо.' },
  ],
}

/** История 3 «Голодный вечер» (урок 7, ступень 3: без перевода, вопросы сложнее). */
const HUNGRY: StoryDef = {
  id: 'hungry', title: 'Голодный вечер', place: 'kitchen', css: STORY_CSS, frames: FRAMES.hungry,
  lines: [
    { who: 'nino', frame: 0, ka: 'როგორ ხარ?', ru: 'Как ты?' },
    { who: 'bombora', frame: 0, tat: 9547971, ka: 'მე მშია!', ru: 'Я голоден!' },
    { who: 'bombora', frame: 0, ka: 'ძალიან მშია.', ru: 'Очень голоден.' },
    { who: 'nino', frame: 1, ka: 'თუ მშიერი ხარ, ჭამე.', ru: 'Если голоден — поешь.' },
    { who: 'cat', frame: 2, tat: 10361951, ka: 'ძაღლი მშიერია.', ru: 'Собака голодная.' },
    { who: 'bombora', frame: 3, tat: 13939817, ka: 'მწყურია.', ru: 'Хочу пить.' },
    { who: 'nino', frame: 3, ka: 'წყალი გინდა?', ru: 'Хочешь воды?' },
    { who: 'bombora', frame: 3, ka: 'კი, მადლობა.', ru: 'Да, спасибо.' },
    { who: 'nino', frame: 4, ka: 'წყალი დალიე.', ru: 'Выпей воды.' },
    { who: 'bombora', frame: 4, ka: 'კარგად ვარ.', ru: 'Мне хорошо.' },
  ],
}

/** История 4 «Тень на стене» (урок 9 — ступень 4, урок 15 — ступень 5). */
const SHADOW: StoryDef = {
  id: 'shadow', title: 'Тень на стене', place: 'kitchen', bed: false, css: STORY_CSS, frames: FRAMES.shadow,
  lines: [
    { who: 'bombora', frame: 0, ka: 'მეძინება.', ru: 'Мне хочется спать.' },
    { who: 'nino', frame: 0, ka: 'დაიძინე.', ru: 'Ложись спать.' },
    { who: 'bombora', frame: 1, ka: 'მეშინია.', ru: 'Мне страшно.' },
    { who: 'nino', frame: 2, tat: 8459940, ka: 'გეშინია?', ru: 'Тебе страшно?' },
    { who: 'nino', frame: 2, ka: 'არ ინერვიულო.', ru: 'Не волнуйся.' },
    { who: 'bombora', frame: 3, ka: 'მეცინება.', ru: 'Мне смешно.' },
    { who: 'bombora', frame: 3, ka: 'არ მეშინია.', ru: 'Мне не страшно.' },
    { who: 'bombora', frame: 4, ka: 'მინდა დავიძინო.', ru: 'Хочу спать.' },
    { who: 'nino', frame: 4, ka: 'ყველაფერი კარგად იქნება.', ru: 'Всё будет хорошо.' },
  ],
}

/** История 5 «Длинный день» (урок 12, ступень 5: голосовое без картинок). */
const LONGDAY: StoryDef = {
  id: 'longday', title: 'Длинный день', place: 'kitchen', css: STORY_CSS, frames: FRAMES.longday,
  lines: [
    { who: 'bombora', frame: 0, tat: 8460232, ka: 'მიხარია შენი დანახვა.', ru: 'Рад тебя видеть.' },
    { who: 'nino', frame: 0, ka: 'როგორ ხარ?', ru: 'Как ты?' },
    { who: 'bombora', frame: 1, tat: 13938292, ka: 'ცოტა დავიღალე.', ru: 'Я немного устал.' },
    { who: 'bombora', frame: 1, tat: 12617409, ka: 'თავი მტკივა.', ru: 'Голова болит.' },
    { who: 'bombora', frame: 1, tat: 8478962, ka: 'მე მომბეზრდა ტელევიზორის ყურება.', ru: 'Мне надоело смотреть телевизор.' },
    { who: 'nino', frame: 2, ka: 'თუ დაიღალე, დაისვენე.', ru: 'Если устал — отдохни.' },
    { who: 'nino', frame: 2, ka: 'ჩაი გინდა?', ru: 'Хочешь чаю?' },
    { who: 'bombora', frame: 2, ka: 'კი, მადლობა.', ru: 'Да, спасибо.' },
    { who: 'bombora', frame: 3, ka: 'მეძინება.', ru: 'Мне хочется спать.' },
    { who: 'nino', frame: 3, ka: 'დაიძინე.', ru: 'Ложись спать.' },
    { who: 'nino', frame: 3, ka: 'ყველაფერი კარგად იქნება.', ru: 'Всё будет хорошо.' },
  ],
}

export const STORIES: StoryDef[] = [WINTER, HOT, HUNGRY, SHADOW, LONGDAY]
export const STORY = { winter: WINTER, hot: HOT, hungry: HUNGRY, shadow: SHADOW, longday: LONGDAY }

const p = (k: string) => ART[k]
// варианты пишутся верным первым; rot сдвигает их по кругу, чтобы верный стоял на разных местах
const rot = (q: StoryQ, k: number): StoryQ => {
  const n = q.options.length, at = (i: number) => (i + k) % n, idx = [...Array(n).keys()].map((i) => (i - k + n * 2) % n)
  return { ...q, options: idx.map((i) => q.options[i]), icons: q.icons && idx.map((i) => q.icons![i]), who: q.who && idx.map((i) => q.who![i]), right: at(q.right) }
}
// Вопросы по ступеням; line — реплика (с нуля), которая отвечает. Картинки в одном вопросе все разные.
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  winter: {
    1: [
      rot({ ask: 'Как Бомбора себя чувствует?', options: ['плохо', 'хорошо', 'ему смешно'], icons: [p('f_bad'), p('f_well'), p('f_laugh')], right: 0, line: 1 }, 1),
      rot({ ask: 'Что Бомбора хочет закрыть?', options: ['окно', 'дверь', 'холодильник'], icons: [p('win_close'), p('door'), p('fridge')], right: 0, line: 5 }, 0),
      rot({ ask: 'Что предложила Нино в конце?', options: ['чай', 'воду', 'мороженое'], icons: [p('tea'), p('water'), p('icecream')], right: 0, line: 8 }, 2),
    ],
  },
  hot: {
    2: [
      rot({ ask: 'Как Бомборе?', options: ['очень жарко', 'очень холодно', 'хочется есть'], icons: [p('f_melt'), p('f_freeze'), p('f_hungry')], right: 0, line: 2 }, 2),
      rot({ ask: 'Что сказала открыть Нино?', options: ['окно', 'холодильник', 'дверь'], icons: [p('win_open'), p('fridge'), p('door')], right: 0, line: 4 }, 1),
      rot({ ask: 'Чего хочет Бомбора в конце?', options: ['мороженое', 'бутерброд', 'чай'], icons: [p('icecream'), p('sandwich'), p('tea')], right: 0, line: 7 }, 0),
    ],
  },
  hungry: {
    3: [
      rot({ ask: 'Что Нино советует голодному Бомборе?', options: ['поесть', 'поспать', 'надеть куртку'], icons: [p('sandwich'), p('bed'), p('jacket')], right: 0, line: 3 }, 1),
      rot({ ask: 'Кто сказал «собака голодная»?', options: ['кот', 'Нино', 'Бомбора'], who: ['cat', 'nino', 'bombora'], right: 0, line: 4 }, 2),
      rot({ ask: 'Чего Бомбора захотел потом?', options: ['пить', 'спать', 'тепла'], icons: [p('f_thirsty'), p('f_sleepy'), p('f_cold')], right: 0, line: 5 }, 0),
    ],
  },
  shadow: {
    4: [
      rot({ ask: 'Почему Бомбора не спит?', options: ['ему страшно', 'ему холодно', 'он голоден'], icons: [p('f_scared'), p('f_cold'), p('f_hungry')], right: 0, line: 2 }, 0),
      rot({ ask: 'Что сказала Нино?', options: ['не волнуйся', 'выпей воды', 'поешь'], right: 0, line: 4 }, 2),
      rot({ ask: 'Каким стал Бомбора, когда увидел кота?', options: ['ему смешно', 'ему страшно', 'ему плохо'], icons: [p('f_laugh'), p('f_scared'), p('f_bad')], right: 0, line: 5 }, 1),
    ],
    5: [
      rot({ ask: 'Чего хотел Бомбора сначала?', options: ['спать', 'есть', 'пить'], icons: [p('f_sleepy'), p('f_hungry'), p('f_thirsty')], right: 0, line: 0 }, 1),
      rot({ ask: 'Кто спросил «тебе страшно?»', options: ['Нино', 'Бомбора', 'кот'], who: ['nino', 'bombora', 'cat'], right: 0, line: 3 }, 0),
      rot({ ask: 'Что пообещала Нино в конце?', options: ['всё будет хорошо', 'будет чай', 'скоро утро'], icons: [p('rainbow'), p('tea'), p('night')], right: 0, line: 8 }, 2),
    ],
  },
  longday: {
    5: [
      rot({ ask: 'Что болит у Бомборы?', options: ['голова', 'живот', 'нога'], icons: [p('tavi'), p('mutseli'), p('pekhi')], right: 0, line: 3 }, 2),
      rot({ ask: 'Что Бомборе надоело?', options: ['смотреть телевизор', 'читать', 'готовить'], icons: [p('tv'), p('read'), p('cook')], right: 0, line: 4 }, 0),
      rot({ ask: 'Что Нино предложила?', options: ['чай', 'воду', 'бутерброд'], icons: [p('tea'), p('water'), p('sandwich')], right: 0, line: 6 }, 1),
      rot({ ask: 'Чего хочет Бомбора в конце?', options: ['спать', 'пить', 'есть'], icons: [p('f_sleepy'), p('f_thirsty'), p('f_hungry')], right: 0, line: 8 }, 2),
    ],
  },
}
