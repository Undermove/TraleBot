// Данные модуля «Что лучше?»: слова, фразы, цены рынка, вопросы финала. Только данные — ни DOM, ни набора:
// файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs city-compare).
// Грузинский — только копией из таблицы раздела 8 плана (~/repos/tralebot-wt/_plans/city-compare-plan.md,
// снимок — material.json рядом). Фразы, склеенные по образцу с источником, помечены ⚑п (образец — в плане и тут же).
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf } from '../../lessonkit/clips'

const T = ['compare']
/** Слова и фразы, которые ученик учит (у каждой своя картинка). Ключ — он же имя записи public/audio/city-compare/<ключ>.m4a. */
const WORDS: Record<string, Word> = {
  // ── часть I: дороже и больше ──
  dzviri: { ka: 'ძვირი', ru: 'дорогой', ic: 'tag_hi', tags: T },
  iapi: { ka: 'იაფი', ru: 'дешёвый', ic: 'tag_lo', tags: T },
  uproDzviri: { ka: 'უფრო ძვირი', ru: 'дороже', ic: 'tag_more', tags: T },
  uproIapi: { ka: 'უფრო იაფი', ru: 'дешевле', ic: 'tag_less', tags: T },
  esUproDzviria: { ka: 'ეს უფრო ძვირია', ru: 'это дороже', ic: 'sc_wine_tea', tags: T },
  esUproIapia: { ka: 'ეს უფრო იაფია', ru: 'это дешевле', ic: 'sc_tea_wine', tags: T }, // ✔п — часть «ეს უფრო იაფია იმაზე»
  uproDidi: { ka: 'უფრო დიდი', ru: 'больше', ic: 'cmp_bigger', tags: T },
  uproPatara: { ka: 'უფრო პატარა', ru: 'меньше', ic: 'cmp_smaller', tags: T },
  maghali: { ka: 'მაღალი', ru: 'высокий', ic: 'tw_h3', tags: T },
  uproMaghali: { ka: 'უფრო მაღალი', ru: 'выше', ic: 'cmp_taller', tags: T },
  uproLamazi: { ka: 'უფრო ლამაზი', ru: 'красивее', ic: 'cmp_prettier', tags: T },
  uproSwrapi: { ka: 'უფრო სწრაფი', ru: 'быстрее', ic: 'cmp_faster', tags: T },
  esSakhli: { ka: 'ეს სახლი უფრო ძვირია', ru: 'этот дом дороже', ic: 'house_tag', tags: T },
  // ── часть II: чем? ──
  batumze: { ka: 'ბათუმზე', ru: 'чем Батуми', ic: 'batumi', tags: T },
  tbilisze: { ka: 'თბილისზე', ru: 'чем Тбилиси', ic: 'tbilisi', tags: T },
  tbBt: { ka: 'თბილისი უფრო დიდია ბათუმზე', ru: 'Тбилиси больше Батуми', ic: 'cities_tb', tags: T },
  kavaze: { ka: 'ყავაზე', ru: 'чем кофе', ic: 'coffee', tags: T },
  chaize: { ka: 'ჩაიზე', ru: 'чем чай', ic: 'tea', tags: T },
  kavaChaize: { ka: 'ყავა უფრო ძვირია ჩაიზე', ru: 'кофе дороже чая', ic: 'sc_coffee_tea', tags: T }, // ⚑п
  chemze: { ka: 'ჩემზე', ru: 'чем я', ic: 'me_short', tags: T },
  shenze: { ka: 'შენზე', ru: 'чем ты', ic: 'you_short', tags: T },
  isDidiaChemze: { ka: 'ის უფრო დიდია ჩემზე', ru: 'он больше меня', ic: 'bomb_cat', tags: T },
  meShenze: { ka: 'მე შენზე მაღალი ვარ', ru: 'я выше тебя', ic: 'bomb_cat_tall', tags: T }, // ⚑п
  vidre: { ka: 'ვიდრე', ru: 'чем', ic: 'scale', tags: T },
  tsveni: { ka: 'წვენი არის უფრო ძვირი ვიდრე ყავა?', ru: 'сок дороже, чем кофе?', ic: 'sc_juice_coffee', tags: T },
  esImaze: { ka: 'ეს უფრო იაფია იმაზე', ru: 'это дешевле того', ic: 'two_tags', tags: T },
  matarebeli: { ka: 'მატარებელი უფრო სწრაფია ავტობუსზე', ru: 'поезд быстрее автобуса', ic: 'train_bus', tags: T },
  // ── часть III: самый-самый ──
  yvelaze: { ka: 'ყველაზე', ru: 'самый', ic: 'flag', tags: T },
  yvMaghali: { ka: 'ყველაზე მაღალი', ru: 'самый высокий', ic: 'tw_top', tags: T },
  yvDidi: { ka: 'ყველაზე დიდი', ru: 'самый большой', ic: 'melon_top', tags: T },
  yvPatara: { ka: 'ყველაზე პატარა', ru: 'самый маленький', ic: 'melon_low', tags: T },
  yvDzviri: { ka: 'ყველაზე ძვირი', ru: 'самый дорогой', ic: 'tag_top', tags: T },
  yvIapi: { ka: 'ყველაზე იაფი', ru: 'самый дешёвый', ic: 'tag_low', tags: T },
  sastumro: { ka: 'ეს ყველაზე ძვირი სასტუმროა', ru: 'это самая дорогая гостиница', ic: 'hotel_top', tags: T },
  tbYvelaze: { ka: 'თბილისი ყველაზე დიდი ქალაქია საქართველოში', ru: 'Тбилиси — самый большой город в Грузии', ic: 'cities_3', tags: T },
  kargi: { ka: 'კარგი', ru: 'хороший', ic: 'kh1', tags: T },
  uketesi: { ka: 'უკეთესი', ru: 'лучше', ic: 'kh2', tags: T },
  sauketeso: { ka: 'საუკეთესო', ru: 'лучший', ic: 'kh3', tags: T },
  saukKhach: { ka: 'ეს საუკეთესო ხაჭაპურია!', ru: 'это лучший хачапури!', ic: 'khach_best', tags: T },
  tsudi: { ka: 'ცუდი', ru: 'плохой', ic: 'cloud_bad', tags: T },
  uaresi: { ka: 'უარესი', ru: 'хуже', ic: 'cloud_worse', tags: T },
  khvalUketesi: { ka: 'ხვალ იქნება უკეთესი', ru: 'завтра будет лучше', ic: 'sun_tomorrow', tags: T }, // ✔п — часть Tatoeba #8804359
  chaiMomtsons: { ka: 'ჩაი უფრო მომწონს', ru: 'чай мне нравится больше', ic: 'tea_like', tags: T }, // ⚑п (образец — фраза «Нравится»: «зелёный мне больше нравится»)
  // ── знакомое: чужие записи, заново не озвучиваем ──
  dzviria: { ka: 'ძვირია', ru: 'дорого', ic: 'pricey', a: 'city:f_pricey' },
  iapia: { ka: 'იაფია', ru: 'дёшево', ic: 'cheap', a: 'city:f_cheap' },
  didi: { ka: 'დიდი', ru: 'большой', ic: 'melon_big', a: 'city-home:didi' },
  patara: { ka: 'პატარა', ru: 'маленький', ic: 'melon_small', a: 'city-home:patara' },
  lamazi: { ka: 'ლამაზი', ru: 'красивый', ic: 'flowers', a: 'city-home:lamazi' },
}

