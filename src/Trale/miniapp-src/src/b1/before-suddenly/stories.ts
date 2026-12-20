// «Истории на слух» модуля «И тут вдруг» (план B1, разделы 4.3 и 6.5): только данные. Их играет storyListen,
// читает экзамен «Рубеж B1» и озвучивает скрипт: node scripts/audio/gen-clips.mjs before-suddenly --story all
// Тексты — копией из таблицы 17.2 плана и соседних модулей (material.json рядом). Реплика без номера Tatoeba (tat)
// собрана из материала — она ⚑ (составная). Кадры (живые сцены, кукла Бомборы) — в storyArt.ts. Бомбора — он.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { ART } from './art'

/** История 1 «Тихий вечер» (урок 2, ступень 1: комикс с переводом). ⚑ кроме #7750161 и #8491285. */
const EVENING: StoryDef = {
  id: 'evening', title: 'Тихий вечер', place: 'kitchen', css: STORY_CSS, frames: FRAMES.evening,
  lines: [
    { who: 'bombora', frame: 0, ka: 'გუშინ საღამოს ვახშამს ვამზადებდი.', ru: 'Вчера вечером я готовил ужин.', gloss: { 'გუშინ': 'вчера', 'საღამოს': 'вечером', 'ვახშამს': 'ужин', 'ვამზადებდი': 'я готовил (подолгу)' } },
    { who: 'bombora', frame: 1, ka: 'ტელევიზორს ვუყურებდი.', ru: 'Я смотрел телевизор.', gloss: { 'ტელევიზორს': 'телевизор', 'ვუყურებდი': 'я смотрел (подолгу)' } },
    { who: 'bombora', frame: 2, ka: 'უცებ ტელეფონმა დარეკა.', ru: 'Вдруг зазвонил телефон.', gloss: { 'უცებ': 'вдруг', 'ტელეფონმა': 'телефон', 'დარეკა': 'позвонил (разом)' } },
    { who: 'bombora', frame: 2, ka: 'ნინომ დარეკა.', ru: 'Звонила Нино.', gloss: { 'ნინომ': 'Нино', 'დარეკა': 'позвонила (разом)' } },
    { who: 'nino', frame: 2, tat: 7750161, ka: 'რას აკეთებდი?', ru: 'Что ты делал?', gloss: { 'რას': 'что', 'აკეთებდი': 'ты делал (подолгу)' } },
    { who: 'bombora', frame: 2, ka: 'ვახშამს ვამზადებდი.', ru: 'Готовил ужин.', gloss: { 'ვახშამს': 'ужин', 'ვამზადებდი': 'я готовил (подолгу)' } },
    { who: 'nino', frame: 2, tat: 8491285, ka: 'და რა მერე?', ru: 'И что потом?', gloss: { 'და': 'и', 'რა': 'что', 'მერე': 'потом' } },
    { who: 'bombora', frame: 3, ka: 'მერე ნინო მოვიდა.', ru: 'Потом пришла Нино.', gloss: { 'მერე': 'потом', 'ნინო': 'Нино', 'მოვიდა': 'пришла (разом)' } },
  ],
}

/** История 2 «Снежный вечер» (урок 5, ступень 2: без перевода, перевод — долгим нажатием). ⚑ все. */
const SNOW: StoryDef = {
  id: 'snow', title: 'Снежный вечер', place: 'kitchen', css: STORY_CSS, frames: FRAMES.snow,
  lines: [
    { who: 'nino', frame: 0, ka: 'გუშინ სად იყავი?', ru: 'Где ты был вчера?' },
    { who: 'bombora', frame: 0, ka: 'სახლში ვიყავი.', ru: 'Я был дома.' },
    { who: 'bombora', frame: 1, ka: 'თოვდა.', ru: 'Шёл снег.' },
    { who: 'bombora', frame: 1, ka: 'ძალიან ციოდა.', ru: 'Было очень холодно.' },
    { who: 'bombora', frame: 2, ka: 'წერილს ვწერდი.', ru: 'Я писал письмо.' },
    { who: 'bombora', frame: 2, ka: 'მერე წიგნს ვკითხულობდი.', ru: 'Потом читал книгу.' },
    { who: 'nino', frame: 3, ka: 'მე ტელევიზორს ვუყურებდი.', ru: 'А я смотрела телевизор.' },
    { who: 'bombora', frame: 4, ka: 'მერე მეძინა.', ru: 'Потом я спал.' },
  ],
}

