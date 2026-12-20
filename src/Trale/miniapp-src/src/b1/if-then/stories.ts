// «Истории на слух» модуля «Если…» (план B1, разделы 4.3 и 11): только данные. Их играет storyListen,
// читает экзамен «Рубеж B1» (b1/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs if-then --story all
// Тексты — копией из таблицы 17.7 плана (✔, ✔¹; ✔п подтверждены «Проверкой 20.12», ka-check-b1/17.7.tsv),
// предложений Tatoeba из её колонки «Источник» и материала A2 («Вчера», «Выходные»: პური ვიყიდე, ძალიან კარგი იყო).
// Реплика без номера Tatoeba (tat) — строка таблицы или кусок её фразы. Бомбора — он, Нино — она.
// Кадры (живые сцены Батуми: погода за окном, дождь на улице, снег на крыше, кухня, набережная) — в storyArt.ts.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { ART } from './art'
import { BASE_ICONS } from '../../lessonkit/icons'

/** История 1 «Прогноз на субботу» (урок 2, ступень 1: комикс с переводом). */
const FORECAST: StoryDef = {
  id: 'forecast', title: 'Прогноз на субботу', place: 'street', css: STORY_CSS, frames: FRAMES.forecast,
  lines: [
    { who: 'nino', frame: 0, ka: 'თუ ხვალ თავისუფალი ხარ, შევხვდეთ.', ru: 'Если завтра свободен, встретимся.', gloss: { 'თუ': 'если', 'ხვალ': 'завтра', 'თავისუფალი ხარ': 'ты свободен', 'შევხვდეთ': 'встретимся' } },
    { who: 'bombora', frame: 0, ka: 'კარგი!', ru: 'Хорошо!', gloss: { 'კარგი': 'хорошо' } },
    { who: 'nino', frame: 1, ka: 'თუ მზე იქნება, გავალთ სასეირნოდ.', ru: 'Если будет солнце, пойдём гулять.', gloss: { 'მზე': 'солнце', 'იქნება': 'будет', 'გავალთ სასეირნოდ': 'пойдём гулять' } },
    { who: 'bombora', frame: 2, ka: 'თუ წვიმა იქნება?', ru: 'А если будет дождь?', gloss: { 'წვიმა': 'дождь', 'იქნება': 'будет' } },
    { who: 'nino', frame: 2, ka: 'თუ წვიმა იქნება, სახლში დავრჩებით.', ru: 'Если будет дождь, останемся дома.', gloss: { 'სახლში': 'дома', 'დავრჩებით': 'мы останемся' } },
    { who: 'cat', frame: 3, tat: 8487078, ka: 'თოვს?', ru: 'Идёт снег?', gloss: { 'თოვს': 'идёт снег' } },
    { who: 'teller', frame: 4, tat: 3662961, ka: 'მზეა.', ru: 'Солнечно.', gloss: { 'მზეა': 'солнечно' } },
    { who: 'nino', frame: 4, ka: 'გავალთ სასეირნოდ!', ru: 'Пойдём гулять!', gloss: { 'გავალთ სასეირნოდ': 'пойдём гулять' } },
  ],
}

/** История 2 «Дождь» (урок 5, ступень 2: без перевода, перевод — долгим нажатием). */
const RAIN: StoryDef = {
  id: 'rain', title: 'Дождь', place: 'rain', css: STORY_CSS, frames: FRAMES.rain,
  lines: [
    { who: 'teller', frame: 0, ka: 'წვიმს.', ru: 'Идёт дождь.' },
    { who: 'nino', frame: 0, ka: 'თუ წვიმს, ქოლგა წაიღე.', ru: 'Если идёт дождь, возьми зонт.' },
    { who: 'bombora', frame: 0, ka: 'კარგი!', ru: 'Хорошо!' },
    { who: 'nino', frame: 1, ka: 'თუ ტაქსი ვერ იპოვე, მეტროთი წადი.', ru: 'Если не нашёл такси, езжай на метро.' },
    { who: 'bombora', frame: 2, tat: 12615672, ka: 'იქით წავალ.', ru: 'Я пойду туда.' },
    { who: 'teller', frame: 3, tat: 2507091, ka: 'გოგომ ქოლგა გაშალა.', ru: 'Девочка раскрыла зонт.' },
    { who: 'nino', frame: 3, ka: 'თუ დრო გექნება, დამირეკე.', ru: 'Если будет время, позвони мне.' },
    { who: 'bombora', frame: 3, ka: 'დაგირეკავ.', ru: 'Я тебе позвоню.' },
  ],
}

