// «Истории на слух» модуля «Наш двор»: только данные. Озвучка:
// node scripts/audio/gen-clips.mjs plans-yard --story all --data src/a2/plans-yard/stories.ts
// Каждая реплика — целая строка таблицы проверки (material.json): предложение Tatoeba (tat — номер), строка корпуса
// OpenSubtitles или Википедии (источник — в таблице) либо ⚑п, склеенное по образцу. Сами истории собраны из них.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, QPICS, STORY_CSS } from './storyArt'

/** «Новый сосед» (урок 4, ступень 1: комикс с переводом). */
const MEET: StoryDef = {
  id: 'meet', title: 'Новый сосед', place: 'yard', css: STORY_CSS, frames: FRAMES.meet,
  lines: [
    { who: 'grand', frame: 0, ka: 'თქვენ ახალი მეზობელი ხართ?', ru: 'Вы новый сосед?', gloss: { 'თქვენ': 'вы', 'ახალი': 'новый', 'მეზობელი': 'сосед', 'ხართ': 'есть (вы)' } },
    { who: 'bombora', frame: 0, ka: 'დიახ, ბატონო.', ru: 'Да, уважаемый.', gloss: { 'დიახ': 'да', 'ბატონო': 'уважаемый' } },
    { who: 'kid', frame: 1, ka: 'რა გქვია?', ru: 'Как тебя зовут?', gloss: { 'რა': 'как', 'გქვია': 'тебя зовут' } },
    { who: 'bombora', frame: 1, ka: 'მე მქვია ბომბორა.', ru: 'Меня зовут Бомбора.', gloss: { 'მე': 'меня', 'მქვია': 'зовут', 'ბომბორა': 'Бомбора' } }, // ⚑п
    { who: 'nino', frame: 2, tat: 8470706, ka: 'გამარჯობა, მეგობარო!', ru: 'Привет, друг!', gloss: { 'გამარჯობა': 'привет', 'მეგობარო': 'друг' } },
    { who: 'old', frame: 2, ka: 'დაჯექი, მეგობარო.', ru: 'Садись, друг.', gloss: { 'დაჯექი': 'садись', 'მეგობარო': 'друг' } },
    { who: 'bombora', frame: 3, tat: 8491328, ka: 'დიდი მადლობა, მასწავლებელო!', ru: 'Большое спасибо, учитель!', gloss: { 'დიდი': 'большое', 'მადლობა': 'спасибо', 'მასწავლებელო': 'учитель' } },
    { who: 'nino', frame: 3, ka: 'მადლობა, ბავშვებო.', ru: 'Спасибо, дети.', gloss: { 'მადლობა': 'спасибо', 'ბავშვებო': 'дети' } },
  ],
}

/** «Где кот?» (урок 9, ступень 3: картинки и голос). */
const CAT: StoryDef = {
  id: 'cat', title: 'Где кот?', place: 'yard', css: STORY_CSS, frames: FRAMES.cat,
  lines: [
    { who: 'nino', frame: 0, ka: 'კატა სად წავიდა?', ru: 'Куда ушёл кот?' }, // ⚑п
    { who: 'kid', frame: 0, tat: 11330903, ka: 'კატა მანქანის ქვეშაა.', ru: 'Кот под машиной.' },
    { who: 'bombora', frame: 1, tat: 8486143, ka: 'ეს ჩვენი კატა არ არის.', ru: 'Это не наш кот.' },
    { who: 'grand', frame: 1, tat: 8483199, ka: 'ის გაიქცა კარისკენ.', ru: 'Он побежал к двери.' },
    { who: 'nino', frame: 2, tat: 8477661, ka: 'მოდი აქ.', ru: 'Иди сюда.' },
    { who: 'old', frame: 2, ka: 'კატა მოვიდა.', ru: 'Кот пришёл.' },
    { who: 'kid', frame: 3, tat: 11248425, ka: 'სკამზე კატა არის.', ru: 'На стуле кот.' },
    { who: 'bombora', frame: 3, tat: 8470706, ka: 'გამარჯობა, მეგობარო!', ru: 'Привет, друг!' },
  ],
}

