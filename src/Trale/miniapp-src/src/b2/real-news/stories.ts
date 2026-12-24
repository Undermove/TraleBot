// «Истории на слух» модуля «Новости» (план B2.2, 3.7): только данные. Их играет storyListen, читает экзамен
// «Рубеж B2» (b2/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs real-news --story all
// Реплики — копией из таблиц плана (вердикты — ka-check/step-2.tsv), собраны скриптом. Бомбора и кот — он, Нино — она.
// Кадры — storyArt.ts.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { ART } from './art'
import { svgOf } from './sprites'

export const STORIES: StoryDef[] = [
  {
    id: 'beach', title: 'Зонт на пляже', place: 'kitchen', bed: false, css: STORY_CSS, frames: FRAMES.beach,
    lines: [
      { who: 'teller', frame: 0, ka: 'დღეს ბათუმში მზიანი ამინდია.', ru: 'Сегодня в Батуми солнечно.', gloss: {'დღეს': 'сегодня', 'ბათუმში': 'в Батуми', 'მზიანი': 'солнечная', 'ამინდია': 'погода'} },
      { who: 'teller', frame: 1, ka: 'ხვალ მოსალოდნელია წვიმა.', ru: 'Завтра ожидается дождь.', gloss: {'ხვალ': 'завтра', 'მოსალოდნელია': 'ожидается', 'წვიმა': 'дождь'} },
      { who: 'bombora', frame: 1, ka: 'ხვალ ზღვაზე მინდოდა!', ru: 'А я хотел завтра на море!', gloss: {'ხვალ': 'завтра', 'ზღვაზე': 'на море', 'მინდოდა': 'я хотел'} },
      { who: 'nino', frame: 2, ka: 'ქოლგა წაიღე.', ru: 'Возьми зонт.', gloss: {'ქოლგა': 'зонт', 'წაიღე': 'возьми'} },
      { who: 'cat', frame: 2, ka: 'მე სახლში დავრჩები.', ru: 'А я останусь дома.', gloss: {'მე': 'я', 'სახლში': 'дома', 'დავრჩები': 'останусь'} },
      { who: 'bombora', frame: 3, ka: 'ნინო, მე ზღვაზე მივდივარ!', ru: 'Нино, я иду на море!', gloss: {'ნინო': 'Нино', 'მე': 'я', 'ზღვაზე': 'на море', 'მივდივარ': 'иду'} },
      { who: 'teller', frame: 3, ka: 'დღეს მზიანი ამინდია.', ru: 'Сегодня солнечно.', gloss: {'დღეს': 'сегодня', 'მზიანი': 'солнечная', 'ამინდია': 'погода'} },
      { who: 'teller', frame: 3, ka: 'აქ ოცდაათი გრადუსია.', ru: 'Здесь тридцать градусов.', gloss: {'აქ': 'здесь', 'ოცდაათი': 'тридцать', 'გრადუსია': 'градусов'} },
    ],
  },
  {
    id: 'hills', title: 'Едем в горы', place: 'kitchen', css: STORY_CSS, frames: FRAMES.hills,
    lines: [
      { who: 'teller', frame: 0, ka: 'დასავლეთ საქართველოში ძლიერი წვიმაა.', ru: 'В Западной Грузии сильный дождь.' },
      { who: 'teller', frame: 0, ka: 'მთაში თოვლია!', ru: 'В горах снег!' },
      { who: 'bombora', frame: 1, ka: 'წავიდეთ მთაში!', ru: 'Поехали в горы!' },
      { who: 'nino', frame: 1, ka: 'იქ ძალიან ცივა.', ru: 'Там очень холодно.' },
      { who: 'teller', frame: 2, ka: 'ღამით იქნება მინუს ცხრა გრადუსი.', ru: 'Ночью будет минус девять градусов.' },
      { who: 'nino', frame: 2, ka: 'თბილი ქურთუკი ჩაიცვი.', ru: 'Надень тёплую куртку.' },
      { who: 'bombora', frame: 1, ka: 'სად არის ჩემი ქუდი?', ru: 'Где моя шапка?' },
      { who: 'nino', frame: 3, ka: 'ქუდი კატას ახურავს.', ru: 'Шапка на коте.' },
      { who: 'cat', frame: 3, ka: 'მე მცივა!', ru: 'Мне холодно!' },
    ],
  },
  {
    id: 'concert', title: 'Концерт в парке', place: 'yard', css: STORY_CSS, frames: FRAMES.concert,
    lines: [
      { who: 'teller', frame: 0, ka: 'დღეს ქალაქში ახალი პარკი გაიხსნა.', ru: 'Сегодня в городе открылся новый парк.' },
      { who: 'teller', frame: 1, ka: 'პარკი ზღვასთან ახლოს არის.', ru: 'Парк недалеко от моря.' },
      { who: 'bombora', frame: 1, ka: 'წავიდეთ პარკში!', ru: 'Пойдём в парк!' },
      { who: 'nino', frame: 1, ka: 'რა არის იქ?', ru: 'А что там?' },
      { who: 'teller', frame: 2, ka: 'საღამოს პარკში კონცერტი გაიმართება.', ru: 'Вечером в парке состоится концерт.' },
      { who: 'teller', frame: 2, ka: 'შესვლა უფასოა.', ru: 'Вход бесплатный.' },
      { who: 'nino', frame: 2, ka: 'რომელ საათზე იწყება?', ru: 'Во сколько начинается?' },
      { who: 'teller', frame: 2, ka: 'კონცერტი რვა საათზე დაიწყება.', ru: 'Концерт начнётся в восемь.' },
      { who: 'bombora', frame: 3, ka: 'ბევრი ხალხია!', ru: 'Много народу!' },
      { who: 'nino', frame: 3, ka: 'ვინ მღერის?', ru: 'Кто поёт?' },
      { who: 'cat', frame: 4, ka: 'მე ვმღერი!', ru: 'Это я пою!' },
    ],
  },
  {
    id: 'field', title: 'Кот на поле', place: 'street', bed: 'yard', css: STORY_CSS, frames: FRAMES.field,
    lines: [
      { who: 'bombora', frame: 0, ka: 'მატჩი დასრულდა!', ru: 'Матч закончился!' },
      { who: 'bombora', frame: 0, ka: 'ჩვენმა გუნდმა მოიგო!', ru: 'Наша команда выиграла!' },
      { who: 'bombora', frame: 1, ka: 'პირველი გოლი გიორგიმ გაიტანა.', ru: 'Первый гол забил Гиорги.' },
      { who: 'bombora', frame: 2, ka: 'მერე წვიმა დაიწყო.', ru: 'Потом начался дождь.' },
      { who: 'bombora', frame: 3, ka: 'ბოლო წუთზე მოედანზე კატა შევარდა.', ru: 'На последней минуте на поле вбежал кот.' },
      { who: 'bombora', frame: 4, ka: 'მეორე გოლი კატამ გაიტანა!', ru: 'Второй гол забил кот!' },
      { who: 'bombora', frame: 5, ka: 'ყველა იცინოდა.', ru: 'Все смеялись.' },
      { who: 'bombora', frame: 5, ka: 'მატჩი ორით ერთი დასრულდა.', ru: 'Матч закончился два — один.' },
      { who: 'bombora', frame: 5, ka: 'სახლში ყველაფერს მოგიყვები.', ru: 'Дома всё тебе расскажу.' },
    ],
  },
  {
    id: 'evening', title: 'Вечерний выпуск', place: 'kitchen', bed: false, css: STORY_CSS, frames: FRAMES.evening,
    lines: [
      { who: 'teller', frame: 0, ka: 'საღამო მშვიდობისა!', ru: 'Добрый вечер!' },
      { who: 'teller', frame: 1, ka: 'ქალაქში ახალი საცხობი გაიხსნა.', ru: 'В городе открылась новая пекарня.' },
      { who: 'teller', frame: 1, ka: 'საცხობში ყველაფერი გაიყიდა.', ru: 'В пекарне всё распродали.' },
      { who: 'teller', frame: 0, ka: 'ხვალ მზიანი ამინდი იქნება.', ru: 'Завтра будет солнечная погода.' },
      { who: 'teller', frame: 2, ka: 'შაბათს პარკში ყველის ფესტივალი გაიმართება.', ru: 'В субботу в парке состоится фестиваль сыра.' },
      { who: 'teller', frame: 3, ka: 'ჩვენმა გუნდმა მატჩი წააგო.', ru: 'Наша команда проиграла матч.' },
      { who: 'teller', frame: 4, ka: 'კატებისთვის თევზი უფასოა!', ru: 'Для котов рыба бесплатно!' },
      { who: 'nino', frame: 4, ka: 'ვინ დაწერა ეს?', ru: 'Кто это написал?' },
      { who: 'cat', frame: 4, ka: 'მე დავწერე!', ru: 'Я написал!' },
      { who: 'teller', frame: 0, ka: 'ნახვამდის!', ru: 'До свидания!' },
    ],
  },
]
export const STORY = Object.fromEntries(STORIES.map((s) => [s.id, s])) as Record<'beach' | 'hills' | 'concert' | 'field' | 'evening', StoryDef>