/** История 3 «Снежное утро» (урок 7, ступень 3: картинки и голос). */
const SNOW: StoryDef = {
  id: 'snow', title: 'Снежное утро', place: 'kitchen', css: STORY_CSS, frames: FRAMES.snow,
  lines: [
    { who: 'teller', frame: 0, ka: 'თოვს.', ru: 'Идёт снег.' },
    { who: 'bombora', frame: 0, tat: 8487087, ka: 'მე უნდა ავიღო თოვლი სახურავიდან.', ru: 'Мне надо убрать снег с крыши.' },
    { who: 'nino', frame: 1, ka: 'თუ გინდა, დაგეხმარები.', ru: 'Если хочешь, помогу тебе.' },
    { who: 'bombora', frame: 1, ka: 'კი.', ru: 'Да.' },
    { who: 'cat', frame: 2, tat: 9080795, ka: 'მინდა შევჭამო.', ru: 'Хочу поесть.' },
    { who: 'bombora', frame: 2, ka: 'უნდა მოვამზადო.', ru: 'Мне надо приготовить.' },
    { who: 'bombora', frame: 3, ka: 'უნდა ვიმუშაო.', ru: 'Мне надо поработать.' },
    { who: 'bombora', frame: 3, tat: 8462884, ka: 'მე მჭირდება რაიმე დავლიო.', ru: 'Мне нужно что-нибудь выпить.' },
    { who: 'bombora', frame: 4, ka: 'უნდა დავისვენო.', ru: 'Мне надо отдохнуть.' },
    { who: 'nino', frame: 4, tat: 8467097, ka: 'შენ უნდა წახვიდე დასაძინებლად ადრე.', ru: 'Тебе надо пораньше лечь спать.' },
  ],
}

/** История 4 «Гости» (урок 9 — ступень 4: кадры по порядку на верёвке). */
const GUESTS: StoryDef = {
  id: 'guests', title: 'Гости', place: 'kitchen', css: STORY_CSS, frames: FRAMES.guests,
  lines: [
    { who: 'nino', frame: 0, ka: 'თუ ხვალ მოხვალ, მოგიმზადებ სადილს.', ru: 'Если завтра придёшь, приготовлю тебе обед.' },
    { who: 'bombora', frame: 0, ka: 'მოვალ.', ru: 'Приду.' },
    { who: 'bombora', frame: 1, ka: 'უნდა ვიყიდო.', ru: 'Мне надо купить.' },
    { who: 'bombora', frame: 1, ka: 'პური ვიყიდე.', ru: 'Я купил хлеб.' },
    { who: 'nino', frame: 2, ka: 'უნდა მოვამზადო.', ru: 'Мне надо приготовить.' },
    { who: 'cat', frame: 2, tat: 9080795, ka: 'მინდა შევჭამო.', ru: 'Хочу поесть.' },
    { who: 'nino', frame: 2, tat: 8450585, ka: 'ეს არ უნდა მოხდეს.', ru: 'Этого не должно случиться.' },
    { who: 'bombora', frame: 3, ka: 'მოვედი.', ru: 'Я пришёл.' },
    { who: 'bombora', frame: 4, ka: 'ძალიან კარგი იყო.', ru: 'Было очень хорошо.' },
    { who: 'nino', frame: 4, ka: 'კარგი!', ru: 'Хорошо!' },
  ],
}

/** История 5 «Звонок Нино» (урок 12, ступень 5: голосовое). */
const CALL: StoryDef = {
  id: 'call', title: 'Звонок Нино', place: 'street', css: STORY_CSS, frames: FRAMES.call,
  lines: [
    { who: 'nino', frame: 0, tat: 6365643, ka: 'შეგიძლია მოხვიდე?', ru: 'Ты можешь прийти?' },
    { who: 'bombora', frame: 0, ka: 'შემიძლია.', ru: 'Могу.' },
    { who: 'bombora', frame: 0, tat: 8479095, ka: 'ხვალ?', ru: 'Завтра?' },
    { who: 'nino', frame: 0, ka: 'კი.', ru: 'Да.' },
    { who: 'bombora', frame: 1, tat: 11444529, ka: 'სად შემიძლია ვიყიდო ჟურნალი?', ru: 'Где я могу купить журнал?' },
    { who: 'cat', frame: 2, tat: 8459797, ka: 'შეიძლება?', ru: 'Можно?' },
    { who: 'nino', frame: 2, ka: 'შეიძლება.', ru: 'Можно.' },
    { who: 'bombora', frame: 3, tat: 13877299, ka: 'შეიძლება ცოტა დავისვენო?', ru: 'Можно мне немного отдохнуть?' },
    { who: 'nino', frame: 3, ka: 'კი.', ru: 'Да.' },
    { who: 'bombora', frame: 4, tat: 4831047, ka: 'მე უნდა წავიდე.', ru: 'Мне надо идти.' },
  ],
}

