// «Истории на слух» модуля «Ни разу не был» (план B2.1, раздел 2.6): только данные. Их играет storyListen, читает экзамен
// «Рубеж B2» (b2/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs say-never --story all
// Реплики — копией из плана (вердикты — ka-check/step-1.tsv), собраны скриптом. Бомбора и кот — он, Нино — она. Кадры — storyArt.ts.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { ART, THINGS as T } from './art'
import { bomboraHead, catBody } from '../../lessonkit/puppets'
import { svgOf } from './sprites'

export const STORIES: StoryDef[] = [
  {
    id: 'khinkali', title: 'Первые хинкали', place: 'cafe', css: STORY_CSS, frames: FRAMES.khinkali,
    lines: [
      { who: 'nino', frame: 0, ka: 'ხინკალი გიჭამია?', ru: 'Ты ел хинкали?', gloss: { 'ხინკალი': 'хинкали', 'გიჭამია': 'тебе доводилось есть' } },
      { who: 'bombora', frame: 0, ka: 'არა, არასდროს.', ru: 'Нет, ни разу.', gloss: { 'არა': 'нет', 'არასდროს': 'ни разу' } },
      { who: 'nino', frame: 0, ka: 'წავიდეთ!', ru: 'Пойдём!', gloss: { 'წავიდეთ': 'пойдём' } },
      { who: 'bombora', frame: 1, ka: 'რა დიდია!', ru: 'Какие большие!', gloss: { 'რა': 'какие', 'დიდია': 'большие' } },
      { who: 'nino', frame: 1, ka: 'ხელით ჭამე!', ru: 'Ешь руками!', gloss: { 'ხელით': 'руками', 'ჭამე': 'ешь' } },
      { who: 'bombora', frame: 2, ka: 'ასეთი გემრიელი ხინკალი არასდროს მიჭამია!', ru: 'Таких вкусных хинкали я ещё никогда не ел!', gloss: { 'ასეთი გემრიელი': 'такие вкусные', 'ხინკალი': 'хинкали', 'არასდროს მიჭამია': 'я никогда не ел' } },
      { who: 'nino', frame: 3, ka: 'და შენ?', ru: 'А ты?', gloss: { 'და': 'а', 'შენ': 'ты' } },
      { who: 'cat', frame: 3, ka: 'მე ყოველდღე ვჭამ!', ru: 'А я ем каждый день!', gloss: { 'მე': 'я', 'ყოველდღე': 'каждый день', 'ვჭამ': 'ем' } },
    ],
  },
  {
    id: 'where', title: 'Кто где был', place: 'yard', css: STORY_CSS, frames: FRAMES.where,
    lines: [
      { who: 'nino', frame: 0, ka: 'თბილისში ყოფილხარ?', ru: 'Ты бывал в Тбилиси?' },
      { who: 'bombora', frame: 0, ka: 'კი, ვყოფილვარ.', ru: 'Да, бывал.' },
      { who: 'nino', frame: 1, ka: 'სვანეთში ყოფილხარ?', ru: 'А в Сванети бывал?' },
      { who: 'bombora', frame: 1, ka: 'სვანეთში არასდროს ვყოფილვარ.', ru: 'В Сванети я ни разу не был.' },
      { who: 'nino', frame: 2, ka: 'ზღვა გინახავს?', ru: 'А море ты видел?' },
      { who: 'bombora', frame: 2, ka: 'ბევრჯერ მინახავს.', ru: 'Много раз видел.' },
      { who: 'nino', frame: 3, ka: 'და კატა?', ru: 'А кот?' },
      { who: 'bombora', frame: 3, ka: 'კატა ზღვაზე არასდროს ყოფილა.', ru: 'Кот ни разу не был на море.' },
      { who: 'cat', frame: 3, ka: 'მე სახლი მიყვარს.', ru: 'Я люблю дом.' },
    ],
  },
  {
    id: 'milk', title: 'Белое молоко', place: 'yard', css: STORY_CSS, frames: FRAMES.milk,
    lines: [
      { who: 'nino', frame: 0, ka: 'თოვლი მოდის!', ru: 'Идёт снег!' },
      { who: 'cat', frame: 0, ka: 'ეს რა არის?', ru: 'Что это?' },
      { who: 'nino', frame: 1, ka: 'თოვლი არასდროს გინახავს?', ru: 'Ты ни разу не видел снега?' },
      { who: 'cat', frame: 1, ka: 'ჯერ არ მინახავს.', ru: 'Ещё не видел.' },
      { who: 'nino', frame: 2, ka: 'წავიდეთ ეზოში!', ru: 'Пойдём во двор!' },
      { who: 'cat', frame: 2, ka: 'ცივია!', ru: 'Холодный!' },
      { who: 'nino', frame: 3, ka: 'მოგწონს?', ru: 'Нравится?' },
      { who: 'cat', frame: 4, ka: 'ასეთი ცივი რძე არასდროს დამილევია!', ru: 'Такого холодного молока я ещё никогда не пил!' },
    ],
  },
  {
    id: 'voice', title: 'Голосовое из Сванети', place: 'village', css: STORY_CSS, frames: FRAMES.voice,
    lines: [
      { who: 'nino', frame: 0, ka: 'ბომბორა, გამარჯობა!', ru: 'Бомбора, привет!' },
      { who: 'nino', frame: 0, ka: 'სვანეთში ვარ.', ru: 'Я в Сванети.' },
      { who: 'nino', frame: 0, ka: 'აქ არასდროს ვყოფილვარ.', ru: 'Я здесь ни разу не была.' },
      { who: 'nino', frame: 1, ka: 'ასეთი მაღალი მთები არასდროს მინახავს!', ru: 'Таких высоких гор я ещё никогда не видела!' },
      { who: 'nino', frame: 2, ka: 'კუბდარი გაგისინჯავს?', ru: 'Ты пробовал кубдари?' },
      { who: 'nino', frame: 2, ka: 'ძალიან გემრიელია.', ru: 'Очень вкусно.' },
      { who: 'nino', frame: 3, ka: 'ცხენზე არასდროს ვმჯდარვარ.', ru: 'Я ни разу не сидела на лошади.' },
      { who: 'nino', frame: 4, ka: 'ცოტა მეშინია.', ru: 'Мне немного страшно.' },
      { who: 'nino', frame: 4, ka: 'მალე მოვალ!', ru: 'Скоро приеду!' },
    ],
  },
  {
    id: 'evening', title: 'Вечер лимонада', place: 'kitchen', css: STORY_CSS, frames: FRAMES.evening,
    lines: [
      { who: 'nino', frame: 0, ka: 'ვითამაშოთ!', ru: 'Давайте играть!' },
      { who: 'bombora', frame: 1, ka: 'არასდროს მიცეკვია.', ru: 'Я ни разу не танцевал.' },
      { who: 'cat', frame: 1, ka: 'ტყუილია!', ru: 'Враньё!' },
      { who: 'cat', frame: 2, ka: 'გუშინ იცეკვე!', ru: 'Ты вчера танцевал!' },
      { who: 'bombora', frame: 2, ka: 'ვის უნახავს?', ru: 'А кто видел?' },
      { who: 'cat', frame: 2, ka: 'მე ვნახე!', ru: 'Я видел!' },
      { who: 'cat', frame: 3, ka: 'თევზი არასდროს მომიპარავს!', ru: 'Я ни разу не крал рыбу!' },
      { who: 'nino', frame: 3, ka: 'ეს რა არის?', ru: 'А это что?' },
      { who: 'cat', frame: 3, ka: 'ეს თევზია.', ru: 'Это рыба.' },
      { who: 'nino', frame: 4, ka: 'თურმე მოგიპარავს!', ru: 'Оказывается, украл!' },
    ],
  },
]
/** История по id — для движка. */
export const STORY = Object.fromEntries(STORIES.map((s) => [s.id, s])) as Record<string, StoryDef>

