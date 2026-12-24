// «Истории на слух» модуля «Надо было…» (план B2.3, раздел 2.7): только данные. Их играет storyListen, читает экзамен
// «Рубеж B2» (b2/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs mind-should --story all
// Реплики — копией из таблицы 2.11 плана (вердикты — ka-check/step-3.tsv), собраны скриптом. Бомбора и кот — он, Нино — она.
// Кадры — storyArt.ts.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { THINGS } from './art'
import { BASE_ICONS } from '../../lessonkit/icons'
import { bomboraHead, catBody } from '../../lessonkit/puppets'
import { svgOf } from './sprites'

export const STORIES: StoryDef[] = [
  {
    id: 'umbrella', title: 'Зонт', place: 'rain', css: STORY_CSS, frames: FRAMES.umbrella,
    lines: [
      { who: 'nino', frame: 0, ka: 'რა მოხდა?', ru: 'Что случилось?', gloss: { 'რა': 'что', 'მოხდა': 'случилось' } },
      { who: 'bombora', frame: 0, ka: 'წვიმა დაიწყო, მე კი ქოლგა არ მქონდა.', ru: 'Начался дождь, а у меня не было зонта.', gloss: { 'წვიმა': 'дождь', 'დაიწყო': 'начался', 'მე კი': 'а я', 'ქოლგა არ მქონდა': 'у меня не было зонта' } },
      { who: 'nino', frame: 1, ka: 'ქოლგა უნდა აგეღო.', ru: 'Надо было взять зонт.', gloss: { 'ქოლგა': 'зонт', 'უნდა აგეღო': 'тебе надо было взять' } },
      { who: 'bombora', frame: 1, ka: 'ვიცი. ქოლგა უნდა ამეღო.', ru: 'Знаю. Надо было взять зонт.', gloss: { 'ვიცი': 'знаю', 'უნდა ამეღო': 'мне надо было взять' } },
      { who: 'nino', frame: 2, ka: 'ქურთუკი სად არის?', ru: 'А куртка где?', gloss: { 'ქურთუკი': 'куртка', 'სად არის': 'где' } },
      { who: 'bombora', frame: 2, ka: 'სახლში. ქურთუკიც უნდა ჩამეცვა.', ru: 'Дома. Куртку тоже надо было надеть.', gloss: { 'სახლში': 'дома', 'ქურთუკიც': 'и куртку', 'უნდა ჩამეცვა': 'мне надо было надеть' } },
      { who: 'cat', frame: 3, ka: 'მე კი სახლში ვიყავი!', ru: 'А я был дома!', gloss: { 'სახლში ვიყავი': 'я был дома' } },
      { who: 'nino', frame: 4, ka: 'არა უშავს. ჩაი დალიე.', ru: 'Ничего страшного. Выпей чаю.', gloss: { 'არა უშავს': 'ничего страшного', 'ჩაი დალიე': 'выпей чаю' } },
    ],
  },
  {
    id: 'bus', title: 'Автобус ушёл', place: 'street', css: STORY_CSS, frames: FRAMES.bus,
    lines: [
      { who: 'bombora', frame: 0, ka: 'სად არის ავტობუსი?', ru: 'Где автобус?' },
      { who: 'nino', frame: 1, ka: 'ავტობუსი უკვე წავიდა.', ru: 'Автобус уже ушёл.' },
      { who: 'bombora', frame: 1, ka: 'ადრე უნდა გამეღვიძა.', ru: 'Надо было раньше проснуться.' },
      { who: 'nino', frame: 1, ka: 'ადრე უნდა დაგეძინა!', ru: 'Надо было раньше лечь спать!' },
      { who: 'bombora', frame: 2, ka: 'გუშინ ფილმს ვუყურებდი.', ru: 'Вчера я смотрел фильм.' },
      { who: 'nino', frame: 3, ka: 'ტაქსით წავიდეთ.', ru: 'Поехали на такси.' },
      { who: 'bombora', frame: 4, ka: 'ფული სახლში დავტოვე.', ru: 'Я оставил деньги дома.' },
      { who: 'nino', frame: 4, ka: 'ფულიც უნდა აგეღო!', ru: 'И деньги надо было взять!' },
      { who: 'cat', frame: 5, ka: 'ფეხით წავიდეთ.', ru: 'Пойдём пешком.' },
    ],
  },
  {
    id: 'cake', title: 'Торт', place: 'kitchen', css: STORY_CSS, frames: FRAMES.cake,
    lines: [
      { who: 'nino', frame: 0, ka: 'დღეს კატის დაბადების დღეა.', ru: 'Сегодня у кота день рождения.' },
      { who: 'bombora', frame: 1, ka: 'ტორტი გამოვაცხვე!', ru: 'Я испёк торт!' },
      { who: 'nino', frame: 1, ka: 'ტორტი სად არის?', ru: 'А где торт?' },
      { who: 'bombora', frame: 2, ka: 'ღუმელში. დამავიწყდა!', ru: 'В духовке. Я забыл!' },
      { who: 'nino', frame: 3, ka: 'ბომბორა, ტორტი დაიწვა!', ru: 'Бомбора, торт сгорел!' },
      { who: 'bombora', frame: 3, ka: 'წიგნს ვკითხულობდი. ჩემი ბრალია.', ru: 'Я читал книгу. Это моя вина.' },
      { who: 'nino', frame: 4, ka: 'უნდა გეთქვა! დაგეხმარებოდი.', ru: 'Надо было сказать! Я бы тебе помогла.' },
      { who: 'bombora', frame: 4, ka: 'მართალი ხარ. უნდა მეთქვა.', ru: 'Ты права. Надо было сказать.' },
      { who: 'nino', frame: 5, ka: 'მაღაზიაში წავიდეთ და ტორტი ვიყიდოთ.', ru: 'Пойдём в магазин и купим торт.' },
      { who: 'cat', frame: 5, ka: 'თევზის ტორტი!', ru: 'Рыбный торт!' },
    ],
  },
  {
    id: 'train', title: 'Поезд', place: 'train', css: STORY_CSS, frames: FRAMES.train,
    lines: [
      { who: 'bombora', frame: 0, ka: 'მატარებელი ცხრა საათზე წავა.', ru: 'Поезд уйдёт в девять.' },
      { who: 'nino', frame: 0, ka: 'ჯერ რვა საათია. დრო გვაქვს.', ru: 'Ещё только восемь. Время есть.' },
      { who: 'nino', frame: 1, ka: 'ბილეთები სად არის?', ru: 'А билеты где?' },
      { who: 'bombora', frame: 2, ka: 'ბილეთები? ბილეთები უნდა ვიყიდო!', ru: 'Билеты? Билеты надо купить!' },
      { who: 'nino', frame: 2, ka: 'ბომბორა! გუშინ უნდა გეყიდა!', ru: 'Бомбора! Надо было вчера купить!' },
      { who: 'bombora', frame: 2, ka: 'მართალი ხარ. გუშინ უნდა მეყიდა.', ru: 'Ты права. Надо было вчера купить.' },
      { who: 'nino', frame: 3, ka: 'მატარებელი უკვე წავიდა.', ru: 'Поезд уже ушёл.' },
      { who: 'cat', frame: 4, ka: 'მე კი ბილეთი მაქვს!', ru: 'А у меня есть билет!' },
      { who: 'bombora', frame: 4, ka: 'კატა უკვე მატარებელში არის!', ru: 'Кот уже в поезде!' },
      { who: 'nino', frame: 4, ka: 'კატას უნდა ეთქვა!', ru: 'Коту надо было сказать!' },
    ],
  },
  {
    id: 'mama', title: 'Мамин день рождения', place: 'kitchen', css: STORY_CSS, frames: FRAMES.mama,
    lines: [
      { who: 'nino', frame: 0, ka: 'ბომბორა, გუშინ დედას დაურეკე?', ru: 'Бомбора, ты вчера маме позвонил?' },
      { who: 'bombora', frame: 0, ka: 'არა, დამავიწყდა.', ru: 'Нет, забыл.' },
      { who: 'nino', frame: 1, ka: 'გუშინ დედას დაბადების დღე ჰქონდა!', ru: 'Вчера у мамы был день рождения!' },
      { who: 'bombora', frame: 1, ka: 'ვიცი. გუშინ უნდა დამერეკა.', ru: 'Знаю. Надо было вчера позвонить.' },
      { who: 'nino', frame: 2, ka: 'საჩუქარი იყიდე?', ru: 'А подарок купил?' },
      { who: 'bombora', frame: 2, ka: 'არა. საჩუქარიც უნდა მეყიდა.', ru: 'Нет. И подарок надо было купить.' },
      { who: 'nino', frame: 3, ka: 'არა უშავს. დღეს დაურეკე.', ru: 'Ничего страшного. Позвони сегодня.' },
      { who: 'bombora', frame: 3, ka: 'რა ვუთხრა?', ru: 'Что ей сказать?' },
      { who: 'nino', frame: 3, ka: 'სიმართლე უნდა უთხრა.', ru: 'Надо сказать правду.' },
      { who: 'cat', frame: 4, ka: 'მე კი გუშინ დავურეკე!', ru: 'А я вчера ей позвонил!' },
    ],
  },
]
export const STORY = Object.fromEntries(STORIES.map((s) => [s.id, s])) as Record<'umbrella' | 'bus' | 'cake' | 'train' | 'mama', StoryDef>