/** История 3 «Дождь» (урок 7 — ступень 3, урок 15 — ступень 5). ⚑ все. */
const RAIN: StoryDef = {
  id: 'rain', title: 'Дождь', place: 'rain', css: STORY_CSS, frames: FRAMES.rain,
  lines: [
    { who: 'bombora', frame: 0, ka: 'გუშინ ქუჩაში მივდიოდი.', ru: 'Вчера я шёл по улице.' },
    { who: 'bombora', frame: 0, ka: 'მზე ანათებდა.', ru: 'Светило солнце.' },
    { who: 'bombora', frame: 1, ka: 'უცებ წვიმა დაიწყო.', ru: 'Вдруг начался дождь.' },
    { who: 'bombora', frame: 1, ka: 'ძალიან ციოდა.', ru: 'Было очень холодно.' },
    { who: 'bombora', frame: 2, ka: 'კაფეში შევედი.', ru: 'Я зашёл в кафе.' },
    { who: 'bombora', frame: 2, ka: 'ჩაი დავლიე.', ru: 'Выпил чаю.' },
    { who: 'bombora', frame: 3, ka: 'უცებ ნინო შემოვიდა.', ru: 'Вдруг вошла Нино.' },
    { who: 'nino', frame: 3, ka: 'რას აკეთებდი?', ru: 'Что ты делал?' },
    { who: 'bombora', frame: 3, ka: 'ქუჩაში მივდიოდი, როცა წვიმა დაიწყო.', ru: 'Я шёл по улице, когда начался дождь.' },
    { who: 'nino', frame: 3, ka: 'გავისეირნოთ?', ru: 'Погуляем?' },
    { who: 'bombora', frame: 3, ka: 'არა, წვიმს.', ru: 'Нет, идёт дождь.' },
  ],
}

/** История 4 «Кот и сыр» (урок 9, ступень 4: по кадрам). ⚑ все. */
const CHEESE: StoryDef = {
  id: 'cheese', title: 'Кот и сыр', place: 'kitchen', css: STORY_CSS, frames: FRAMES.cheese,
  lines: [
    { who: 'bombora', frame: 0, ka: 'გუშინ პური და ყველი ვიყიდე.', ru: 'Вчера я купил хлеб и сыр.' },
    { who: 'bombora', frame: 1, ka: 'სახლში ვახშამს ვამზადებდი.', ru: 'Дома я готовил ужин.' },
    { who: 'bombora', frame: 2, ka: 'უცებ ტელეფონმა დარეკა.', ru: 'Вдруг зазвонил телефон.' },
    { who: 'bombora', frame: 2, ka: 'ნინომ დარეკა.', ru: 'Звонила Нино.' },
    { who: 'bombora', frame: 3, ka: 'კატამ ყველი შეჭამა!', ru: 'Кот съел сыр!' },
    { who: 'bombora', frame: 3, ka: 'ვაშლი ჩამოვარდა.', ru: 'Упало яблоко.' },
    { who: 'bombora', frame: 4, ka: 'მერე ნინო მოვიდა.', ru: 'Потом пришла Нино.' },
    { who: 'bombora', frame: 4, ka: 'ნინომ გაიცინა.', ru: 'Нино засмеялась.' },
    { who: 'bombora', frame: 4, ka: 'კატა გაიქცა.', ru: 'Кот убежал.' },
  ],
}

/** История 5 «Потерянный ключ» (урок 12, ступень 5: голосовое без картинок-подсказок). ⚑ все. */
const KEY: StoryDef = {
  id: 'key', title: 'Потерянный ключ', place: 'cafe', css: STORY_CSS, frames: FRAMES.key,
  lines: [
    { who: 'bombora', frame: 0, ka: 'გუშინ დილით ქუჩაში მივდიოდი.', ru: 'Вчера утром я шёл по улице.' },
    { who: 'bombora', frame: 0, ka: 'ძალიან ციოდა.', ru: 'Было очень холодно.' },
    { who: 'bombora', frame: 1, ka: 'კაფეში შევედი.', ru: 'Я зашёл в кафе.' },
    { who: 'bombora', frame: 1, ka: 'ჩაი დავლიე.', ru: 'Выпил чаю.' },
    { who: 'bombora', frame: 2, ka: 'მერე სახლში მოვედი.', ru: 'Потом пришёл домой.' },
    { who: 'nino', frame: 2, ka: 'რა მოხდა?', ru: 'Что случилось?' },
    { who: 'bombora', frame: 2, ka: 'გასაღები დავკარგე.', ru: 'Я потерял ключ.' },
    { who: 'nino', frame: 3, ka: 'კაფეში იყავი?', ru: 'Ты был в кафе?' },
    { who: 'bombora', frame: 3, ka: 'კი, კაფეში ვიყავი.', ru: 'Да, я был в кафе.' },
    { who: 'bombora', frame: 4, ka: 'მერე კაფეში წავედი.', ru: 'Потом я пошёл в кафе.' },
    { who: 'bombora', frame: 4, ka: 'გასაღები ვიპოვე!', ru: 'Я нашёл ключ!' },
  ],
}

export const STORIES: StoryDef[] = [EVENING, SNOW, RAIN, CHEESE, KEY]
export const STORY = { evening: EVENING, snow: SNOW, rain: RAIN, cheese: CHEESE, key: KEY }

