// «Истории на слух» модуля «Спор до конца» (план B2.3, раздел 3.7): только данные. Их играет storyListen,
// читает экзамен «Рубеж B2» (b2/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs mind-debate --story all
// Реплики — копией из таблицы 3.11 плана (material.json). Бомбора, кот и судья — он, Нино и собака-свидетель — она. Кадры — storyArt.ts.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { FACE } from './faces'
import { THINGS } from './things'
import { BASE_ICONS } from '../../lessonkit/icons'

export const STORIES: StoryDef[] = [
  {
    id: 'khinkali', title: 'Хинкали или хачапури', place: 'cafe', css: STORY_CSS, frames: FRAMES.khinkali,
    lines: [
      { who: 'nino', frame: 0, ka: 'ჩემი აზრით, ხინკალი უკეთესია, ვიდრე ხაჭაპური.', ru: 'По-моему, хинкали лучше хачапури.', gloss: { 'ჩემი აზრით': 'по-моему', 'ხინკალი': 'хинкали', 'უკეთესია': 'лучше', 'ვიდრე': 'чем', 'ხაჭაპური': 'хачапури' } },
      { who: 'bombora', frame: 0, ka: 'რატომ?', ru: 'Почему?', gloss: { 'რატომ': 'почему' } },
      { who: 'nino', frame: 1, ka: 'პირველ რიგში, ხინკალი გემრიელია.', ru: 'Прежде всего, хинкали вкусные.', gloss: { 'პირველ': 'прежде', 'რიგში': 'всего', 'ხინკალი': 'хинкали', 'გემრიელია': 'вкусные' } },
      { who: 'nino', frame: 1, ka: 'გარდა ამისა, იაფია.', ru: 'Кроме того, это дёшево.', gloss: { 'გარდა': 'кроме', 'ამისა': 'того', 'იაფია': 'дёшево' } },
      { who: 'bombora', frame: 2, ka: 'ხაჭაპურიც იაფია. მაგალითად, აქ ხუთი ლარი ღირს.', ru: 'Хачапури тоже дешёвый. Например, здесь он стоит пять лари.', gloss: { 'ხაჭაპურიც': 'и хачапури', 'იაფია': 'дешёвый', 'მაგალითად': 'например', 'აქ': 'здесь', 'ხუთი': 'пять', 'ლარი': 'лари', 'ღირს': 'стоит' } },
      { who: 'bombora', frame: 3, ka: 'ერთი მხრივ, მართალი ხარ.', ru: 'С одной стороны, ты права.', gloss: { 'ერთი': 'с одной', 'მხრივ': 'стороны', 'მართალი': 'права', 'ხარ': 'ты' } },
      { who: 'nino', frame: 3, ka: 'მეორე მხრივ?', ru: 'А с другой?', gloss: { 'მეორე': 'с другой', 'მხრივ': 'стороны' } },
      { who: 'bombora', frame: 4, ka: 'მეორე მხრივ, მე უკვე ხინკალს ვჭამ!', ru: 'С другой — я уже ем хинкали!', gloss: { 'მეორე': 'с другой', 'მხრივ': 'стороны', 'მე': 'я', 'უკვე': 'уже', 'ხინკალს': 'хинкали', 'ვჭამ': 'ем' } },
    ],
  },
  {
    id: 'flat', title: 'Квартира', place: 'street', css: STORY_CSS, frames: FRAMES.flat,
    lines: [
      { who: 'nino', frame: 0, ka: 'ეს ბინა მომწონს.', ru: 'Мне нравится эта квартира.' },
      { who: 'bombora', frame: 0, ka: 'ბინა ძალიან პატარაა.', ru: 'Квартира очень маленькая.' },
      { who: 'nino', frame: 1, ka: 'პატარაა, სამაგიეროდ ნათელია.', ru: 'Маленькая, зато светлая.' },
      { who: 'bombora', frame: 2, ka: 'ქუჩაში ხმაურია.', ru: 'На улице шумно.' },
      { who: 'nino', frame: 2, ka: 'ერთი მხრივ, ხმაურია, მეორე მხრივ, მეტრო ახლოს არის.', ru: 'С одной стороны, шумно, с другой — метро близко.' },
      { who: 'bombora', frame: 3, ka: 'ძვირია?', ru: 'Дорого?' },
      { who: 'nino', frame: 3, ka: 'არა, იაფია.', ru: 'Нет, дёшево.' },
      { who: 'cat', frame: 4, ka: 'მაცივარი დიდია?', ru: 'А холодильник большой?' },
      { who: 'nino', frame: 4, ka: 'დიდია.', ru: 'Большой.' },
      { who: 'cat', frame: 5, ka: 'მოკლედ, ბინა კარგია!', ru: 'Короче, квартира хорошая!' },
    ],
  },
  {
    id: 'fish', title: 'Кто съел рыбу?', place: 'kitchen', css: STORY_CSS, frames: FRAMES.fish,
    lines: [
      { who: 'bombora', frame: 0, ka: 'ვინ შეჭამა თევზი?', ru: 'Кто съел рыбу?' },
      { who: 'nino', frame: 0, ka: 'მე არ ვიცი. კატა სად იყო?', ru: 'Я не знаю. А где был кот?' },
      { who: 'cat', frame: 1, ka: 'მე მეძინა!', ru: 'Я спал!' },
      { who: 'bombora', frame: 2, ka: 'კატას თევზი უყვარს.', ru: 'Кот любит рыбу.' },
      { who: 'nino', frame: 2, ka: 'მართალია, მაგრამ ეს არაფერს ნიშნავს.', ru: 'Верно, но это ничего не значит.' },
      { who: 'bombora', frame: 3, ka: 'სამზარეულოს კარი ღია იყო.', ru: 'Дверь кухни была открыта.' },
      { who: 'nino', frame: 3, ka: 'ფანჯარაც ღია იყო.', ru: 'И окно было открыто.' },
      { who: 'cat', frame: 4, ka: 'მოწმე მყავს!', ru: 'У меня есть свидетель!' },
      { who: 'bombora', frame: 4, ka: 'ვინ არის?', ru: 'Кто это?' },
      { who: 'cat', frame: 5, ka: 'ძაღლი, რომელიც ეზოში ცხოვრობს.', ru: 'Собака, которая живёт во дворе.' },
    ],
  },
  {
    id: 'witness', title: 'Свидетель', place: 'yard', css: STORY_CSS, frames: FRAMES.witness,
    lines: [
      { who: 'nino', frame: 0, ka: 'მოწმე, სად იყავით გუშინ?', ru: 'Свидетель, где вы были вчера?' },
      { who: 'old', frame: 0, ka: 'საღამოს ეზოში ვიყავი.', ru: 'Вечером я была во дворе.' },
      { who: 'nino', frame: 1, ka: 'რა დაინახეთ?', ru: 'Что вы увидели?' },
      { who: 'old', frame: 1, ka: 'კატას ფანჯარასთან ეძინა.', ru: 'Кот спал у окна.' },
      { who: 'nino', frame: 2, ka: 'ბომბორა სად იყო?', ru: 'А Бомбора где был?' },
      { who: 'old', frame: 2, ka: 'ბომბორა სამზარეულოში იყო. მან მაცივარი გააღო.', ru: 'Бомбора был на кухне. Он открыл холодильник.' },
      { who: 'nino', frame: 3, ka: 'ბომბორამ რა თქვა?', ru: 'Что сказал Бомбора?' },
      { who: 'old', frame: 3, ka: 'თქვა, რომ ხვალ სტუმრები მოვლენ.', ru: 'Сказал, что завтра придут гости.' },
      { who: 'nino', frame: 4, ka: 'ძალიან საინტერესოა.', ru: 'Очень интересно.' },
      { who: 'cat', frame: 4, ka: 'მოკლედ, მე მეძინა!', ru: 'Короче, я спал!' },
    ],
  },
  {
    id: 'verdict', title: 'Приговор', place: 'yard', css: STORY_CSS, frames: FRAMES.verdict,
    lines: [
      { who: 'nino', frame: 0, ka: 'მოკლედ, ვინ შეჭამა თევზი?', ru: 'Итак, кто съел рыбу?' },
      { who: 'old', frame: 0, ka: 'თურმე თევზი არავის შეუჭამია!', ru: 'Оказывается, рыбу никто не ел!' },
      { who: 'bombora', frame: 1, ka: 'მაშინ სად არის?', ru: 'Тогда где она?' },
      { who: 'nino', frame: 2, ka: 'თევზი, რომელიც ბომბორამ იყიდა, მაცივარშია.', ru: 'Рыба, которую купил Бомбора, в холодильнике.' },
      { who: 'bombora', frame: 2, ka: 'რა? დამავიწყდა!', ru: 'Что? Я забыл!' },
      { who: 'nino', frame: 3, ka: 'ბომბორა, ჯერ მაცივარი უნდა გაგეღო!', ru: 'Бомбора, сначала надо было открыть холодильник!' },
      { who: 'bombora', frame: 3, ka: 'მართალი ხარ. კატა, მაპატიე!', ru: 'Ты права. Кот, прости!' },
      { who: 'cat', frame: 4, ka: 'კარგი. სამაგიეროდ თევზი მე მინდა!', ru: 'Ладно. Зато рыбу хочу я!' },
      { who: 'nino', frame: 4, ka: 'კატა უდანაშაულოა!', ru: 'Кот невиновен!' },
    ],
  },
]
export const STORY = Object.fromEntries(STORIES.map((s) => [s.id, s])) as Record<'khinkali' | 'flat' | 'fish' | 'witness' | 'verdict', StoryDef>