const T = THINGS, B = BASE_ICONS
const who = (k: 'c' | 'n' | 'b') => WHO[k]
const WHO = { b: `<svg viewBox="0 0 200 200" aria-hidden="true">${bomboraHead('happy')}</svg>`, c: catBody('happy').replace(/viewBox="[^"]+"/, 'viewBox="20 10 124 124"'), n: svgOf('n_happy').replace(/viewBox="[^"]+"/, 'viewBox="15 5 90 90"') }
const CAKE_QS: StoryQ[] = [
  { ask: 'У кого день рождения?', options: ['У Нино', 'У кота', 'У Бомборы'], right: 1, line: 0, icons: [who('n'), who('c'), who('b')] },
  { ask: 'Что делал Бомбора?', options: ['Спал', 'Гулял', 'Читал'], right: 2, line: 5, icons: [B.sleep, B.walk, B.read] },
  { ask: 'Какой торт хочет кот?', options: ['Рыбный', 'Сырный', 'Никакой'], right: 0, line: 9, icons: [T.fish, B.cheese, T.burnt] },
]
// line — номер реплики-ответа с нуля
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  umbrella: { 1: [
    { ask: 'Чего не взял Бомбора?', options: ['Денег', 'Зонта', 'Телефона'], right: 1, line: 1, icons: [T.money, T.umbrella, T.phone] },
    { ask: 'Где куртка?', options: ['Дома', 'В автобусе', 'У кота'], right: 0, line: 5, icons: [T.house, T.bus, who('c')] },
    { ask: 'Где был кот?', options: ['Во дворе', 'В магазине', 'Дома'], right: 2, line: 6, icons: [B.park, B.shop, T.house] },
  ] },
  bus: { 2: [
    { ask: 'Что случилось?', options: ['Автобус сломался', 'Автобус ушёл', 'Начался дождь'], right: 1, line: 1, icons: [T.hammer, T.bus, T.rain] },
    { ask: 'Что Бомбора делал вчера?', options: ['Смотрел фильм', 'Спал', 'Работал'], right: 0, line: 4, icons: [T.tv, B.sleep, B.work] },
    { ask: 'Почему не поедут на такси?', options: ['Такси нет', 'Слишком далеко', 'Деньги дома'], right: 2, line: 6, icons: [T.taxi, B.far, T.money] },
  ] },
  cake: { 3: CAKE_QS, 4: CAKE_QS },
  train: { 5: [
    { ask: 'Когда поезд?', options: ['В восемь', 'В девять', 'В десять'], right: 1, line: 0 },
    { ask: 'Чего не сделал Бомбора?', options: ['Не купил билеты', 'Не взял зонт', 'Не позвонил'], right: 0, line: 4, icons: [T.ticket, T.umbrella, T.phone] },
    { ask: 'У кого есть билет?', options: ['У Нино', 'Ни у кого', 'У кота'], right: 2, line: 7, icons: [who('n'), T.late, who('c')] },
  ] },
  mama: { 5: [
    { ask: 'Что забыл Бомбора?', options: ['Купить хлеб', 'Позвонить маме', 'Закрыть дверь'], right: 1, line: 1, icons: [B.bread, T.phone, T.door] },
    { ask: 'Что советует Нино?', options: ['Сказать правду', 'Купить билет', 'Подождать'], right: 0, line: 8, icons: [T.bubble, T.ticket, T.late] },
    { ask: 'Кто уже позвонил?', options: ['Нино', 'Никто', 'Кот'], right: 2, line: 9, icons: [who('n'), T.late, who('c')] },
  ] },
}
