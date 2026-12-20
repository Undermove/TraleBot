// «Истории на слух» модуля «В детстве» (план B1, разделы 4.3 и 5.6): только данные. Их играет storyListen,
// читает экзамен «Рубеж B1» (b1/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs before-child --story all
// Тексты — копией из таблицы 17.1 плана (строки ✔п подтверждены «Проверкой 20.12», ka-check-b1/17.1.tsv).
// Реплика без номера Tatoeba (tat) собрана из материала — она ⚑ (составная), так и помечено у каждой истории.
// Кадры (живые сцены, кукла Бомборы, свои движения) — в storyArt.ts.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { QPICS } from './pics'

/** История А «Старый альбом» (урок 2, ступень 1: комикс с переводом). ⚑ кроме #8493684 и #10854427. */
const ALBUM: StoryDef = {
  id: 'album', title: 'Старый альбом', place: 'village', css: STORY_CSS, frames: FRAMES.album,
  lines: [
    { who: 'bombora', frame: 0, ka: 'ეს რა არის?', ru: 'Что это?', gloss: { 'ეს': 'это', 'რა': 'что', 'არის': 'есть' } },
    { who: 'nino', frame: 0, tat: 8493684, ka: 'ეს ძველი სურათია.', ru: 'Это старая фотография.', gloss: { 'ეს': 'это', 'ძველი': 'старая', 'სურათია': 'фотография (это)' } },
    { who: 'nino', frame: 1, ka: 'ეს ჩემი ბებიაა.', ru: 'Это моя бабушка.', gloss: { 'ეს': 'это', 'ჩემი': 'моя', 'ბებიაა': 'бабушка (это)' } },
    { who: 'nino', frame: 1, ka: 'ბებია სოფელში ცხოვრობდა.', ru: 'Бабушка жила в деревне.', gloss: { 'ბებია': 'бабушка', 'სოფელში': 'в деревне', 'ცხოვრობდა': 'жила (подолгу)' } },
    { who: 'nino', frame: 2, ka: 'როცა ბავშვი ვიყავი, ზაფხულში სოფელში ვცხოვრობდი.', ru: 'Когда я была маленькой, летом я жила в деревне.', gloss: { 'როცა': 'когда', 'ბავშვი': 'ребёнок', 'ვიყავი': 'я была', 'ზაფხულში': 'летом', 'სოფელში': 'в деревне', 'ვცხოვრობდი': 'я жила (подолгу)' } },
    { who: 'nino', frame: 2, tat: 10854427, ka: 'ეს ის სახლია, სადაც ბავშვობაში ვცხოვრობდი.', ru: 'Это дом, где я жила в детстве.', gloss: { 'ეს': 'это', 'ის': 'тот', 'სახლია': 'дом (это)', 'სადაც': 'где', 'ბავშვობაში': 'в детстве', 'ვცხოვრობდი': 'я жила (подолгу)' } },
    { who: 'bombora', frame: 3, ka: 'სოფელში ძაღლი გყავდა?', ru: 'У тебя была собака в деревне?', gloss: { 'სოფელში': 'в деревне', 'ძაღლი': 'собака', 'გყავდა': 'у тебя была' } },
    { who: 'nino', frame: 3, ka: 'კი, ძაღლი მყავდა.', ru: 'Да, у меня была собака.', gloss: { 'კი': 'да', 'ძაღლი': 'собака', 'მყავდა': 'у меня была' } },
  ],
}

/** История Б «А ты где жил?» (урок 5, ступень 2: без перевода, перевод — долгим нажатием). ⚑ все, кроме строки 2 (✔¹ GeorgianImperfect). */
const WHERE: StoryDef = {
  id: 'where', title: 'А ты где жил?', place: 'village', css: STORY_CSS, frames: FRAMES.where,
  lines: [
    { who: 'nino', frame: 0, ka: 'შენ სად ცხოვრობდი?', ru: 'А ты где жил?' },
    { who: 'bombora', frame: 0, ka: 'ადრე სოფელში ვცხოვრობდი.', ru: 'Раньше я жил в деревне.' },
    { who: 'bombora', frame: 1, ka: 'სოფელში ძროხა გვყავდა.', ru: 'В деревне у нас была корова.' },
    { who: 'bombora', frame: 2, ka: 'ბებია პურს აცხობდა.', ru: 'Бабушка пекла хлеб.' },
    { who: 'bombora', frame: 3, ka: 'ბაბუა ბაღში მუშაობდა.', ru: 'Дедушка работал в саду.' },
    { who: 'bombora', frame: 3, ka: 'მე ეზოში ვთამაშობდი.', ru: 'Я играл во дворе.' },
    { who: 'nino', frame: 4, ka: 'ახლა?', ru: 'А сейчас?' },
    { who: 'bombora', frame: 4, ka: 'ახლა ქალაქში ვცხოვრობ.', ru: 'Сейчас я живу в городе.' },
  ],
}

