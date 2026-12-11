// Данные модуля «Выходные»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs past-weekend).
// Грузинский — только копией из таблицы материала плана (раздел 16.3, снимок — material.json рядом).
// ⚑ — фраза составная (каждое слово есть в таблице, целиком в источниках не встречалась): покажут носителю.
// ⚑т — составлена по образцу плана «день · место · слово-действие» подстановкой места из той же таблицы.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf } from '../../lessonkit/clips'

const PL = ['pw-places'], WE = ['pw-we'], HOW = ['pw-how']

const WORDS: Record<string, Word> = {
  // ── знакомое из «Вчера» и «Кто это сделал» (формы «я», «ты», «он») — своя запись, чтобы модуль не зависел от соседей
  viqavi: { ka: 'ვიყავი', ru: 'я был', ic: 'solo' },
  tsavedi: { ka: 'წავედი', ru: 'я пошёл, поехал', ic: 'solo_go' },
  iqavi: { ka: 'იყავი', ru: 'ты был', ic: 'solo' },
  iqo: { ka: 'იყო', ru: 'он был; было', ic: 'solo' },
  tsavida: { ka: 'წავიდა', ru: 'он ушёл', ic: 'solo_go' },
  movida: { ka: 'მოვიდა', ru: 'он пришёл', ic: 'solo' },
  shevchame: { ka: 'შევჭამე', ru: 'я съел', ic: 'mtsvadi' },
  davlie: { ka: 'დავლიე', ru: 'я выпил', ic: 'wine' },
  vitamashe: { ka: 'ვითამაშე', ru: 'я поиграл', ic: 'ball' },
  tsavikitkhe: { ka: 'წავიკითხე', ru: 'я прочитал', ic: 'book' },
  vuqure: { ka: 'ვუყურე', ru: 'я посмотрел', ic: 'film' },
  shabats: { ka: 'შაბათს', ru: 'в субботу', ic: 'sat' },
  kviras: { ka: 'კვირას', ru: 'в воскресенье', ic: 'sun7' },
  saxlshi: { ka: 'სახლში', ru: 'дома, домой', ic: 'saxli' },
  gemrielia: { ka: 'გემრიელია', ru: 'вкусно', ic: 'khach' },
  kargi: { ka: 'კარგი', ru: 'хороший', ic: 'kargi' },
  tsudi: { ka: 'ცუდი', ru: 'плохой', ic: 'tsudi' },
  ara: { ka: 'არა', ru: 'нет', ic: 'no' },

  // ── урок 1
  viqavit: { ka: 'ვიყავით', ru: 'мы были', ic: 'gang', tags: WE },
  tsavedit: { ka: 'წავედით', ru: 'мы поехали', ic: 'bus_go', tags: WE },
  ertad: { ka: 'ერთად', ru: 'вместе', ic: 'together', tags: WE },
  zgvaze: { ka: 'ზღვაზე', ru: 'на море', ic: 'sea', tags: PL },
  kutaisshi: { ka: 'ქუთაისში', ru: 'в Кутаиси', ic: 'kut', tags: PL },
  tbilisshi: { ka: 'თბილისში', ru: 'в Тбилиси', ic: 'tbi', tags: PL },
  batumshi: { ka: 'ბათუმში', ru: 'в Батуми', ic: 'bat', tags: PL },
  // ── урок 2
  shabatkviras: { ka: 'შაბათ-კვირას', ru: 'на выходных', ic: 'weekend' },
  sopelshi: { ka: 'სოფელში', ru: 'в деревню', ic: 'vil', tags: PL },
  mtashi: { ka: 'მთაში', ru: 'в горы', ic: 'mta', tags: PL },
  // ── урок 3
  iqavit: { ka: 'იყავით', ru: 'вы были', ic: 'gang' },
  sad_iqavit: { ka: 'სად იყავით?', ru: 'где вы были?', ic: 'ask' },
  movedit: { ka: 'მოვედით', ru: 'мы приехали', ic: 'bus_come', tags: WE },
  dabrundit: { ka: 'დავბრუნდით', ru: 'мы вернулись', ic: 'bus_come' },
  // ── урок 4
  iqvnen: { ka: 'იყვნენ', ru: 'они были', ic: 'friends' },
  tsavidnen: { ka: 'წავიდნენ', ru: 'они уехали', ic: 'bus_go' },
  movidnen: { ka: 'მოვიდნენ', ru: 'они приехали', ic: 'bus_come' },
  megobrebi: { ka: 'მეგობრები', ru: 'друзья', ic: 'friends' },
  // ── урок 5
  marto: { ka: 'მარტო', ru: 'один', ic: 'solo' },
  megobrebtan_ertad: { ka: 'მეგობრებთან ერთად', ru: 'вместе с друзьями', ic: 'gang' },
  // ── урок 6
  shevchamet: { ka: 'შევჭამეთ', ru: 'мы съели', ic: 'eat_we', tags: WE },
  davliet: { ka: 'დავლიეთ', ru: 'мы выпили', ic: 'drink_we', tags: WE },
  mtsvadi: { ka: 'მწვადი', ru: 'шашлык', ic: 'mtsvadi' },
  gvino_davliet: { ka: 'ღვინო დავლიეთ', ru: 'мы выпили вина', ic: 'wine' }, // ⚑
  // ── урок 7
  vitamashet: { ka: 'ვითამაშეთ', ru: 'мы поиграли', ic: 'play_we', tags: WE },
  vimgheret: { ka: 'ვიმღერეთ', ru: 'мы спели', ic: 'song', tags: WE },
  vitsekvet: { ka: 'ვიცეკვეთ', ru: 'мы потанцевали', ic: 'dance', tags: WE },
  pekhburti: { ka: 'ფეხბურთი', ru: 'футбол', ic: 'ball' },
  // ── урок 8
  ar_viqavi: { ka: 'არ ვიყავი', ru: 'я не был', ic: 'no' },
  ar_tsavedi: { ka: 'არ წავედი', ru: 'я не поехал', ic: 'no_go' },
  kinoshi: { ka: 'კინოში', ru: 'в кино', ic: 'kino', tags: PL },
  teatrshi: { ka: 'თეატრში', ru: 'в театр', ic: 'teatri', tags: PL },
  // ── урок 9
  vnakhe: { ka: 'ვნახე', ru: 'я увидел, посмотрел', ic: 'eye' },
  pilms_vuqure: { ka: 'ფილმს ვუყურე', ru: 'я посмотрел фильм', ic: 'kino' },
  pilmi: { ka: 'ფილმი', ru: 'фильм', ic: 'film' },
  surati: { ka: 'სურათი', ru: 'фото, картина', ic: 'surati' },
  // ── урок 10
  ra_gaaketet: { ka: 'რა გააკეთეთ?', ru: 'что вы делали?', ic: 'ask' },
  // ── урок 11
  gemrieli_iqo: { ka: 'გემრიელი იყო', ru: 'было вкусно', ic: 'khach', tags: HOW },
  kargi_iqo: { ka: 'კარგი იყო', ru: 'было хорошо', ic: 'kargi', tags: HOW }, // ⚑
  dzalian: { ka: 'ძალიან', ru: 'очень', ic: 'very', tags: HOW },
  // ── урок 12
  amindi: { ka: 'ამინდი', ru: 'погода', ic: 'amindi', tags: HOW },
  tbili: { ka: 'თბილი', ru: 'тёплый', ic: 'sunny', tags: HOW },
  tsivi: { ka: 'ცივი', ru: 'холодный', ic: 'snowy', tags: HOW },
  tbili_amindi: { ka: 'თბილი ამინდი იყო', ru: 'была тёплая погода', ic: 'warm_day' },
  // ── урок 13
  lamazi: { ka: 'ლამაზი', ru: 'красивый', ic: 'lamazi', tags: HOW },
  saintereso: { ka: 'საინტერესო', ru: 'интересный', ic: 'saintereso', tags: HOW },
  rogor_iqo: { ka: 'როგორ იყო?', ru: 'как было?', ic: 'ask' }, // ⚑
}