const p = (k: string) => ART[k]
// варианты пишутся верным первым; rot сдвигает их по кругу, чтобы верный стоял на разных местах
const rot = (q: StoryQ, k: number): StoryQ => {
  const n = q.options.length, at = (i: number) => (i + k) % n, idx = [...Array(n).keys()].map((i) => (i - k + n * 2) % n)
  return { ...q, options: idx.map((i) => q.options[i]), icons: q.icons && idx.map((i) => q.icons![i]), who: q.who && idx.map((i) => q.who![i]), right: at(q.right) }
}
// Вопросы по ступеням (раздел 6.5): что шло фоном и что случилось; line — реплика (с нуля), которая отвечает.
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  evening: {
    1: [
      rot({ ask: 'Что делал Бомбора, когда позвонила Нино?', options: ['готовил ужин', 'спал', 'читал'], icons: [p('cook'), p('sleep'), p('read')], right: 0, line: 5 }, 0),
      rot({ ask: 'Кто звонил?', options: ['Нино', 'кот', 'бабушка'], who: ['nino', 'cat', 'old'], right: 0, line: 3 }, 1),
      rot({ ask: 'Что случилось потом?', options: ['пришла Нино', 'пошёл дождь', 'погас свет'], icons: [p('came'), p('rain'), p('light')], right: 0, line: 7 }, 2),
    ],
  },
  snow: {
    2: [
      rot({ ask: 'Какая была погода?', options: ['шёл снег', 'светило солнце', 'шёл дождь'], icons: [p('snow'), p('sun'), p('rain')], right: 0, line: 2 }, 1),
      rot({ ask: 'Что делал Бомбора сначала?', options: ['писал письмо', 'смотрел телевизор', 'готовил ужин'], icons: [p('letter'), p('tv'), p('cook')], right: 0, line: 4 }, 2),
      rot({ ask: 'Кто смотрел телевизор?', options: ['Нино', 'Бомбора', 'кот'], who: ['nino', 'bombora', 'cat'], right: 0, line: 6 }, 0),
    ],
  },
  rain: {
    3: [
      rot({ ask: 'Что делал Бомбора, когда начался дождь?', options: ['шёл по улице', 'пил чай', 'спал'], icons: [p('street'), p('tea'), p('sleep')], right: 0, line: 8 }, 1),
      rot({ ask: 'Куда Бомбора зашёл?', options: ['в кафе', 'домой', 'в автобус'], icons: [p('cafe'), p('came'), p('bus')], right: 0, line: 4 }, 0),
      rot({ ask: 'Кто вдруг вошёл?', options: ['Нино', 'кот', 'мальчик'], who: ['nino', 'cat', 'kid'], right: 0, line: 6 }, 2),
    ],
    5: [
      rot({ ask: 'Какая погода была сначала?', options: ['светило солнце', 'шёл снег', 'было темно'], icons: [p('sun'), p('snow'), p('dark')], right: 0, line: 1 }, 2),
      rot({ ask: 'Что Бомбора выпил?', options: ['чай', 'кофе', 'ничего'], icons: [p('tea'), p('cafe'), p('what')], right: 0, line: 5 }, 1),
      rot({ ask: 'Почему Бомбора не хочет гулять?', options: ['идёт дождь', 'холодно', 'темно'], icons: [p('rain'), p('cold'), p('dark')], right: 0, line: 10 }, 0),
    ],
  },
  cheese: {
    4: [
      rot({ ask: 'Что делал Бомбора, когда позвонила Нино?', options: ['готовил ужин', 'ел', 'читал'], icons: [p('cook'), p('eat'), p('read')], right: 0, line: 1 }, 2),
      rot({ ask: 'Что случилось с сыром?', options: ['кот съел', 'упал', 'Нино съела'], icons: [p('catcheese'), p('apple'), p('nino')], right: 0, line: 4 }, 0),
      rot({ ask: 'Что сделала Нино?', options: ['засмеялась', 'убежала', 'позвонила ещё'], icons: [p('laugh'), p('run'), p('phone')], right: 0, line: 7 }, 1),
    ],
  },
  key: {
    5: [
      rot({ ask: 'Какая была погода утром?', options: ['очень холодно', 'шёл дождь', 'шёл снег'], icons: [p('cold'), p('rain'), p('snow')], right: 0, line: 1 }, 1),
      rot({ ask: 'Что случилось дома?', options: ['потерял ключ', 'погас свет', 'кот убежал'], icons: [p('keylost'), p('light'), p('run')], right: 0, line: 6 }, 2),
      rot({ ask: 'Где был ключ?', options: ['в кафе', 'на улице', 'дома'], icons: [p('cafe'), p('street'), p('came')], right: 0, line: 9 }, 0),
    ],
  },
}