const who = (w: 'b' | 'c' | 'n') => w === 'b' ? `<svg viewBox="20 6 160 160" aria-hidden="true">${bomboraHead('happy')}</svg>` : w === 'c' ? catBody('happy').replace('viewBox="0 0 160 200"', 'viewBox="28 14 104 112"') : svgOf('n_happy').replace(/viewBox="[^"]+"/, 'viewBox="14 2 92 92"')
// line — номер реплики-ответа с нуля
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  khinkali: { 1: [
    { ask: 'Ел ли Бомбора хинкали раньше?', options: ['Много раз', 'Ни разу', 'Один раз'], right: 1, line: 1, icons: [ART.many, ART.never, ART.once] },
    { ask: 'Как их надо есть?', options: ['Руками', 'Вилкой', 'Ложкой'], right: 0, line: 4, icons: [T.hand, T.fork, T.spoon] },
    { ask: 'Как часто ест хинкали кот?', options: ['Никогда', 'Только летом', 'Каждый день'], right: 2, line: 7, icons: [ART.never, T.sun, T.day] },
  ] },
  where: { 2: [
    { ask: 'Где Бомбора бывал?', options: ['В Тбилиси', 'В Сванети', 'Нигде'], right: 0, line: 1, icons: [T.tbil, T.svan, ART.never] },
    { ask: 'Сколько раз он видел море?', options: ['Ни разу', 'Один раз', 'Много раз'], right: 2, line: 5, icons: [ART.never, ART.once, ART.many] },
    { ask: 'Почему кот не был на море?', options: ['Боится поезда', 'Любит дом', 'Не умеет плавать'], right: 1, line: 8, icons: [T.train, T.house, T.sea] },
  ] },
  milk: { 3: [
    { ask: 'Что кот видит впервые?', options: ['Море', 'Молоко', 'Снег'], right: 2, line: 3, icons: [T.sea, T.milk, T.snow] },
    { ask: 'Куда пошли?', options: ['Во двор', 'В кафе', 'К морю'], right: 0, line: 4, icons: [T.yard, T.khink, T.sea] },
    { ask: 'За что кот принял снег?', options: ['За подушку', 'За молоко', 'За сыр'], right: 1, line: 7, icons: [T.pillow, T.milk, T.cheese] },
  ], 4: [
    { ask: 'Какой снег на вкус кота?', options: ['Сладкий', 'Холодный', 'Как рыба'], right: 1, line: 7, icons: [T.sweet, T.snow, T.fish] },
    { ask: 'Куда Нино позвала кота?', options: ['Во двор', 'В горы', 'В кафе'], right: 0, line: 4, icons: [T.yard, T.mta, T.khink] },
  ] },
  voice: { 5: [
    { ask: 'Где Нино?', options: ['В Батуми', 'В Сванети', 'В Кахети'], right: 1, line: 1, icons: [T.bat, T.svan, T.kakh] },
    { ask: 'Была ли она там раньше?', options: ['Ни разу', 'Один раз', 'Много раз'], right: 0, line: 2, icons: [ART.never, ART.once, ART.many] },
    { ask: 'О какой еде она спрашивает Бомбору?', options: ['О хинкали', 'О чурчхеле', 'О кубдари'], right: 2, line: 4, icons: [T.khink, T.church, T.kubdari] },
    { ask: 'Чего она немного боится?', options: ['Высоких гор', 'Сесть на лошадь', 'Кота'], right: 1, line: 6, icons: [T.mta, T.horse, who('c')] },
  ] },
  evening: { 5: [
    { ask: 'Что сказал Бомбора?', options: ['Ни разу не пел', 'Ни разу не танцевал', 'Ни разу не ел хинкали'], right: 1, line: 1, icons: [T.song, T.dance, T.khink] },
    { ask: 'Кто видел его танец?', options: ['Кот', 'Нино', 'Никто'], right: 0, line: 5, icons: [who('c'), who('n'), ART.never] },
    { ask: 'В чём клялся кот?', options: ['Не пил молоко', 'Не танцевал', 'Не крал рыбу'], right: 2, line: 6, icons: [T.milk, T.dance, T.fish] },
    { ask: 'Что нашла Нино?', options: ['Торт', 'Рыбу', 'Ключ'], right: 1, line: 8, icons: [T.cake, T.fish, T.key] },
  ] },
}
