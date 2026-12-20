// «Истории на слух» модуля «Дорога» (план B1, разделы 4.3 и 7): только данные. Их играет storyListen,
// читает экзамен «Рубеж B1» (b1/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs before-road --story all
// Тексты — копией из таблицы 17.3 плана (✔п подтверждены «Проверкой 20.12», ka-check-b1/17.3.tsv) и материала A2
// («Вчера», «Выходные»: გავიღვიძე, ჩაი დავლიე, პური ვიყიდე…). Реплика без номера Tatoeba (tat) собрана из материала —
// она ⚑ (составная). Сюжет: Бомбора (он) едет поездом из Тбилиси в Батуми к Нино (она) и обратно.
// Кадры (живые сцены поезда, вокзала, моря, кукла Бомборы) — в storyArt.ts.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { ART } from './art'
import { BASE_ICONS } from '../../lessonkit/icons'

/** История 1 «Утренний поезд» (урок 2, ступень 1: комикс с переводом). ⚑ все. */
const MORNING: StoryDef = {
  id: 'morning', title: 'Утренний поезд', place: 'train', css: STORY_CSS, frames: FRAMES.morning,
  lines: [
    { who: 'bombora', frame: 0, ka: 'გავიღვიძე.', ru: 'Я проснулся.', gloss: { 'გავიღვიძე': 'я проснулся' } },
    { who: 'bombora', frame: 1, ka: 'სახლიდან გავედი.', ru: 'Я вышел из дома.', gloss: { 'სახლიდან': 'из дома', 'გავედი': 'я вышел' } },
    { who: 'bombora', frame: 2, ka: 'ვაგონში შევედი.', ru: 'Я вошёл в вагон.', gloss: { 'ვაგონში': 'в вагон', 'შევედი': 'я вошёл' } },
    { who: 'nino', frame: 2, ka: 'როგორ მიდიოდი?', ru: 'Как ты ехал?', gloss: { 'როგორ': 'как', 'მიდიოდი': 'ты ехал (туда)' } },
    { who: 'bombora', frame: 3, ka: 'მატარებლით მივდიოდი.', ru: 'Я ехал на поезде.', gloss: { 'მატარებლით': 'на поезде', 'მივდიოდი': 'я ехал (туда, подолгу)' } },
    { who: 'bombora', frame: 3, ka: 'ჩაი დავლიე.', ru: 'Я выпил чаю.', gloss: { 'ჩაი': 'чай', 'დავლიე': 'я выпил' } },
    { who: 'bombora', frame: 4, ka: 'ხიდზე გადავედი.', ru: 'Я переехал через мост.', gloss: { 'ხიდზე': 'по мосту', 'გადავედი': 'я перешёл, переехал' } },
    { who: 'bombora', frame: 5, ka: 'ზღვა დავინახე.', ru: 'Я увидел море.', gloss: { 'ზღვა': 'море', 'დავინახე': 'я увидел' } },
  ],
}

/** История 2 «Остановка» (урок 5, ступень 2: без перевода, перевод — долгим нажатием). ⚑ все. */
const STOP: StoryDef = {
  id: 'stop', title: 'Остановка', place: 'train', css: STORY_CSS, frames: FRAMES.stop,
  lines: [
    { who: 'teller', frame: 0, ka: 'მატარებელი გაჩერდა.', ru: 'Поезд остановился.' },
    { who: 'bombora', frame: 0, ka: 'მატარებლიდან ჩამოვედი.', ru: 'Я сошёл с поезда.' },
    { who: 'bombora', frame: 1, ka: 'თბილი ამინდი იყო.', ru: 'Была тёплая погода.' },
    { who: 'bombora', frame: 2, ka: 'ხაჭაპური შევჭამე.', ru: 'Я съел хачапури.' },
    { who: 'bombora', frame: 2, ka: 'ყავა დავლიე.', ru: 'Я выпил кофе.' },
    { who: 'nino', frame: 2, ka: 'როგორ იყო?', ru: 'Как было?' },
    { who: 'bombora', frame: 2, ka: 'გემრიელი იყო!', ru: 'Было вкусно!' },
    { who: 'bombora', frame: 3, ka: 'ვაგონში შევედი.', ru: 'Я вошёл в вагон.' },
  ],
}