/** Места поездки: ключ места на карте → слово «куда / где». */
export const PLACE_WORD: Record<string, string> = { sea: 'zgvaze', kut: 'kutaisshi', tbi: 'tbilisshi', vil: 'sopelshi', mta: 'mtashi', bat: 'batumshi' }

export interface TripDef { k: string; who: 'we' | 'i' | 'they'; to: string; day?: boolean; was?: boolean; neg?: boolean }
/** Фразы «Поездки»: кто, куда, в какой день. Ключ — он же ключ фразы и записи. */
export const TRIPS: TripDef[] = [
  { k: 't_we_sea', who: 'we', to: 'sea' }, { k: 't_we_kut', who: 'we', to: 'kut' }, { k: 't_we_tbi', who: 'we', to: 'tbi' },
  { k: 't_we_vil', who: 'we', to: 'vil' }, { k: 't_we_mta', who: 'we', to: 'mta' },
  { k: 't_sat_sea', who: 'we', to: 'sea', day: true }, { k: 't_sat_vil', who: 'we', to: 'vil', day: true }, { k: 't_sat_kut', who: 'we', to: 'kut', day: true },
  { k: 't_sun_tbi', who: 'we', to: 'tbi', day: true }, { k: 't_sun_mta', who: 'we', to: 'mta', day: true },
  { k: 't_was_sea', who: 'we', to: 'sea', was: true }, { k: 't_was_kut', who: 'we', to: 'kut', was: true }, { k: 't_was_mta', who: 'we', to: 'mta', was: true },
  { k: 't_i_sea', who: 'i', to: 'sea' }, { k: 't_i_kut', who: 'i', to: 'kut' }, { k: 't_i_tbi', who: 'i', to: 'tbi' }, { k: 't_i_vil', who: 'i', to: 'vil' }, { k: 't_i_mta', who: 'i', to: 'mta' },
  { k: 't_they_sea', who: 'they', to: 'sea', was: true }, { k: 't_they_kut', who: 'they', to: 'kut' }, { k: 't_they_tbi', who: 'they', to: 'tbi' },
  { k: 't_they_vil', who: 'they', to: 'vil' }, { k: 't_they_mta', who: 'they', to: 'mta' },
  { k: 't_not_sea', who: 'i', to: 'bat', neg: true }, { k: 't_not_mta', who: 'i', to: 'bat', neg: true },
  { k: 't_not_vil', who: 'i', to: 'bat', neg: true }, { k: 't_not_kut', who: 'i', to: 'bat', neg: true },
]
/** Второй ход поездки «туда — обратно». */
export const TRIP_BACK = 't_back'