const A = ART
const FACES = { b: svgOf('b:happy')!, c: svgOf('c:happy')!, n: svgOf('n:happy')!, g: svgOf('m:happy')! }
// line — номер реплики-ответа с нуля
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  beach: { 1: [
    { ask: 'Чего ждали завтра?', options: ['Снега', 'Дождя', 'Солнца'], right: 1, line: 1, icons: [A.p_snow, A.p_rain, A.p_sun] },
    { ask: 'Что Нино велела взять?', options: ['Зонт', 'Шапку', 'Куртку'], right: 0, line: 3, icons: [A.i_umb, A.i_hat, A.i_coat] },
    { ask: 'Сколько градусов на пляже?', options: ['Девять', 'Двадцать', 'Тридцать'], right: 2, line: 7, icons: [A.p_chill, A.p_mild, A.p_heat] },
  ] },
  hills: { 2: [
    { ask: 'Где снег?', options: ['У моря', 'В городе', 'В горах'], right: 2, line: 1, icons: [A.p_sea, A.p_street, A.p_mount] },
    { ask: 'Сколько будет ночью?', options: ['Минус девять', 'Девять тепла', 'Тридцать'], right: 0, line: 4, icons: [A.p_frost, A.p_chill, A.p_heat] },
    { ask: 'У кого шапка?', options: ['У Нино', 'У кота', 'Дома на вешалке'], right: 1, line: 7, icons: [FACES.n, FACES.c, A.i_hat] },
  ] },
  concert: { 3: [
    { ask: 'Что открылось?', options: ['Мост', 'Парк', 'Школа'], right: 1, line: 0, icons: [A.p_bridge, A.p_park, A.p_school] },
    { ask: 'Сколько стоит вход?', options: ['Двадцать лари', 'Не сказали', 'Бесплатно'], right: 2, line: 5 },
    { ask: 'Во сколько концерт?', options: ['В восемь', 'В девять', 'В двенадцать'], right: 0, line: 7 },
  ] },
  field: { 4: [
    { ask: 'Кто забил первый гол?', options: ['Кот', 'Гиорги', 'Бомбора'], right: 1, line: 2, icons: [FACES.c, FACES.g, FACES.b] },
    { ask: 'Что началось потом?', options: ['Дождь', 'Концерт', 'Снег'], right: 0, line: 3, icons: [A.p_rain, A.p_concert, A.p_snow] },
    { ask: 'Когда выбежал кот?', options: ['В начале', 'После матча', 'На последней минуте'], right: 2, line: 4 },
    { ask: 'Какой счёт?', options: ['Два — один', 'Ничья', 'Не сказали'], right: 0, line: 7 },
  ] },
  evening: { 5: [
    { ask: 'Что открылось?', options: ['Парк', 'Мост', 'Пекарня'], right: 2, line: 1, icons: [A.p_park, A.p_bridge, A.p_bakery] },
    { ask: 'Какая погода завтра?', options: ['Солнечно', 'Дождь', 'Снег'], right: 0, line: 3, icons: [A.p_sun, A.p_rain, A.p_snow] },
    { ask: 'Когда фестиваль сыра?', options: ['В воскресенье', 'В субботу', 'Завтра'], right: 1, line: 4 },
    { ask: 'Как сыграли наши?', options: ['Выиграли', 'Матч впереди', 'Проиграли'], right: 2, line: 5, icons: [A.p_won, A.p_matchsoon, A.p_lost] },
    { ask: 'Какая новость — выдумка?', options: ['Про рыбу для котов', 'Про пекарню', 'Про фестиваль'], right: 0, line: 6, icons: [A.i_fish, A.p_bakery, A.p_cheesehill] },
  ] },
}