/** История 3 «В горы» (урок 7, ступень 3: картинки и голос). ⚑ все, кроме #11133142. */
const MOUNT: StoryDef = {
  id: 'mount', title: 'В горы', place: 'train', css: STORY_CSS, frames: FRAMES.mount,
  lines: [
    { who: 'teller', frame: 0, ka: 'მატარებელი გაჩერდა.', ru: 'Поезд остановился.' },
    { who: 'bombora', frame: 0, ka: 'მატარებლიდან ჩამოვედი.', ru: 'Я сошёл с поезда.' },
    { who: 'nino', frame: 1, ka: 'მთაზე ახვედი?', ru: 'Ты поднялся на гору?' },
    { who: 'bombora', frame: 1, ka: 'კი.', ru: 'Да.' },
    { who: 'bombora', frame: 1, tat: 11133142, ka: 'მთაზე ავედი.', ru: 'Я поднялся на гору.' },
    { who: 'nino', frame: 1, ka: 'როგორ იყო?', ru: 'Как было?' },
    { who: 'bombora', frame: 1, ka: 'ძალიან კარგი იყო.', ru: 'Было очень хорошо.' },
    { who: 'bombora', frame: 2, ka: 'ხიდზე გადავედი.', ru: 'Я переехал через мост.' },
    { who: 'bombora', frame: 3, ka: 'ვაგონში შევედი.', ru: 'Я вошёл в вагон.' },
    { who: 'cat', frame: 3, ka: 'კარგი!', ru: 'Хорошо!' },
  ],
}

/** История 4 «Батуми» (урок 9 — ступень 4: кадры по порядку на верёвке). ⚑ все. */
const BATUMI: StoryDef = {
  id: 'batumi', title: 'Батуми', place: 'train', css: STORY_CSS, frames: FRAMES.batumi,
  lines: [
    { who: 'nino', frame: 0, ka: 'სად ჩახვედი?', ru: 'Куда ты доехал?' },
    { who: 'bombora', frame: 0, ka: 'ბათუმში ჩავედი.', ru: 'Я доехал до Батуми.' },
    { who: 'bombora', frame: 1, ka: 'მაღაზიაში შევედი.', ru: 'Я зашёл в магазин.' },
    { who: 'bombora', frame: 1, ka: 'პური ვიყიდე.', ru: 'Я купил хлеб.' },
    { who: 'bombora', frame: 2, ka: 'ხიდზე გადავედი.', ru: 'Я перешёл через мост.' },
    { who: 'bombora', frame: 3, ka: 'ზღვა დავინახე.', ru: 'Я увидел море.' },
    { who: 'bombora', frame: 3, ka: 'თბილი ამინდი იყო.', ru: 'Была тёплая погода.' },
    { who: 'bombora', frame: 3, ka: 'დავისვენე.', ru: 'Я отдохнул.' },
    { who: 'nino', frame: 4, ka: 'როგორ იყო?', ru: 'Как было?' },
    { who: 'bombora', frame: 4, ka: 'ძალიან კარგი იყო.', ru: 'Было очень хорошо.' },
  ],
}

/** История 5 «Назад в Тбилиси» (урок 12, ступень 5: голосовое). ⚑ все, кроме строки 2 (✔¹ таблица 17.3). */
const BACK: StoryDef = {
  id: 'back', title: 'Назад в Тбилиси', place: 'train', css: STORY_CSS, frames: FRAMES.back,
  lines: [
    { who: 'nino', frame: 0, ka: 'როდის დაბრუნდი?', ru: 'Когда ты вернулся?' },
    { who: 'bombora', frame: 0, ka: 'გუშინ დავბრუნდით სახლში გვიანად.', ru: 'Вчера мы вернулись домой поздно.' },
    { who: 'bombora', frame: 1, ka: 'ვაგონში შევედი.', ru: 'Я вошёл в вагон.' },
    { who: 'cat', frame: 1, ka: 'კარგი!', ru: 'Хорошо!' },
    { who: 'bombora', frame: 2, ka: 'მატარებლით მივდიოდი.', ru: 'Я ехал на поезде.' },
    { who: 'teller', frame: 3, ka: 'მატარებელი გაჩერდა.', ru: 'Поезд остановился.' },
    { who: 'bombora', frame: 3, ka: 'მატარებლიდან ჩამოვედი.', ru: 'Я сошёл с поезда.' },
    { who: 'bombora', frame: 3, ka: 'ჩაი დავლიე.', ru: 'Я выпил чаю.' },
    { who: 'bombora', frame: 4, ka: 'ხიდზე გადავედი.', ru: 'Я переехал через мост.' },
    { who: 'bombora', frame: 5, ka: 'სახლში დავბრუნდი.', ru: 'Я вернулся домой.' },
    { who: 'bombora', frame: 5, ka: 'დავიძინე.', ru: 'Я уснул.' },
  ],
}