const T = THINGS, B = BASE_ICONS
const FISH_QS: StoryQ[] = [
  { ask: 'Что делал кот?', options: ['Ел', 'Спал', 'Гулял'], right: 1, line: 2, icons: [T.fish, B.sleep, B.walk] },
  { ask: 'Что было открыто?', options: ['Дверь и окно', 'Холодильник', 'Только окно'], right: 0, line: 6, icons: [T.doorwin, T.fridge, T.window] },
  { ask: 'Кто свидетель?', options: ['Нино', 'Голубь', 'Собака'], right: 2, line: 9, icons: [FACE.nino, FACE.pigeon, FACE.dog] },
]
// line — номер реплики-ответа с нуля
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  khinkali: { 1: [
    { ask: 'Что выбирает Нино?', options: ['Хачапури', 'Рыбу', 'Хинкали'], right: 2, line: 0, icons: [T.khach, T.fish, T.khin] },
    { ask: 'Сколько стоит хачапури?', options: ['3 лари', '5 лари', '10 лари'], right: 1, line: 4 },
    { ask: 'Чем кончился спор?', options: ['Бомбора уже ест хинкали', 'Все ушли домой', 'Кот всё съел'], right: 0, line: 7, icons: [FACE.bomb, T.flat, FACE.cat] },
  ] },
  flat: { 2: [
    { ask: 'Чем хороша маленькая квартира?', options: ['Она новая', 'Она светлая', 'В ней тихо'], right: 1, line: 2, icons: [T.broom, T.sun, B.sleep] },
    { ask: 'Что рядом?', options: ['Метро', 'Рынок', 'Море'], right: 0, line: 4, icons: [T.metro, B.shop, T.sea] },
    { ask: 'Что важно коту?', options: ['Тишина', 'Цена', 'Большой холодильник'], right: 2, line: 7, icons: [B.sleep, T.coin, T.fridge] },
  ] },
  fish: { 3: FISH_QS, 4: FISH_QS },
  witness: { 5: [
    { ask: 'Где собака была вечером?', options: ['На кухне', 'Во дворе', 'Дома'], right: 1, line: 1, icons: [T.table, T.yard, T.flat] },
    { ask: 'Что открыл Бомбора?', options: ['Окно', 'Дверь', 'Холодильник'], right: 2, line: 5, icons: [T.window, T.door, T.fridge] },
    { ask: 'Кто придёт завтра?', options: ['Гости', 'Мама', 'Судья'], right: 0, line: 7, icons: [T.guests, FACE.mama, FACE.judge] },
  ] },
  verdict: { 5: [
    { ask: 'Кто съел рыбу?', options: ['Кот', 'Собака', 'Никто'], right: 2, line: 1, icons: [FACE.cat, FACE.dog, T.nobody] },
    { ask: 'Где рыба?', options: ['В холодильнике', 'У кота', 'В магазине'], right: 0, line: 3, icons: [T.fridge, FACE.cat, B.shop] },
    { ask: 'Чего хочет кот?', options: ['Спать', 'Рыбу', 'Извинений'], right: 1, line: 7, icons: [B.sleep, T.fish, T.bubble] },
  ] },
}