export interface ShotDef { k: string; where: string; who?: 'i' | 'we'; what?: string }
/** Подписи «Собери кадр»: фон, герои, предмет. Ключ — он же ключ фразы и записи. */
export const SHOTS: ShotDef[] = [
  // два места: герои + фон
  { k: 'f_i_sea', where: 'sea', who: 'i' }, { k: 'f_we_sea', where: 'sea', who: 'we' }, { k: 'f_we_vil', where: 'vil', who: 'we' }, { k: 'f_i_mta', where: 'mta', who: 'i' },
  // три места: фон + герои + предмет
  { k: 'f_sea_ball_we', where: 'sea', who: 'we', what: 'ball' }, { k: 'f_sea_ball_i', where: 'sea', who: 'i', what: 'ball' },
  { k: 'f_vil_mts_we', where: 'vil', who: 'we', what: 'mtsvadi' }, { k: 'f_vil_wine_we', where: 'vil', who: 'we', what: 'wine' },
  { k: 'f_mta_mts_we', where: 'mta', who: 'we', what: 'mtsvadi' }, { k: 'f_vil_song_we', where: 'vil', who: 'we', what: 'song' },
  { k: 'f_sea_dance_we', where: 'sea', who: 'we', what: 'dance' }, { k: 'f_kino_film_i', where: 'kino', who: 'i', what: 'film' },
  { k: 'f_teatri_i', where: 'teatri', who: 'i' }, { k: 'f_sea_mts_we', where: 'sea', who: 'we', what: 'mtsvadi' },
  // два места: фон + погода
  { k: 'f_sea_warm', where: 'sea', what: 'sunny' }, { k: 'f_mta_cold', where: 'mta', what: 'snowy' }, { k: 'f_vil_warm', where: 'vil', what: 'sunny' }, { k: 'f_sea_cold', where: 'sea', what: 'snowy' },
]