/** История 6 «Путешествие» (урок 15, финал, ступень 5). ⚑ все, кроме #8478633 и #8482584. */
const TRIP: StoryDef = {
  id: 'trip', title: 'Путешествие', place: 'train', css: STORY_CSS, frames: FRAMES.trip,
  lines: [
    { who: 'nino', frame: 0, tat: 8478633, ka: 'შენ გიყვარს მოგზაურობა?', ru: 'Ты любишь путешествовать?' },
    { who: 'bombora', frame: 0, ka: 'კი.', ru: 'Да.' },
    { who: 'bombora', frame: 1, ka: 'თბილისიდან ბათუმში მივდიოდი.', ru: 'Я ехал из Тбилиси в Батуми.' },
    { who: 'bombora', frame: 1, ka: 'მატარებლით მივდიოდი.', ru: 'Я ехал на поезде.' },
    { who: 'bombora', frame: 2, ka: 'მთაზე ავედი.', ru: 'Я поднялся на гору.' },
    { who: 'bombora', frame: 3, ka: 'ზღვა დავინახე.', ru: 'Я увидел море.' },
    { who: 'bombora', frame: 4, ka: 'ხიდზე გადავედი.', ru: 'Я переехал через мост.' },
    { who: 'bombora', frame: 5, ka: 'ბათუმში ჩამოვედი.', ru: 'Я приехал к вам в Батуми.' },
    { who: 'nino', frame: 5, ka: 'ჩვენთან მოვიდა!', ru: 'Он приехал к нам!' },
    { who: 'bombora', frame: 5, tat: 8482584, ka: 'ეს იყო გასაოცარი მოგზაურობა.', ru: 'Это было удивительное путешествие.' },
  ],
}

export const STORY = { morning: MORNING, stop: STOP, mount: MOUNT, batumi: BATUMI, back: BACK, trip: TRIP }
export const STORIES: StoryDef[] = Object.values(STORY)

// иконки ответов — SVG-строки: картинки модуля (ART) и общие (BASE_ICONS)
const I = (...ks: string[]) => ks.map((k) => ART[k] ?? BASE_ICONS[k])
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  morning: {
    1: [
      { ask: 'Как ехал Бомбора?', options: ['на поезде', 'на такси', 'пешком'], right: 0, line: 4, icons: I('train', 'taxi', 'feet') },
      { ask: 'Что он выпил в вагоне?', options: ['кофе', 'чай', 'воду'], right: 1, line: 5, icons: I('coffee', 'tea', 'water') },
      { ask: 'Что он увидел в конце?', options: ['гору', 'море', 'город'], right: 1, line: 7, icons: I('mount', 'sea', 'tbilisi') },
    ],
  },
  stop: {
    2: [
      { ask: 'Что сделал поезд?', options: ['остановился', 'поехал быстрее', 'сломался'], right: 0, line: 0 },
      { ask: 'Что съел Бомбора?', options: ['хлеб', 'хачапури', 'хинкали'], right: 1, line: 3, icons: I('bread', 'khach', 'khinkali') },
      { ask: 'Куда он вошёл в конце?', options: ['в магазин', 'в вагон', 'в дом'], right: 1, line: 7, icons: I('shop', 'wagon', 'home') },
    ],
  },
  mount: {
    3: [
      { ask: 'Куда поднялся Бомбора?', options: ['на гору', 'на мост', 'в вагон'], right: 0, line: 4, icons: I('mount', 'bridge', 'wagon') },
      { ask: 'Кто спросил: «Как было?»', options: ['Нино', 'Бомбора', 'кот'], right: 0, line: 5, who: ['nino', 'bombora', 'cat'] },
      { ask: 'Через что он переехал?', options: ['через мост', 'через гору', 'через море'], right: 0, line: 7, icons: I('bridge', 'mount', 'sea') },
    ],
  },
  batumi: {
    4: [
      { ask: 'Что он купил?', options: ['хлеб', 'кофе', 'билет'], right: 0, line: 3, icons: I('bread', 'coffee', 'ticket') },
      { ask: 'Какая была погода?', options: ['тёплая', 'холодная', 'дождь'], right: 0, line: 6 },
    ],
  },
  back: {
    5: [
      { ask: 'Когда вернулись домой?', options: ['вчера', 'сегодня', 'завтра'], right: 0, line: 1 },
      { ask: 'Что сделал поезд?', options: ['остановился', 'не останавливался', 'сломался'], right: 0, line: 5 },
      { ask: 'Что Бомбора выпил на станции?', options: ['чай', 'кофе', 'воду'], right: 0, line: 7, icons: I('tea', 'coffee', 'water') },
      { ask: 'Что он сделал дома?', options: ['уснул', 'поел', 'ушёл'], right: 0, line: 10 },
    ],
  },
  trip: {
    5: [
      { ask: 'Как он ехал?', options: ['на поезде', 'на автобусе', 'на такси'], right: 0, line: 3, icons: I('train', 'bus', 'taxi') },
      { ask: 'Куда он поднялся?', options: ['на гору', 'на мост', 'в вагон'], right: 0, line: 4, icons: I('mount', 'bridge', 'wagon') },
      { ask: 'Кто сказал: «Он приехал к нам!»?', options: ['Нино', 'Бомбора', 'кот'], right: 0, line: 8, who: ['nino', 'bombora', 'cat'] },
    ],
  },
}