/** История В «Собака детства» (урок 7 — ступень 3, урок 9 — ступень 4). ⚑ все. */
const DOG: StoryDef = {
  id: 'dog', title: 'Собака детства', place: 'yard', css: STORY_CSS, frames: FRAMES.dog,
  lines: [
    { who: 'nino', frame: 0, ka: 'ბავშვობაში ძაღლი გყავდა?', ru: 'В детстве у тебя была собака?' },
    { who: 'bombora', frame: 0, ka: 'კი, მყავდა.', ru: 'Да, была.' },
    { who: 'bombora', frame: 0, ka: 'ძაღლი შავი იყო.', ru: 'Собака была чёрная.' },
    { who: 'bombora', frame: 1, ka: 'ძაღლს ბურთი უყვარდა.', ru: 'Собака любила мяч.' },
    { who: 'bombora', frame: 1, ka: 'ყოველდღე ეზოში ვთამაშობდით.', ru: 'Каждый день мы играли во дворе.' },
    { who: 'nino', frame: 2, ka: 'სკოლაში დადიოდი?', ru: 'Ты ходил в школу?' },
    { who: 'bombora', frame: 2, ka: 'კი, სკოლაში ფეხით დავდიოდი.', ru: 'Да, в школу я ходил пешком.' },
    { who: 'bombora', frame: 2, ka: 'ძაღლი ყოველთვის ჩემთან ერთად მოდიოდა.', ru: 'Собака всегда шла со мной.' },
    { who: 'nino', frame: 3, ka: 'მე კატა მყავდა.', ru: 'А у меня была кошка.' },
  ],
}

/** История Г «Лето у бабушки» (урок 12, ступень 5: голосовое). ⚑ все, кроме «ჭამე!» (✔). */
const SUMMER: StoryDef = {
  id: 'summer', title: 'Лето у бабушки', place: 'village', css: STORY_CSS, frames: FRAMES.summer,
  lines: [
    { who: 'nino', frame: 0, ka: 'ზაფხულში ბებიასთან დავდიოდი.', ru: 'Летом я ездила к бабушке.' },
    { who: 'nino', frame: 0, ka: 'დილით ადრე ვიღვიძებდი.', ru: 'Утром я рано просыпалась.' },
    { who: 'old', frame: 1, ka: 'ჭამე!', ru: 'Ешь!' },
    { who: 'nino', frame: 1, ka: 'ბებია პურს აცხობდა, მე ხილს ვკრეფდი.', ru: 'Бабушка пекла хлеб, я собирала фрукты.' },
    { who: 'nino', frame: 2, ka: 'მერე ეზოში ვთამაშობდი.', ru: 'Потом я играла во дворе.' },
    { who: 'nino', frame: 3, ka: 'საღამოს ბაბუა წიგნს კითხულობდა.', ru: 'Вечером дедушка читал книгу.' },
    { who: 'nino', frame: 3, ka: 'მე ვუსმენდი.', ru: 'Я слушала.' },
    { who: 'nino', frame: 4, ka: 'ზამთარში ქალაქში ვცხოვრობდი.', ru: 'Зимой я жила в городе.' },
    { who: 'nino', frame: 4, ka: 'ზაფხული ყოველთვის მიყვარდა.', ru: 'Лето я всегда любила.' },
  ],
}