/** Цены рынка (лари) — те же, что на витрине «Кафе и рынка» (city/engine.ts, FOOD и MARKET). Ключ — картинка товара. */
export const PRICE: Record<string, number> = { coffee: 5, tea: 3, water: 2, wine: 8, khach: 9, khinkali: 1, beer: 4, bread: 2, cheese: 7, fruit: 4, milk: 3 }
/** Товар → слово «Кафе и рынка» (его запись и перевод). */
export const GOOD_WORD: Record<string, string> = {
  coffee: 'city:f_coffee', tea: 'city:f_tea', water: 'city:f_water', wine: 'city:f_wine', khach: 'city:f_khach', khinkali: 'city:f_khinkali',
  beer: 'city:f_beer', bread: 'city:f_bread', cheese: 'city:f_cheese', fruit: 'city:f_fruit', milk: 'city:f_milk',
}
/** Фразы «A дороже / дешевле, чем B» на весах: ключ записи → кто на какой чаше. rel: dz — дороже, ia — дешевле. */
export interface Than { a: string; b: string; rel: 'dz' | 'ia' }
export const THAN: Record<string, Than> = {
  kavaChaize: { a: 'coffee', b: 'tea', rel: 'dz' }, // ⚑п
  chaiKavaze: { a: 'tea', b: 'coffee', rel: 'ia' }, // ⚑п
  ghvinoLudze: { a: 'wine', b: 'beer', rel: 'dz' }, // ⚑п
  tskaliGhvinoze: { a: 'water', b: 'wine', rel: 'ia' }, // ⚑п
}