/** «Кто разбил стекло?» (урок 13, ступень 4: кадры по порядку). */
const GLASS: StoryDef = {
  id: 'glass', title: 'Кто разбил стекло?', place: 'yard', css: STORY_CSS, frames: FRAMES.glass,
  lines: [
    { who: 'old', frame: 0, tat: 13301132, ka: 'ვინ დალია ჩემი ყავა?', ru: 'Кто выпил мой кофе?' },
    { who: 'kid', frame: 0, ka: 'იმან დალია.', ru: 'Вон тот выпил.' }, // ⚑п
    { who: 'grand', frame: 1, tat: 12617152, ka: 'ვინ გატეხა მინა?', ru: 'Кто разбил стекло?' },
    { who: 'nino', frame: 1, ka: 'ამან გატეხა.', ru: 'Вот этот разбил.' }, // ⚑п
    { who: 'bombora', frame: 2, ka: 'ბოდიში, მეგობარო.', ru: 'Прости, друг.' },
    { who: 'nino', frame: 2, tat: 8459712, ka: 'რის შესახებ საუბრობს ის?', ru: 'О чём он говорит?' },
    { who: 'old', frame: 3, tat: 11652279, ka: 'მე ყველაფერი ვიცი მის შესახებ.', ru: 'Я знаю о нём всё.' },
    { who: 'grand', frame: 3, ka: 'დაჯექი, მეგობარო.', ru: 'Садись, друг.' },
  ],
}

export const STORIES: StoryDef[] = [MEET, CAT, GLASS]
export const STORY = { meet: MEET, cat: CAT, glass: GLASS }

// варианты пишутся верным первым; rot сдвигает их по кругу и меняет ключи картинок на сами картинки (SVG)
const rot = (q0: StoryQ, k: number): StoryQ => {
  const q = { ...q0, icons: q0.icons?.map((c) => QPICS[c]) }
  const n = q.options.length, at = (i: number) => (i + k) % n, idx = [...Array(n).keys()].map((i) => (i - k + n * 2) % n)
  return { ...q, options: idx.map((i) => q.options[i]), icons: q.icons && idx.map((i) => q.icons![i]), who: q.who && idx.map((i) => q.who![i]), right: at(q.right) }
}
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  meet: { 1: [
    rot({ ask: 'О чём спросил дедушка?', options: ['ты новый сосед?', 'ты врач?', 'где кот?'], icons: ['n_neighbor', 'n_doctor', 'cat_car'], right: 0, line: 0 }, 1),
    rot({ ask: 'Кто сказал «садись, друг»?', options: ['бабушка', 'Нино', 'малыш'], who: ['old', 'nino', 'kid'], right: 0, line: 5 }, 2),
    rot({ ask: 'Кого поблагодарил Бомбора?', options: ['учителя', 'врача', 'повара'], icons: ['c_teacher', 'c_doctor', 'n_cook'], right: 0, line: 6 }, 0),
  ] },
  cat: { 3: [
    rot({ ask: 'Где малыш увидел кота?', options: ['под машиной', 'под столом', 'над дверью'], icons: ['p_car_under', 'p_table_under', 'p_door_over'], right: 0, line: 1 }, 1),
    rot({ ask: 'Куда побежал кот?', options: ['к двери', 'к дереву', 'к дому'], icons: ['g_door', 'g_tree', 'g_house'], right: 0, line: 3 }, 2),
    rot({ ask: 'Где кот нашёлся?', options: ['на стуле', 'под лестницей', 'под деревом'], icons: ['chair_cat', 'p_stairs_under', 'p_tree_under'], right: 0, line: 6 }, 0),
  ] },
  glass: { 4: [
    rot({ ask: 'Что пропало у бабушки?', options: ['кофе', 'ключ', 'хачапури'], icons: ['my_coffee', 'key_y', 'khach_y'], right: 0, line: 0 }, 1),
    rot({ ask: 'Что показала Нино: кто разбил стекло?', options: ['этот, рядом', 'тот, вдали'], icons: ['aman', 'iman'], right: 0, line: 3 }, 1),
    rot({ ask: 'Кто сказал «я знаю о нём всё»?', options: ['бабушка', 'дедушка', 'Нино'], who: ['old', 'grand', 'nino'], right: 0, line: 6 }, 2),
  ] },
}
