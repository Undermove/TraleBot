// «Истории на слух» модуля «Оказывается…» (план B2.1, 1.6): только данные. Их играет storyListen, читает экзамен
// «Рубеж B2» (b2/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs say-turns-out --story all
// Реплики — копией из таблиц плана (вердикты — ka-check/step-1.tsv), собраны скриптом. Бомбора и кот — он, Нино — она.
// Кадры — storyArt.ts.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { THINGS } from './art'
import { BASE_ICONS } from '../../lessonkit/icons'
import { bomboraHead, catBody } from '../../lessonkit/puppets'
import { svgOf } from './sprites'

export const STORIES: StoryDef[] = [
  {
    id: 'cheese', title: 'Кто съел сыр?', place: 'kitchen', css: STORY_CSS, frames: FRAMES.cheese,
    lines: [
      { who: 'nino', frame: 0, ka: 'ყველი სად არის?', ru: 'Где сыр?', gloss: { 'ყველი': 'сыр', 'სად არის': 'где' } },
      { who: 'bombora', frame: 0, ka: 'არ ვიცი.', ru: 'Не знаю.', gloss: { 'არ ვიცი': 'не знаю' } },
      { who: 'nino', frame: 1, ka: 'ფანჯარა ღიაა.', ru: 'Окно открыто.', gloss: { 'ფანჯარა': 'окно', 'ღიაა': 'открыто' } },
      { who: 'bombora', frame: 1, ka: 'კატას ფანჯარა გაუღია.', ru: 'Кот, оказывается, открыл окно.', gloss: { 'კატას': 'кот', 'ფანჯარა': 'окно', 'გაუღია': 'оказывается, открыл' } },
      { who: 'nino', frame: 0, ka: 'თურმე კატას ყველი შეუჭამია.', ru: 'Оказывается, кот съел сыр.', gloss: { 'თურმე': 'оказывается', 'კატას': 'кот', 'ყველი': 'сыр', 'შეუჭამია': 'оказывается, съел' } },
      { who: 'bombora', frame: 2, ka: 'კატას რძე დაულევია.', ru: 'Кот, оказывается, выпил молоко.', gloss: { 'კატას': 'кот', 'რძე': 'молоко', 'დაულევია': 'оказывается, выпил' } },
      { who: 'cat', frame: 3, ka: 'მე არა!', ru: 'Это не я!', gloss: { 'მე არა': 'не я' } },
      { who: 'cat', frame: 3, ka: 'გემრიელი იყო.', ru: 'Было вкусно.', gloss: { 'გემრიელი': 'вкусно', 'იყო': 'было' } },
    ],
  },
  {
    id: 'cup', title: 'Чашка', place: 'kitchen', css: STORY_CSS, frames: FRAMES.cup,
    lines: [
      { who: 'bombora', frame: 0, ka: 'რა მოხდა?', ru: 'Что случилось?' },
      { who: 'nino', frame: 0, ka: 'ვინ გატეხა ფინჯანი?', ru: 'Кто разбил чашку?' },
      { who: 'bombora', frame: 0, ka: 'კატას ფინჯანი გაუტეხია.', ru: 'Кот, оказывается, разбил чашку.' },
      { who: 'cat', frame: 1, ka: 'მე არა!', ru: 'Это не я!' },
      { who: 'nino', frame: 2, ka: 'ეს რა არის?', ru: 'Что это?' },
      { who: 'cat', frame: 2, ka: 'ეს ბურთია.', ru: 'Это мяч.' },
      { who: 'nino', frame: 2, ka: 'ეს ვისი ბურთია?', ru: 'Чей это мяч?' },
      { who: 'cat', frame: 3, ka: 'თურმე ბომბორას ფინჯანი გაუტეხია.', ru: 'Оказывается, чашку разбил Бомбора.' },
      { who: 'bombora', frame: 3, ka: 'ბოდიში!', ru: 'Простите!' },
    ],
  },
  {
    id: 'guest', title: 'Ночной гость', place: 'kitchen', css: STORY_CSS, frames: FRAMES.guest,
    lines: [
      { who: 'nino', frame: 0, ka: 'ბომბორა, გაიღვიძე!', ru: 'Бомбора, проснись!' },
      { who: 'bombora', frame: 0, ka: 'რა მოხდა?', ru: 'Что случилось?' },
      { who: 'nino', frame: 1, ka: 'კარი ღიაა.', ru: 'Дверь открыта.' },
      { who: 'bombora', frame: 1, ka: 'ვიღაც მოსულა!', ru: 'Кто-то, оказывается, приходил!' },
      { who: 'nino', frame: 2, ka: 'ეს ვისი ქოლგაა?', ru: 'Чей это зонт?' },
      { who: 'bombora', frame: 2, ka: 'ბებია აქ ყოფილა!', ru: 'Бабушка, оказывается, была здесь!' },
      { who: 'nino', frame: 2, ka: 'ბებიას ქოლგა დარჩენია.', ru: 'Бабушка, оказывается, забыла зонт.' },
      { who: 'bombora', frame: 3, ka: 'ბებიას ტორტი მოუტანია.', ru: 'Бабушка, оказывается, принесла торт.' },
      { who: 'cat', frame: 4, ka: 'რა გემრიელი ყოფილა!', ru: 'Как, оказывается, вкусно!' },
    ],
  },
  {
    id: 'khach', title: 'Пропавший хачапури', place: 'kitchen', css: STORY_CSS, frames: FRAMES.khach,
    lines: [
      { who: 'bombora', frame: 0, ka: 'გუშინ ფილმს ვუყურებდი.', ru: 'Вчера я смотрел фильм.' },
      { who: 'bombora', frame: 0, ka: 'თურმე ჩამძინებია.', ru: 'Оказывается, я уснул.' },
      { who: 'bombora', frame: 1, ka: 'დილით გავიღვიძე.', ru: 'Утром я проснулся.' },
      { who: 'bombora', frame: 1, ka: 'ხაჭაპური აღარ იყო!', ru: 'Хачапури уже не было!' },
      { who: 'cat', frame: 2, ka: 'მე არ შემიჭამია.', ru: 'Я не ел.' },
      { who: 'bombora', frame: 3, ka: 'ხელში ჩანგალი მეჭირა!', ru: 'А в руке я держал вилку!' },
      { who: 'bombora', frame: 3, ka: 'თურმე ხაჭაპური მე შემიჭამია!', ru: 'Оказывается, хачапури съел я!' },
      { who: 'nino', frame: 4, ka: 'გემრიელი იყო?', ru: 'Вкусно было?' },
      { who: 'bombora', frame: 3, ka: 'არ ვიცი. მეძინა!', ru: 'Не знаю. Я спал!' },
    ],
  },
  {
    id: 'party', title: 'Сюрприз', place: 'yard', css: STORY_CSS, frames: FRAMES.party,
    lines: [
      { who: 'bombora', frame: 0, ka: 'ნინო სახლში არ არის.', ru: 'Нино нет дома.' },
      { who: 'bombora', frame: 0, ka: 'კატაც წასულა.', ru: 'И кот, оказывается, ушёл.' },
      { who: 'bombora', frame: 1, ka: 'ნინოს წერილი დაუტოვებია.', ru: 'Нино, оказывается, оставила письмо.' },
      { who: 'nino', frame: 1, ka: 'ეზოში გამოდი!', ru: 'Выходи во двор!' },
      { who: 'bombora', frame: 2, ka: 'ყველა აქ ყოფილა!', ru: 'Все, оказывается, здесь!' },
      { who: 'nino', frame: 2, ka: 'ბომბორა, გილოცავ!', ru: 'Бомбора, поздравляю!' },
      { who: 'bombora', frame: 3, ka: 'რას მილოცავ?', ru: 'С чем ты меня поздравляешь?' },
      { who: 'nino', frame: 3, ka: 'დღეს შენი დაბადების დღეა!', ru: 'Сегодня твой день рождения!' },
      { who: 'bombora', frame: 3, ka: 'თურმე დამვიწყებია!', ru: 'Оказывается, я забыл!' },
      { who: 'cat', frame: 4, ka: 'მე არ დამვიწყებია.', ru: 'А я не забыл.' },
      { who: 'cat', frame: 4, ka: 'ეს თევზი შენია.', ru: 'Эта рыба — твоя.' },
    ],
  },
]
export const STORY = Object.fromEntries(STORIES.map((s) => [s.id, s])) as Record<'cheese' | 'cup' | 'guest' | 'khach' | 'party', StoryDef>