/** История Д «В школу» (урок 13, ступень 5). ⚑ все, кроме «რატომ?» (✔). */
const SCHOOL: StoryDef = {
  id: 'school', title: 'В школу', place: 'yard', css: STORY_CSS, frames: FRAMES.school,
  lines: [
    { who: 'nino', frame: 0, ka: 'სკოლა ახლოს იყო.', ru: 'Школа была близко.' },
    { who: 'nino', frame: 1, ka: 'ყოველ დილით შვიდ საათზე ვიღვიძებდი.', ru: 'Каждое утро я просыпалась в семь.' },
    { who: 'nino', frame: 2, ka: 'ჩაის ვსვამდი და სკოლაში მივდიოდი.', ru: 'Пила чай и шла в школу.' },
    { who: 'nino', frame: 3, ka: 'ჩემი მასწავლებელი ძალიან კარგი იყო.', ru: 'Моя учительница была очень хорошая.' },
    { who: 'bombora', frame: 4, ka: 'რა გიყვარდა?', ru: 'Что ты любила?' },
    { who: 'nino', frame: 4, ka: 'წიგნები მიყვარდა.', ru: 'Я любила книги.' },
    { who: 'nino', frame: 4, ka: 'ბევრს ვკითხულობდი.', ru: 'Я много читала.' },
    { who: 'nino', frame: 5, ka: 'ფეხბურთს არ ვთამაშობდი.', ru: 'В футбол я не играла.' },
    { who: 'bombora', frame: 5, ka: 'რატომ?', ru: 'Почему?' },
    { who: 'nino', frame: 5, ka: 'არ მიყვარდა!', ru: 'Не любила!' },
  ],
}

/** История Е «Как мы познакомились» (урок 15, ступень 5 — первый вопрос финала). ⚑ все. */
const MET: StoryDef = {
  id: 'met', title: 'Как мы познакомились', place: 'yard', css: STORY_CSS, frames: FRAMES.met,
  lines: [
    { who: 'nino', frame: 0, ka: 'ადრე სად ცხოვრობდი?', ru: 'Где ты жил раньше?' },
    { who: 'bombora', frame: 1, ka: 'ბავშვობაში სოფელში ვცხოვრობდი.', ru: 'В детстве я жил в деревне.' },
    { who: 'nino', frame: 1, ka: 'ძაღლი გყავდა?', ru: 'У тебя была собака?' },
    { who: 'bombora', frame: 1, ka: 'კი, მყავდა.', ru: 'Да, была.' },
    { who: 'bombora', frame: 2, ka: 'ახლა კატა მყავს.', ru: 'Теперь у меня кот.' },
    { who: 'bombora', frame: 3, ka: 'ეს მე ვარ!', ru: 'Это я!' },
    { who: 'nino', frame: 3, ka: 'შენ რა გიყვარდა?', ru: 'А что ты любил?' },
    { who: 'bombora', frame: 4, ka: 'ზღვა მიყვარდა. ყოველ ზაფხულს ზღვაზე დავდიოდით.', ru: 'Я любил море. Каждое лето мы ездили на море.' },
    { who: 'bombora', frame: 4, ka: 'ახლა ზღვასთან ვცხოვრობ!', ru: 'А теперь я живу у моря!' },
  ],
}

export const STORIES: StoryDef[] = [ALBUM, WHERE, DOG, SUMMER, SCHOOL, MET]
export const STORY = { album: ALBUM, where: WHERE, dog: DOG, summer: SUMMER, school: SCHOOL, met: MET }