const PHRASES: Record<string, PhraseData> = {
  // ── «Поездка»: мы поехали
  t_we_sea: { ka: 'ზღვაზე წავედით', ru: 'мы поехали на море' }, // ⚑т
  t_we_kut: { ka: 'ქუთაისში წავედით', ru: 'мы поехали в Кутаиси' }, // ⚑т
  t_we_tbi: { ka: 'თბილისში წავედით', ru: 'мы поехали в Тбилиси' }, // ⚑т
  t_we_vil: { ka: 'სოფელში წავედით', ru: 'мы поехали в деревню' }, // ⚑т
  t_we_mta: { ka: 'მთაში წავედით', ru: 'мы поехали в горы' }, // ⚑т
  t_sat_sea: { ka: 'შაბათს ზღვაზე წავედით', ru: 'в субботу мы поехали на море' }, // ⚑
  t_sat_vil: { ka: 'შაბათს სოფელში წავედით', ru: 'в субботу мы поехали в деревню' }, // ⚑
  t_sat_kut: { ka: 'შაბათს ქუთაისში წავედით', ru: 'в субботу мы поехали в Кутаиси' }, // ⚑т
  t_sun_tbi: { ka: 'კვირას თბილისში წავედით', ru: 'в воскресенье мы поехали в Тбилиси' }, // ⚑т
  t_sun_mta: { ka: 'კვირას მთაში წავედით', ru: 'в воскресенье мы поехали в горы' }, // ⚑т
  t_was_sea: { ka: 'ზღვაზე ვიყავით', ru: 'мы были на море' }, // ⚑
  t_was_kut: { ka: 'ქუთაისში ვიყავით', ru: 'мы были в Кутаиси' }, // ⚑т
  t_was_mta: { ka: 'მთაში ვიყავით', ru: 'мы были в горах' }, // ⚑т
  // ── я поехал
  t_i_sea: { ka: 'ზღვაზე წავედი', ru: 'я поехал на море' }, // ⚑т
  t_i_kut: { ka: 'ქუთაისში წავედი', ru: 'я поехал в Кутаиси' }, // ⚑т
  t_i_tbi: { ka: 'თბილისში წავედი', ru: 'я поехал в Тбилиси' }, // ⚑т
  t_i_vil: { ka: 'სოფელში წავედი', ru: 'я поехал в деревню' }, // ⚑т
  t_i_mta: { ka: 'მთაში წავედი', ru: 'я поехал в горы' }, // ⚑т
  // ── они
  t_they_sea: { ka: 'მეგობრები ზღვაზე იყვნენ', ru: 'друзья были на море' }, // ⚑
  t_they_kut: { ka: 'მეგობრები ქუთაისში წავიდნენ', ru: 'друзья поехали в Кутаиси' }, // ⚑ (вопрос финала плана)
  t_they_tbi: { ka: 'მეგობრები თბილისში წავიდნენ', ru: 'друзья поехали в Тбилиси' }, // ⚑т
  t_they_vil: { ka: 'მეგობრები სოფელში წავიდნენ', ru: 'друзья поехали в деревню' }, // ⚑т
  t_they_mta: { ka: 'მეგობრები მთაში წავიდნენ', ru: 'друзья поехали в горы' }, // ⚑т
  // ── не ездил: был дома
  t_not_sea: { ka: 'ზღვაზე არ ვიყავი. სახლში ვიყავი', ru: 'я не был на море. Я был дома' }, // ⚑
  t_not_mta: { ka: 'მთაში არ ვიყავი. სახლში ვიყავი', ru: 'я не был в горах. Я был дома' }, // ⚑т
  t_not_vil: { ka: 'სოფელში არ წავედი. სახლში ვიყავი', ru: 'я не поехал в деревню. Я был дома' }, // ⚑т
  t_not_kut: { ka: 'ქუთაისში არ წავედი. სახლში ვიყავი', ru: 'я не поехал в Кутаиси. Я был дома' }, // ⚑т
  t_back: { ka: 'ბათუმში დავბრუნდით', ru: 'мы вернулись в Батуми' }, // ⚑т

  // ── «Собери кадр»
  f_i_sea: { ka: 'ზღვაზე ვიყავი', ru: 'я был на море' }, // ⚑
  f_we_sea: { ka: 'ზღვაზე ვიყავით', ru: 'мы были на море', a: 't_was_sea' },
  f_we_vil: { ka: 'სოფელში ვიყავით', ru: 'мы были в деревне' }, // ⚑т
  f_i_mta: { ka: 'მთაში ვიყავი', ru: 'я был в горах' }, // ⚑т
  f_sea_ball_we: { ka: 'ზღვაზე ფეხბურთი ვითამაშეთ', ru: 'на море мы играли в футбол' }, // ⚑
  f_sea_ball_i: { ka: 'ზღვაზე ფეხბურთი ვითამაშე', ru: 'на море я играл в футбол' }, // ⚑т
  f_vil_mts_we: { ka: 'სოფელში მწვადი შევჭამეთ', ru: 'в деревне мы ели шашлык' }, // ⚑т
  f_vil_wine_we: { ka: 'სოფელში ღვინო დავლიეთ', ru: 'в деревне мы пили вино' }, // ⚑т
  f_mta_mts_we: { ka: 'მთაში მწვადი შევჭამეთ', ru: 'в горах мы ели шашлык' }, // ⚑т
  f_vil_song_we: { ka: 'სოფელში ვიმღერეთ', ru: 'в деревне мы пели' }, // ⚑т
  f_sea_dance_we: { ka: 'ზღვაზე ვიცეკვეთ', ru: 'на море мы танцевали' }, // ⚑т
  f_kino_film_i: { ka: 'კინოში ფილმს ვუყურე', ru: 'в кино я посмотрел фильм' }, // ⚑т
  f_teatri_i: { ka: 'თეატრში ვიყავი', ru: 'я был в театре' }, // ⚑т
  f_sea_mts_we: { ka: 'ზღვაზე მწვადი შევჭამეთ', ru: 'на море мы ели шашлык' }, // ⚑т
  f_sea_warm: { ka: 'ზღვაზე თბილი ამინდი იყო', ru: 'на море была тёплая погода' }, // ⚑т
  f_mta_cold: { ka: 'მთაში ცივი ამინდი იყო', ru: 'в горах была холодная погода' }, // ⚑т
  f_vil_warm: { ka: 'სოფელში თბილი ამინდი იყო', ru: 'в деревне была тёплая погода' }, // ⚑т
  f_sea_cold: { ka: 'ზღვაზე ცივი ამინდი იყო', ru: 'на море была холодная погода' }, // ⚑т

  // ── фразы уроков
  gushin_sad_iqavi: { ka: 'გუშინ სად იყავი?', ru: 'где ты был вчера?' },
  megobrebi_iqvnen: { ka: 'მეგობრები ზღვაზე იყვნენ', ru: 'друзья были на море', a: 't_they_sea' },
  mtsvadi_shevchamet: { ka: 'მწვადი შევჭამეთ', ru: 'мы съели шашлык' }, // ⚑
  pekhburti_vitamashe: { ka: 'ფეხბურთი ვითამაშე', ru: 'я поиграл в футбол' },
  kinoshi_ar_viqavi: { ka: 'კინოში არ ვიყავი', ru: 'я не был в кино' }, // ⚑
  zgvaze_ar_viqavi: { ka: 'ზღვაზე არ ვიყავი', ru: 'я не был на море' }, // ⚑
  ara_kinoshi_ar_viqavi: { ka: 'არა, კინოში არ ვიყავი', ru: 'нет, я не был в кино' }, // ⚑
  ra_gaakete_shabats: { ka: 'რა გააკეთე შაბათს?', ru: 'что ты делал в субботу?' }, // ⚑
  shabats_pilms_vuqure: { ka: 'შაბათს ფილმს ვუყურე', ru: 'в субботу я посмотрел фильм' }, // ⚑
  dzalian_gemrieli_iqo: { ka: 'ძალიან გემრიელი იყო', ru: 'было очень вкусно' },
  dzalian_kargi_iqo: { ka: 'ძალიან კარგი იყო', ru: 'было очень хорошо' }, // ⚑
  kargi_amindi_iqo: { ka: 'კარგი ამინდი იყო', ru: 'была хорошая погода' }, // ⚑
  tsivi_amindi_iqo: { ka: 'ცივი ამინდი იყო', ru: 'была холодная погода' }, // ⚑
  shabats_tbili_amindi: { ka: 'შაბათს თბილი ამინდი იყო', ru: 'в субботу была тёплая погода' }, // ⚑
  lamazi_iqo: { ka: 'ლამაზი იყო', ru: 'было красиво' }, // ⚑т
  saintereso_iqo: { ka: 'საინტერესო იყო', ru: 'было интересно' }, // ⚑т
  dzalian_lamazi_iqo: { ka: 'ძალიან ლამაზი იყო', ru: 'было очень красиво' }, // ⚑т
  tsudi_iqo: { ka: 'ცუდი იყო', ru: 'было плохо' }, // ⚑т
  dzalian_tsudi_iqo: { ka: 'ძალიან ცუდი იყო', ru: 'было очень плохо' }, // ⚑т
  zgvaze_ar_iqo: { ka: 'ზღვაზე არ იყო', ru: 'он не был на море' }, // ⚑т
  zgvaze_iqo: { ka: 'ზღვაზე იყო', ru: 'он был на море' }, // ⚑т
  kinoshi_viqavi: { ka: 'კინოში ვიყავი', ru: 'я был в кино' }, // ⚑т
  teatrshi_ar_viqavi: { ka: 'თეატრში არ ვიყავი', ru: 'я не был в театре' }, // ⚑т
  megobrebtan_zgvaze: { ka: 'მეგობრებთან ერთად ზღვაზე ვიყავით', ru: 'мы были на море вместе с друзьями' }, // ⚑т

  // ── открытка Нино (урок 14) — раздел 7.6 плана, все строки ⚑
  card1: { ka: 'შაბათს მეგობრებთან ერთად ზღვაზე წავედით.', ru: 'В субботу мы с друзьями поехали на море.' },
  card2: { ka: 'თბილი ამინდი იყო.', ru: 'Была тёплая погода.', a: 'tbili_amindi' },
  card3: { ka: 'ფეხბურთი ვითამაშეთ.', ru: 'Мы играли в футбол.' },
  card4: { ka: 'საღამოს მწვადი შევჭამეთ.', ru: 'Вечером ели шашлык.' },
  card5: { ka: 'ძალიან გემრიელი იყო!', ru: 'Было очень вкусно!', a: 'dzalian_gemrieli_iqo' },
  card6: { ka: 'კვირას სახლში ვიყავი.', ru: 'В воскресенье я была дома.' },
}