const T = THINGS, B = BASE_ICONS
const FACES = { b: `<svg viewBox="0 0 200 200" aria-hidden="true">${bomboraHead('happy')}</svg>`, c: catBody('happy').replace(/viewBox="[^"]+"/, 'viewBox="20 10 124 124"'), n: svgOf('n_happy').replace(/viewBox="[^"]+"/, 'viewBox="15 5 90 90"'), g: svgOf('g_happy').replace(/viewBox="[^"]+"/, 'viewBox="15 0 90 90"') }
// line — номер реплики-ответа с нуля
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  cheese: { 1: [
    { ask: 'Что открыто?', options: ['Дверь', 'Окно', 'Чемодан'], right: 1, line: 2, icons: [T.door, T.winopen, T.case] },
    { ask: 'Что ещё исчезло?', options: ['Молоко', 'Торт', 'Ключ'], right: 0, line: 5, icons: [T.milk, T.cake, T.key] },
    { ask: 'Как кот себя выдал?', options: ['Показал сыр', 'Убежал', 'Сказал «было вкусно»'], right: 2, line: 7, icons: [T.cheese, T.paws, FACES.c] },
  ] },
  cup: { 2: [
    { ask: 'Что нашли под столом?', options: ['Ключ', 'Рыбу', 'Мяч'], right: 2, line: 5, icons: [T.key, T.fish, T.ball] },
    { ask: 'Чей это мяч?', options: ['Бомборы', 'Кота', 'Нино'], right: 0, line: 7, icons: [FACES.b, FACES.c, FACES.n] },
    { ask: 'Кто разбил чашку?', options: ['Кот', 'Бомбора', 'Бабушка'], right: 1, line: 7, icons: [FACES.c, FACES.b, FACES.g] },
  ] },
  guest: { 3: [
    { ask: 'Что забыла бабушка?', options: ['Зонт', 'Ключ', 'Чашку'], right: 0, line: 6, icons: [T.umbrella, T.key, T.cup] },
    { ask: 'Что она принесла?', options: ['Рыбу', 'Торт', 'Хлеб'], right: 1, line: 7, icons: [T.fish, T.cake, B.bread] },
    { ask: 'Кто сказал: «как, оказывается, вкусно!»?', options: ['Нино', 'Бабушка', 'Кот'], right: 2, line: 8, icons: [FACES.n, FACES.g, FACES.c] },
  ], 4: [
    { ask: 'Почему Нино разбудила Бомбору?', options: ['Звонил телефон', 'Дверь открыта', 'Пошёл дождь'], right: 1, line: 2, icons: [B.phone, T.dooropen, T.rain] },
  ] },
  khach: { 5: [
    { ask: 'Что Бомбора делал вчера?', options: ['Пёк хачапури', 'Смотрел фильм', 'Гулял'], right: 1, line: 0, icons: [T.flour, B.film, B.park] },
    { ask: 'Что было у него в руке утром?', options: ['Вилка', 'Ключ', 'Чашка'], right: 0, line: 5, icons: [T.fork, T.key, T.cup] },
    { ask: 'Кто съел хачапури?', options: ['Кот', 'Нино', 'Сам Бомбора'], right: 2, line: 6, icons: [FACES.c, FACES.n, FACES.b] },
    { ask: 'Вкусно ли было?', options: ['Он не знает: спал', 'Да', 'Нет'], right: 0, line: 8 },
  ] },
  party: { 5: [
    { ask: 'Что оставила Нино?', options: ['Ключ', 'Зонт', 'Письмо'], right: 2, line: 2, icons: [T.key, T.umbrella, T.letter] },
    { ask: 'Куда позвали Бомбору?', options: ['Во двор', 'На море', 'В кафе'], right: 0, line: 3, icons: [B.park, B.sea, B.coffee] },
    { ask: 'Что Бомбора забыл?', options: ['Рыбу', 'Свой день рождения', 'Ключ'], right: 1, line: 8, icons: [T.fish, T.calendar, T.key] },
    { ask: 'Что подарил кот?', options: ['Рыбу', 'Торт', 'Мяч'], right: 0, line: 10, icons: [T.fish, T.cake, T.ball] },
  ] },
}