const p = (k: string) => QPICS[k]
// варианты пишутся верным первым; rot сдвигает их по кругу, чтобы верный стоял на разных местах
const rot = (q: StoryQ, k: number): StoryQ => {
  const n = q.options.length, at = (i: number) => (i + k) % n, idx = [...Array(n).keys()].map((i) => (i - k + n * 2) % n)
  return { ...q, options: idx.map((i) => q.options[i]), icons: q.icons && idx.map((i) => q.icons![i]), who: q.who && idx.map((i) => q.who![i]), right: at(q.right) }
}
// Вопросы по ступеням — раздел 5.6 плана; line — реплика (с нуля), которая отвечает.
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  album: {
    1: [
      rot({ ask: 'Где жила бабушка?', options: ['в деревне', 'в городе', 'у моря'], icons: [p('village'), p('city'), p('sea')], right: 0, line: 3 }, 0),
      rot({ ask: 'Когда Нино жила в деревне?', options: ['летом', 'зимой', 'всегда'], icons: [p('summer'), p('winter'), p('always')], right: 0, line: 4 }, 1),
      rot({ ask: 'Кто был у Нино в деревне?', options: ['собака', 'кошка', 'корова'], icons: [p('dog'), p('cat'), p('cow')], right: 0, line: 7 }, 2),
    ],
  },
  where: {
    2: [
      rot({ ask: 'Что делала бабушка?', options: ['пекла хлеб', 'работала в саду', 'играла'], icons: [p('bread'), p('garden'), p('ball')], right: 0, line: 3 }, 2),
      rot({ ask: 'Где Бомбора играл?', options: ['во дворе', 'в саду', 'в городе'], icons: [p('yard'), p('garden'), p('city')], right: 0, line: 5 }, 0),
      rot({ ask: 'Где Бомбора живёт сейчас?', options: ['в городе', 'в деревне', 'у моря'], icons: [p('city'), p('village'), p('sea')], right: 0, line: 7 }, 1),
    ],
  },
  dog: {
    3: [
      rot({ ask: 'Какого цвета была собака?', options: ['чёрная', 'белая', 'рыжая'], icons: [p('dog_black'), p('dog_white'), p('dog_red')], right: 0, line: 2 }, 1),
      rot({ ask: 'Что любила собака?', options: ['мяч', 'сыр', 'спать'], icons: [p('ball'), p('cheese'), p('sleep')], right: 0, line: 3 }, 2),
      rot({ ask: 'Кто сказал: «у меня была кошка»?', options: ['Нино', 'Бомбора', 'бабушка'], who: ['nino', 'bombora', 'old'], right: 0, line: 8 }, 0),
    ],
    4: [
      rot({ ask: 'Как Бомбора ходил в школу?', options: ['пешком', 'на автобусе', 'на поезде'], icons: [p('feet'), p('bus'), p('train')], right: 0, line: 6 }, 2),
      rot({ ask: 'Кто ходил с Бомборой в школу?', options: ['собака', 'кошка', 'бабушка'], icons: [p('dog'), p('cat'), p('grandma')], right: 0, line: 7 }, 1),
    ],
  },
  summer: {
    5: [
      rot({ ask: 'Что Нино делала утром у бабушки?', options: ['рано просыпалась', 'долго спала', 'ходила в школу'], icons: [p('alarm'), p('sleep'), p('school')], right: 0, line: 1 }, 1),
      rot({ ask: 'Что делал дедушка вечером?', options: ['читал книгу', 'пёк хлеб', 'работал в саду'], icons: [p('book'), p('bread'), p('garden')], right: 0, line: 5 }, 0),
      rot({ ask: 'Где Нино жила зимой?', options: ['в городе', 'в деревне', 'у моря'], icons: [p('city'), p('village'), p('sea')], right: 0, line: 7 }, 2),
      rot({ ask: 'Что Нино всегда любила?', options: ['лето', 'зиму', 'школу'], icons: [p('summer'), p('winter'), p('school')], right: 0, line: 8 }, 1),
    ],
  },
  school: {
    5: [
      rot({ ask: 'Во сколько Нино просыпалась?', options: ['в семь', 'в восемь', 'в шесть'], icons: [p('clock7'), p('clock8'), p('clock6')], right: 0, line: 1 }, 2),
      rot({ ask: 'Что Нино пила утром?', options: ['чай', 'кофе', 'молоко'], icons: [p('tea'), p('coffee'), p('milk')], right: 0, line: 2 }, 0),
      rot({ ask: 'Что Нино любила?', options: ['книги', 'футбол', 'море'], icons: [p('book'), p('ball'), p('sea')], right: 0, line: 5 }, 1),
      rot({ ask: 'Почему Нино не играла в футбол?', options: ['не любила', 'не было мяча', 'было некогда'], icons: [p('no'), p('ball_none'), p('clock_busy')], right: 0, line: 9 }, 2),
    ],
  },
  met: {
    5: [
      rot({ ask: 'Кто живёт у Бомборы теперь?', options: ['кот', 'собака', 'корова'], icons: [p('cat'), p('dog'), p('cow')], right: 0, line: 4 }, 1),
      rot({ ask: 'Куда Бомбора ездил каждое лето?', options: ['на море', 'к бабушке', 'в горы'], icons: [p('sea'), p('grandma'), p('mount')], right: 0, line: 7 }, 2),
      rot({ ask: 'Где Бомбора живёт сейчас?', options: ['у моря', 'в деревне', 'в горах'], icons: [p('sea'), p('village'), p('mount')], right: 0, line: 8 }, 0),
    ],
  },
}
