// «Истории на слух» модуля «Если бы я…» (план B1, разделы 4.3 и 12): только данные. Их играет storyListen,
// читает экзамен «Рубеж B1» (b1/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs if-dream --story all
// Реплики — целые строки таблицы 17.8 (✔, ✔¹, ✔п по «Проверке 20.12»), целые предложения Tatoeba по номеру (tat)
// и строки соседних модулей («В детстве»: ზღვა მიყვარს; «Нравится»: ძალიან მომწონს, წყალი; «И тут вдруг»: ჩიტი;
// «Дорога»: ეს იყო გასაოცარი მოგზაურობა). Составные строки (⚑) — из material.json, раздел composed.
// Сами истории собраны из этих строк — они ⚑ (составные). Кадры — в storyArt.ts. Бомбора — он.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, QPICS, STORY_CSS } from './storyArt'

/** История А «Над морем» (урок 2, ступень 1: комикс с переводом). ⚑ */
const SEA: StoryDef = {
  id: 'sea', title: 'Над морем', place: 'yard', css: STORY_CSS, frames: FRAMES.sea,
  lines: [
    { who: 'bombora', frame: 0, ka: 'საჰაერო ბურთი!', ru: 'Воздушный шар!', gloss: { 'საჰაერო': 'воздушный', 'ბურთი': 'шар' } },
    { who: 'nino', frame: 0, tat: 8450187, ka: 'ეს იყო ჩემი ოცნება.', ru: 'Это была моя мечта.', gloss: { 'ეს': 'это', 'იყო': 'была', 'ჩემი': 'моя', 'ოცნება': 'мечта' } },
    { who: 'nino', frame: 1, tat: 14111390, ka: 'ცაში ბევრი ღრუბელია.', ru: 'В небе много облаков.', gloss: { 'ცაში': 'в небе', 'ბევრი': 'много', 'ღრუბელია': 'облаков' } },
    { who: 'bombora', frame: 2, ka: 'ნეტავ დიდი სახლი მქონდეს!', ru: 'Вот бы у меня был большой дом!', gloss: { 'ნეტავ': 'вот бы', 'დიდი': 'большой', 'სახლი': 'дом', 'მქონდეს': 'был бы у меня' } },
    { who: 'nino', frame: 2, ka: 'ზღვის პირას?', ru: 'У моря?', gloss: { 'ზღვის': 'моря', 'პირას': 'у края' } },
    { who: 'bombora', frame: 2, ka: 'კი!', ru: 'Да!', gloss: { 'კი': 'да' } },
    { who: 'cat', frame: 3, tat: 13788750, ka: 'ნეტა ბევრი ფული მქონდეს.', ru: 'Вот бы у меня было много денег.', gloss: { 'ნეტა': 'вот бы', 'ბევრი': 'много', 'ფული': 'денег', 'მქონდეს': 'было бы у меня' } },
    { who: 'bombora', frame: 3, ka: 'ზღვა მიყვარს.', ru: 'Я люблю море.', gloss: { 'ზღვა': 'море', 'მიყვარს': 'я люблю' } },
  ],
}
/** История Б «В горах» (урок 5, ступень 2: без перевода, перевод — долгим нажатием). ⚑ */
const MOUNT: StoryDef = {
  id: 'mount', title: 'В горах', place: 'village', css: STORY_CSS, frames: FRAMES.mount,
  lines: [
    { who: 'bombora', frame: 0, ka: 'ძალიან მომწონს.', ru: 'Мне очень нравится.' },
    { who: 'nino', frame: 0, ka: 'მინდა ფოტოაპარატი მქონდეს.', ru: 'Вот бы у меня был фотоаппарат.' },
    { who: 'bombora', frame: 1, ka: 'მინდა დავლიო.', ru: 'Хочу попить.' },
    { who: 'nino', frame: 1, ka: 'წყალი?', ru: 'Воды?' },
    { who: 'cat', frame: 2, ka: 'ჩიტი!', ru: 'Птица!' },
    { who: 'cat', frame: 2, tat: 12140679, ka: 'ნეტავ აქ იყო.', ru: 'Вот бы ты был здесь.' },
    { who: 'bombora', frame: 3, ka: 'ძალიან მინდა ძმა მყავდეს.', ru: 'Очень хочу, чтобы у меня был брат.' },
    { who: 'bombora', frame: 3, ka: 'ვოცნებობ.', ru: 'Я мечтаю.' },
  ],
}
/** История В «Где бы ты жил?» (урок 7, ступень 3: картинки и голос). ⚑ */
const LIVE: StoryDef = {
  id: 'live', title: 'Где бы ты жил?', place: 'kitchen', css: STORY_CSS, frames: FRAMES.live,
  lines: [
    { who: 'nino', frame: 0, ka: 'სად იცხოვრებდი?', ru: 'Где бы ты жил?' },
    { who: 'bombora', frame: 0, ka: 'ზღვის პირას ვიცხოვრებდი.', ru: 'Я бы жил у моря.' },
    { who: 'nino', frame: 1, ka: 'მთაში ვიცხოვრებდი.', ru: 'А я бы жила в горах.' },
    { who: 'cat', frame: 2, ka: 'კუნძულზე ვიცხოვრებდი.', ru: 'А я бы жил на острове.' },
    { who: 'nino', frame: 2, ka: 'კუნძულზე?', ru: 'На острове?' },
    { who: 'cat', frame: 2, ka: 'კი!', ru: 'Да!' },
    { who: 'bombora', frame: 3, ka: 'სად წახვიდოდი?', ru: 'А куда бы ты поехала?' },
    { who: 'nino', frame: 3, ka: 'ზღვაზე წავიდოდი.', ru: 'Я бы поехала на море.' },
    { who: 'bombora', frame: 3, ka: 'რას იზამდი?', ru: 'А ты что бы сделал?' },
    { who: 'cat', frame: 3, tat: 8488759, ka: 'მე შევჭამდი.', ru: 'Я бы поел.' },
  ],
}
/** История Г «Что бы ты купил?» (урок 9, ступень 4: кадры по порядку). ⚑ */
const BUY: StoryDef = {
  id: 'buy', title: 'Что бы ты купил?', place: 'street', css: STORY_CSS, frames: FRAMES.buy,
  lines: [
    { who: 'nino', frame: 0, ka: 'რას იყიდდი?', ru: 'Что бы ты купил?' },
    { who: 'bombora', frame: 0, ka: 'ძაღლს ვიყიდდი.', ru: 'Я бы купил собаку.' },
    { who: 'cat', frame: 1, ka: 'ძაღლს?!', ru: 'Собаку?!' },
    { who: 'cat', frame: 1, ka: 'დიდ სახლს ვიყიდდი.', ru: 'А я бы купил большой дом.' },
    { who: 'nino', frame: 2, ka: 'ნეტავ დიდი სახლი მქონდეს!', ru: 'Вот бы у меня был большой дом!' },
    { who: 'nino', frame: 3, ka: 'რომ მდიდარი ვიყო, ვიმოგზაურებდი.', ru: 'Если бы я была богатой, я бы путешествовала.' },
    { who: 'bombora', frame: 3, ka: 'სად წახვიდოდი?', ru: 'Куда бы ты поехала?' },
    { who: 'nino', frame: 4, ka: 'მთაში წავიდოდი.', ru: 'Я бы поехала в горы.' },
    { who: 'bombora', frame: 4, ka: 'ვიმოგზაურებდი!', ru: 'Я бы тоже путешествовал!' },
  ],
}
/** История Д «Мечты Бомборы» (урок 12, ступень 5: голосовое Нино). ⚑ */
const VOICE: StoryDef = {
  id: 'voice', title: 'Мечты Бомборы', place: 'rain', css: STORY_CSS, frames: FRAMES.voice,
  lines: [
    { who: 'bombora', frame: 0, tat: 14111390, ka: 'ცაში ბევრი ღრუბელია.', ru: 'В небе много облаков.' },
    { who: 'bombora', frame: 0, tat: 12140679, ka: 'ნეტავ აქ იყო.', ru: 'Вот бы ты была здесь.' },
    { who: 'bombora', frame: 1, ka: 'ფული რომ მქონდეს, დიდ სახლს ვიყიდდი.', ru: 'Если бы у меня были деньги, я бы купил большой дом.' },
    { who: 'bombora', frame: 1, ka: 'ზღვის პირას.', ru: 'У моря.' },
    { who: 'cat', frame: 1, tat: 13788750, ka: 'ნეტა ბევრი ფული მქონდეს.', ru: 'Вот бы у меня было много денег.' },
    { who: 'bombora', frame: 2, ka: 'რომ დრო მქონდეს, წიგნს წავიკითხავდი.', ru: 'Если бы у меня было время, я бы прочитал книгу.' },
    { who: 'bombora', frame: 3, ka: 'რომ ფრინველი ვიყო, გავფრინდებოდი.', ru: 'Если бы я был птицей, я бы улетел.' },
    { who: 'cat', frame: 3, ka: 'ჩიტი!', ru: 'Птица!' },
    { who: 'bombora', frame: 4, ka: 'რომ წვიმდეს, სახლში დავრჩებოდი.', ru: 'Если бы шёл дождь, я бы остался дома.' },
    { who: 'bombora', frame: 4, ka: 'ეს იყო გასაოცარი მოგზაურობა.', ru: 'Это было удивительное путешествие.' },
  ],
}
/** История Е «А ты что бы сделал?» (урок 15, ступень 5 — первый вопрос финала). ⚑ */
const TALK: StoryDef = {
  id: 'talk', title: 'А ты что бы сделал?', place: 'cafe', css: STORY_CSS, frames: FRAMES.talk,
  lines: [
    { who: 'nino', frame: 0, ka: 'რას გააკეთებდი?', ru: 'Что бы ты сделал?' },
    { who: 'bombora', frame: 0, ka: 'რომ მდიდარი ვიყო, ვიმოგზაურებდი.', ru: 'Если бы я был богатым, я бы путешествовал.' },
    { who: 'nino', frame: 1, ka: 'სად წახვიდოდი?', ru: 'Куда бы ты поехал?' },
    { who: 'bombora', frame: 1, ka: 'მთაში წავიდოდი.', ru: 'Я бы поехал в горы.' },
    { who: 'nino', frame: 2, ka: 'რას იყიდდი?', ru: 'А что бы ты купил?' },
    { who: 'bombora', frame: 2, ka: 'ძაღლს ვიყიდდი.', ru: 'Я бы купил собаку.' },
    { who: 'cat', frame: 3, ka: 'ძაღლს?!', ru: 'Собаку?!' },
    { who: 'bombora', frame: 3, ka: 'კი!', ru: 'Да!' },
    { who: 'cat', frame: 3, tat: 8488759, ka: 'მე შევჭამდი.', ru: 'А я бы поел.' },
  ],
}