/** Фразы: только звучат (весы, истории, чтение) — без своей картинки. */
const PHRASES: Record<string, PhraseData> = {
  // ⚑п — образец «თბილისი უფრო დიდია ბათუმზე» (Adj3, Adj5), формы с ზე — Викисловарь
  chaiKavaze: { ka: 'ჩაი უფრო იაფია ყავაზე', ru: 'чай дешевле кофе' },
  ghvinoLudze: { ka: 'ღვინო უფრო ძვირია ლუდზე', ru: 'вино дороже пива' },
  tskaliGhvinoze: { ka: 'წყალი უფრო იაფია ღვინოზე', ru: 'вода дешевле вина' },
  batumiPatara: { ka: 'ბათუმი უფრო პატარაა თბილისზე', ru: 'Батуми меньше Тбилиси' },
  // целиком из источников
  esGhvino: { ka: 'ეს ღვინო უფრო ძვირია იმაზე', ru: 'это вино дороже того' },
  yvGemrieli: { ka: 'ყველაზე გემრიელი ხინკალი', ru: 'самые вкусные хинкали' },
  esUketesia: { ka: 'ეს უკეთესია', ru: 'это лучше' },
  ghvinoUketesia: { ka: 'ეს ღვინო უკეთესია', ru: 'это вино лучше' },
  restorani: { ka: 'ეს საუკეთესო რესტორანია', ru: 'это лучший ресторан' },
  tsudiAmindi: { ka: 'დღეს ცუდი ამინდია.', ru: 'Сегодня плохая погода.' },
  kargiAmindi: { ka: 'დღეს კარგი ამინდია.', ru: 'Сегодня хорошая погода.' },
  tsiviAmindi: { ka: 'დღეს ცივი ამინდია.', ru: 'Сегодня холодная погода.' },
  tsiva: { ka: 'ცივა.', ru: 'Холодно.' },
  tbila: { ka: 'თბილა.', ru: 'Тепло.' },
  dzalianDzviria: { ka: 'ძალიან ძვირია!', ru: 'Слишком дорого!' },
  ragatsIapi: { ka: 'რაღაც იაფი მინდა.', ru: 'Хочу что-нибудь дешёвое.' },
}

/** Ситуации финала (раздел 6 плана): по-русски ситуация, ответ собирается по-грузински. */
const QUESTIONS: QuestionData[] = [
  { ka: '', ru: 'На рынке. Скажи продавцу: «это дороже»', answer: ['ეს', 'უფრო', 'ძვირია'], traps: ['იაფია', 'ყველაზე'] },
  { ka: '', ru: 'Друг спрашивает про города. Скажи: Тбилиси больше Батуми', answer: ['თბილისი', 'უფრო', 'დიდია', 'ბათუმზე'], traps: ['ბათუმი', 'ყველაზე'] },
  { ka: '', ru: 'Поезд или автобус? Скажи: поезд быстрее автобуса', answer: ['მატარებელი', 'უფრო', 'სწრაფია', 'ავტობუსზე'], traps: ['ავტობუსი', 'ყველაზე'] },
  { ka: '', ru: 'Покажи на гостиницу: это самая дорогая гостиница', answer: ['ეს', 'ყველაზე', 'ძვირი', 'სასტუმროა'], traps: ['უფრო', 'იაფი'] },
  { ka: '', ru: 'Попробовал хачапури. Скажи: это лучший хачапури!', answer: ['ეს', 'საუკეთესო', 'ხაჭაპურია'], traps: ['უკეთესი', 'უარესი'] },
  { ka: 'დღეს ცუდი ამინდია.', ru: 'Сегодня плохая погода. Скажи: завтра будет лучше', answer: ['ხვალ', 'იქნება', 'უკეთესი'], traps: ['საუკეთესო', 'დღეს'] },
  { ka: '', ru: 'Нино предлагает кофе или чай. Скажи: чай мне нравится больше', answer: ['ჩაი', 'უფრო', 'მომწონს'], traps: ['ყველაზე', 'ყავა'] }, // ⚑п
]

export const DATA: ModuleData = { id: 'city-compare', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES) }
/** Данные модуля для экзамена и разминок. */
export const CITY_COMPARE_DATA = DATA