// Вопросы финала (урок 15) — раздел 7.6 плана; их же берёт экзамен
const QUESTIONS: QuestionData[] = [
  { ka: 'სად იყავით?', ru: 'Где вы были?', audio: 'sad_iqavit', answer: ['ზღვაზე', 'ვიყავით'], traps: ['ზღვა', 'ვიყავი', 'იყავით'] },
  { ka: 'რა გააკეთეთ?', ru: 'Что вы делали?', audio: 'ra_gaaketet', answer: ['ფეხბურთი', 'ვითამაშეთ'], traps: ['ვითამაშე', 'ღვინო', 'დავლიეთ'] },
  { ka: '', ru: 'С кем ты ездил?', answer: ['მეგობრებთან', 'ერთად'], traps: ['მარტო', 'მეგობრები'] },
  { ka: 'როგორ იყო?', ru: 'Как было?', audio: 'rogor_iqo', answer: ['ძალიან', 'კარგი', 'იყო'], traps: ['ვიყავი', 'გემრიელია'] }, // ⚑
  { ka: '', ru: 'Скажи: в воскресенье я не был в кино', answer: ['კვირას', 'კინოში', 'არ', 'ვიყავი'], traps: ['არა', 'ვარ'] },
  { ka: '', ru: 'Скажи: друзья поехали в Кутаиси', answer: ['მეგობრები', 'ქუთაისში', 'წავიდნენ'], traps: ['წავედით', 'წავიდა'] },
]

export const DATA: ModuleData = { id: 'past-weekend', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES) }
/** Имя из плана (раздел 4.1): данные модуля для экзамена. */
export const PAST_WEEKEND_DATA = DATA