export const STORIES: StoryDef[] = [SEA, MOUNT, LIVE, BUY, VOICE, TALK]
export const STORY = { sea: SEA, mount: MOUNT, live: LIVE, buy: BUY, voice: VOICE, talk: TALK }

// варианты пишутся верным первым; rot сдвигает их по кругу, чтобы верный стоял на разных местах,
// и меняет ключи картинок на сами картинки (SVG)
const rot = (q0: StoryQ, k: number): StoryQ => {
  const q = { ...q0, icons: q0.icons?.map((c) => QPICS[c]) }
  const n = q.options.length, at = (i: number) => (i + k) % n, idx = [...Array(n).keys()].map((i) => (i - k + n * 2) % n)
  return { ...q, options: idx.map((i) => q.options[i]), icons: q.icons && idx.map((i) => q.icons![i]), who: q.who && idx.map((i) => q.who![i]), right: at(q.right) }
}
// Вопросы по ступеням; line — реплика (с нуля), которая отвечает. Картинки вариантов — ключи картинок модуля (art.ts).
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  sea: {
    1: [
      rot({ ask: 'О чём мечтала Нино?', options: ['полететь на шаре', 'купить собаку', 'прочитать книгу'], icons: ['balloon', 'dog_dream', 'book_dream'], right: 0, line: 1 }, 1),
      rot({ ask: 'Какой дом хочет Бомбора?', options: ['большой', 'маленький', 'на острове'], icons: ['dream_house', 'had_box', 'island'], right: 0, line: 3 }, 2),
      rot({ ask: 'О чём мечтает кот?', options: ['много денег', 'большой дом', 'брат'], icons: ['money_bag', 'house_buy', 'brother'], right: 0, line: 6 }, 0),
    ],
  },
  mount: {
    2: [
      rot({ ask: 'Что хочет Нино?', options: ['фотоаппарат', 'воду', 'брата'], icons: ['camera', 'glass', 'brother'], right: 0, line: 1 }, 1),
      rot({ ask: 'Чего хочет Бомбора на горе?', options: ['попить', 'поспать', 'поесть'], icons: ['glass', 'rest_dream', 'eat_dream'], right: 0, line: 2 }, 2),
      rot({ ask: 'О ком мечтает Бомбора?', options: ['о брате', 'о собаке', 'о птице'], icons: ['brother', 'wish_pet', 'bird'], right: 0, line: 6 }, 0),
    ],
  },
  live: {
    3: [
      rot({ ask: 'Где бы жил Бомбора?', options: ['у моря', 'в горах', 'на острове'], icons: ['seaside', 'mount', 'island'], right: 0, line: 1 }, 2),
      rot({ ask: 'Кто бы жил на острове?', options: ['кот', 'Нино', 'Бомбора'], who: ['cat', 'nino', 'bombora'], right: 0, line: 3 }, 1),
      rot({ ask: 'Куда бы поехала Нино?', options: ['на море', 'в горы', 'домой'], icons: ['sea_go', 'mount_go', 'home_stay'], right: 0, line: 7 }, 0),
    ],
  },
  buy: {
    4: [
      rot({ ask: 'Что бы купил Бомбора?', options: ['собаку', 'дом', 'машину'], icons: ['dog_dream', 'house_buy', 'car_work'], right: 0, line: 1 }, 1),
      rot({ ask: 'Что бы сделала Нино, если бы была богатой?', options: ['путешествовала', 'купила дом', 'осталась дома'], icons: ['rich_travel', 'house_coins', 'rain_home'], right: 0, line: 5 }, 2),
    ],
  },
  voice: {
    5: [
      rot({ ask: 'Чего хочет Бомбора?', options: ['чтобы Нино была рядом', 'много денег', 'новую книгу'], icons: ['miss_you', 'money_bag', 'book_dream'], right: 0, line: 1 }, 1),
      rot({ ask: 'Что бы купил Бомбора, если бы были деньги?', options: ['большой дом', 'машину', 'собаку'], icons: ['house_coins', 'car_work', 'dog_dream'], right: 0, line: 2 }, 2),
      rot({ ask: 'Что бы он сделал, если бы было время?', options: ['прочитал книгу', 'поехал на море', 'спел'], icons: ['book_time', 'sea_go', 'sing_dream'], right: 0, line: 5 }, 0),
      rot({ ask: 'Что бы он сделал в дождь?', options: ['остался дома', 'улетел', 'путешествовал'], icons: ['rain_home', 'fly_away', 'travel'], right: 0, line: 8 }, 1),
    ],
  },
  talk: {
    5: [
      rot({ ask: 'Что бы сделал богатый Бомбора?', options: ['путешествовал', 'купил дом', 'остался дома'], icons: ['travel', 'house_buy', 'home_stay'], right: 0, line: 1 }, 2),
      rot({ ask: 'Куда бы он поехал?', options: ['в горы', 'на море', 'на остров'], icons: ['mount_go', 'sea_go', 'island_live'], right: 0, line: 3 }, 0),
      rot({ ask: 'Кто удивился собаке?', options: ['кот', 'Нино', 'Бомбора'], who: ['cat', 'nino', 'bombora'], right: 0, line: 6 }, 1),
    ],
  },
}