/** История 6 «Выходные» (урок 15, финал, ступень 5). */
const WEEKEND: StoryDef = {
  id: 'weekend', title: 'Выходные', place: 'street', css: STORY_CSS, frames: FRAMES.weekend,
  lines: [
    { who: 'nino', frame: 0, ka: 'თუ მზე იქნება, გავალთ სასეირნოდ.', ru: 'Если будет солнце, пойдём гулять.' },
    { who: 'bombora', frame: 0, ka: 'თუ წვიმა იქნება?', ru: 'А если будет дождь?' },
    { who: 'nino', frame: 0, ka: 'თუ წვიმა იქნება, სახლში დავრჩებით.', ru: 'Если будет дождь, останемся дома.' },
    { who: 'teller', frame: 1, tat: 3662961, ka: 'მზეა.', ru: 'Солнечно.' },
    { who: 'nino', frame: 1, ka: 'თუ ფული გაქვს, იყიდე.', ru: 'Если есть деньги, купи.' },
    { who: 'bombora', frame: 2, ka: 'პური ვიყიდე.', ru: 'Я купил хлеб.' },
    { who: 'bombora', frame: 3, tat: 13877299, ka: 'შეიძლება ცოტა დავისვენო?', ru: 'Можно мне немного отдохнуть?' },
    { who: 'nino', frame: 3, ka: 'შეიძლება.', ru: 'Можно.' },
    { who: 'bombora', frame: 4, tat: 4831047, ka: 'მე უნდა წავიდე.', ru: 'Мне надо идти.' },
    { who: 'nino', frame: 4, ka: 'თუ დრო გექნება, დამირეკე.', ru: 'Если будет время, позвони мне.' },
  ],
}

export const STORY = { forecast: FORECAST, rain: RAIN, snow: SNOW, guests: GUESTS, call: CALL, weekend: WEEKEND }
export const STORIES: StoryDef[] = Object.values(STORY)

// иконки ответов — SVG-строки: картинки модуля (ART) и общие (BASE_ICONS)
const I = (...ks: string[]) => ks.map((k) => ART[k] ?? BASE_ICONS[k])
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  forecast: {
    1: [
      { ask: 'Что будет, если будет солнце?', options: ['пойдут гулять', 'останутся дома', 'позвонят'], right: 0, line: 2, icons: I('stroll', 'stay_home', 'call_me') },
      { ask: 'А если будет дождь?', options: ['останутся дома', 'возьмут зонт', 'пойдут на море'], right: 0, line: 4, icons: I('stay_home', 'umbrella', 'sea') },
      { ask: 'Кто спросил про снег?', options: ['кот', 'Нино', 'Бомбора'], right: 0, line: 5, who: ['cat', 'nino', 'bombora'] },
    ],
  },
  rain: {
    2: [
      { ask: 'Что взять, если идёт дождь?', options: ['зонт', 'хлеб', 'телефон'], right: 0, line: 1, icons: I('umbrella', 'bread', 'phone') },
      { ask: 'Как ехать, если нет такси?', options: ['на метро', 'пешком', 'на автобусе'], right: 0, line: 3, icons: I('metro', 'walk', 'bus') },
      { ask: 'Что сделает Бомбора, если будет время?', options: ['позвонит Нино', 'останется дома', 'купит хлеб'], right: 0, line: 7 },
    ],
  },
  snow: {
    3: [
      { ask: 'Что надо сделать Бомборе утром?', options: ['убрать снег с крыши', 'купить хлеб', 'позвонить'], right: 0, line: 1, icons: I('roof_snow', 'd_buy', 'd_call') },
      { ask: 'Кто хочет поесть?', options: ['кот', 'Нино', 'Бомбора'], right: 0, line: 4, who: ['cat', 'nino', 'bombora'] },
      { ask: 'Что советует Нино в конце?', options: ['пораньше лечь спать', 'поработать', 'выпить чаю'], right: 0, line: 9, icons: I('sleep_early', 'd_work', 'tea') },
    ],
  },
  guests: {
    4: [
      { ask: 'Что сделает Нино, если он придёт?', options: ['приготовит обед', 'купит хлеб', 'позвонит'], right: 0, line: 0, icons: I('cook_for', 'bread', 'call_me') },
      { ask: 'Что купил Бомбора?', options: ['хлеб', 'кофе', 'телефон'], right: 0, line: 3, icons: I('bread', 'coffee', 'phone') },
    ],
  },
  call: {
    5: [
      { ask: 'О чём спросила Нино?', options: ['может ли он прийти', 'где он', 'что он купил'], right: 0, line: 0 },
      { ask: 'Кто спросил: «Можно?»', options: ['кот', 'Нино', 'Бомбора'], right: 0, line: 5, who: ['cat', 'nino', 'bombora'] },
      { ask: 'О чём попросил Бомбора у Нино?', options: ['немного отдохнуть', 'поработать', 'поесть'], right: 0, line: 7 },
      { ask: 'Что он сказал в конце?', options: ['мне надо идти', 'я приду завтра', 'я купил хлеб'], right: 0, line: 9 },
    ],
  },
  weekend: {
    5: [
      { ask: 'Что они сделают, если будет дождь?', options: ['останутся дома', 'пойдут гулять', 'поедут на метро'], right: 0, line: 2, icons: I('stay_home', 'stroll', 'metro') },
      { ask: 'Что купил Бомбора?', options: ['хлеб', 'кофе', 'чай'], right: 0, line: 5, icons: I('bread', 'coffee', 'tea') },
      { ask: 'О чём Нино просит в конце?', options: ['позвонить', 'прийти', 'купить хлеб'], right: 0, line: 9 },
    ],
  },
}
