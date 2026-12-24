// Раунды игр модуля: что на фотографиях, какая фраза к чему, где клады на карте. Только данные — их сверяет тест.
// Грузинский берётся ключами из data.ts; отдельные слова-плитки — из тех же фраз.
import type { StoryVoice } from '../../lessonkit/data'

/** Гости веранды: Бомбора, кот, Нино, бабушка, дедушка. */
export type Guest = 'b' | 'c' | 'n' | 'g' | 'd'
export const GUEST_RU: Record<Guest, [string, string]> = { b: ['Бомбора', 'Бомборы'], c: ['кот', 'кота'], n: ['Нино', 'Нино'], g: ['бабушка', 'бабушки'], d: ['дедушка', 'дедушки'] }
export const VOICE_GUEST: Partial<Record<StoryVoice, Guest>> = { bombora: 'b', cat: 'c', nino: 'n', old: 'g' }

/** Дело с фотографии: что на ней (THINGS) и фраза «я ни разу…» (data.ts). by — чьим голосом записана, did — «это было» по-русски. */
export interface Act { thing: string; key: string; by: Guest; did: string }
export const ACTS: Record<string, Act> = {
  khink: { thing: 'khink', key: 'n_khink', by: 'b', did: 'ел хинкали' },
  svan: { thing: 'svan', key: 'n_svan', by: 'b', did: 'был в Сванети' },
  tbil: { thing: 'tbil', key: 'n_tbil', by: 'c', did: 'был в Тбилиси' },
  bat: { thing: 'bat', key: 'n_bat', by: 'c', did: 'был в Батуми' },
  kakh: { thing: 'kakh', key: 'n_kakh', by: 'n', did: 'был в Кахети' },
  mta: { thing: 'mta', key: 'n_mta', by: 'c', did: 'был в горах' },
  sea: { thing: 'sea', key: 'n_sea', by: 'b', did: 'видел море' },
  snow: { thing: 'snow', key: 'n_snow', by: 'c', did: 'видел снег' },
  tar: { thing: 'tarkhun', key: 'n_tar', by: 'b', did: 'пил «Тархун»' },
  kub: { thing: 'kubdari', key: 'n_kub', by: 'n', did: 'пробовал кубдари' },
  dance: { thing: 'dance', key: 'n_dance', by: 'b', did: 'танцевал' },
  sing: { thing: 'song', key: 'n_sing', by: 'c', did: 'пел' },
  ball: { thing: 'ball', key: 'n_ball', by: 'n', did: 'играл в футбол' },
  horse: { thing: 'horse', key: 'n_horse', by: 'n', did: 'сидел на лошади' },
  fish: { thing: 'fish', key: 'n_fish', by: 'c', did: 'крал рыбу' },
}
/** Рассказ о другом: фраза бабушки, о ком она и какая фотография её опровергает. */
export interface HeCue { key: string; about: Guest; act: string }
export const HE: Record<string, HeCue> = {
  nino: { key: 'h_nino', about: 'n', act: 'svan' },
  catsea: { key: 'h_catsea', about: 'c', act: 'sea' },
  bomb: { key: 'h_bomb', about: 'b', act: 'sea' },
  catsnow: { key: 'h_catsnow', about: 'c', act: 'snow' },
  catkh: { key: 'h_catkh', about: 'c', act: 'khink' },
}
/** Своя фраза: слово «что / где» и глагол, который к нему подходит. Без obj — глагол говорит всё сам. */
export const BUILD: Record<string, { obj?: string; verb: string }> = {
  khink: { obj: 'ხინკალი', verb: 'მიჭამია' },
  sea: { obj: 'ზღვა', verb: 'მინახავს' },
  snow: { obj: 'თოვლი', verb: 'მინახავს' },
  svan: { obj: 'სვანეთში', verb: 'ვყოფილვარ' },
  bat: { obj: 'ბათუმში', verb: 'ვყოფილვარ' },
  tbil: { obj: 'თბილისში', verb: 'ვყოფილვარ' },
  kub: { obj: 'კუბდარი', verb: 'გამისინჯავს' },
  ball: { obj: 'ფეხბურთი', verb: 'მითამაშია' },
  horse: { obj: 'ცხენზე', verb: 'ვმჯდარვარ' },
  dance: { verb: 'მიცეკვია' },
  sing: { verb: 'მიმღერია' },
}

/** Место на карте: картинка под фольгой, подпись по-грузински, где стоит (доли карты) и реплики героя.
 *  yes — здесь клад, no — здесь кот. Реплика — ключ фразы либо пара «вопрос Нино + ответ». */
export type Line = string | [string, string]
export interface Place { thing: string; ka: string; ru: string; yes: Line[]; no: Line[]; food?: boolean }
export const PLACES: Record<string, Place> = {
  svan: { thing: 'svan', ka: 'სვანეთში', ru: 'Сванети', yes: [], no: ['n_svan', 'y_svan', ['q_svan', 'no_never'], ['q_ever', 'yet_was'], ['q_ever', 'notonce_was']] },
  tbil: { thing: 'tbil', ka: 'თბილისში', ru: 'Тбилиси', yes: ['m_tbil', ['q_tbil', 'yes_was'], ['q_tbil', 'once_was'], ['q_tbil', 'many_was']], no: ['n_tbil', ['q_tbil', 'yet_was'], ['q_tbil', 'no_never'], ['q_tbil', 'notonce_was']] },
  bat: { thing: 'bat', ka: 'ბათუმში', ru: 'Батуми', yes: ['m_bat', ['q_bat', 'yes_nam'], ['q_bat', 'once_was']], no: ['n_bat', ['q_bat', 'no_never'], ['q_bat', 'yet_was']] },
  sea: { thing: 'sea', ka: 'ზღვა', ru: 'море', yes: ['m_sea', ['q_sea', 'many_saw'], ['q_sea', 'once_saw']], no: ['n_sea', ['q_sea', 'yet_saw'], ['q_sea', 'notonce_saw'], ['q_sea', 'no_never']] },
  kakh: { thing: 'kakh', ka: 'კახეთში', ru: 'Кахети', yes: [], no: ['n_kakh'] },
  mta: { thing: 'mta', ka: 'მთაში', ru: 'горы', yes: [], no: ['n_mta'] },
  snow: { thing: 'snow', ka: 'თოვლი', ru: 'снег', yes: [['q_snow', 'many_saw'], ['q_snow', 'once_saw']], no: ['n_snow', ['q_snow', 'yet_saw'], ['q_snow', 'notonce_saw']] },
  khink: { thing: 'khink', ka: 'ხინკალი', ru: 'хинкали', food: true, yes: [['q_khink', 'a_many'], ['q_khink', 'a_once']], no: ['n_khink', ['q_khink', 'never_ate'], ['q_khink', 'no_never']] },
  kub: { thing: 'kubdari', ka: 'კუბდარი', ru: 'кубдари', food: true, yes: [['q_kub', 'a_once'], ['q_kub', 'a_many']], no: ['y_kub', ['q_kub', 'yet_tried'], ['q_kub', 'no_never'], 'n_kub'] },
  church: { thing: 'church', ka: 'ჩურჩხელა', ru: 'чурчхела', food: true, yes: [['q_church', 'a_many'], ['q_church', 'a_once']], no: [['q_church', 'yet_tried'], ['q_church', 'no_never']] },
  tar: { thing: 'tarkhun', ka: 'ტარხუნის ლიმონათი', ru: 'лимонад «Тархун»', food: true, yes: [['q_tar', 'a_many'], ['q_tar', 'a_once']], no: ['n_tar', ['q_tar', 'no_never']] },
}
/** Лишняя плитка к подписи: слово фразы → похожая, но чужая форма. */
export const NEAR: Record<string, string> = { 'ვყოფილვარ': 'ყოფილხარ', 'მინახავს': 'გინახავს', 'მიჭამია': 'გიჭამია', 'გამისინჯავს': 'გაგისინჯავს', 'ვარ': 'ხარ' }
/** Слова «сколько раз»: одно — ответ, два других — ловушки. */
export const TIMES = ['ბევრჯერ', 'ერთხელ', 'არასდროს']
/** Своя карта (урок 14): место и глагол; верна любая честная фраза «место + сколько раз + был». */
export const MY_PLACES: { id: string; ask: string; verb: string; say: Record<string, string> }[] = [
  { id: 'tbil', ask: 'q_tbil', verb: 'ვყოფილვარ', say: { many: 'm_tbil', once: 'once_was', yet: 'yet_was', never: 'n_tbil' } },
  { id: 'svan', ask: 'q_svan', verb: 'ვყოფილვარ', say: { many: 'many_was', once: 'once_was', yet: 'y_svan', never: 'n_svan' } },
  { id: 'sea', ask: 'q_sea', verb: 'მინახავს', say: { many: 'm_sea', once: 'once_saw', yet: 'yet_saw', never: 'n_sea' } },
  { id: 'kub', ask: 'q_kub', verb: 'გამისინჯავს', say: { many: 'a_many', once: 'a_once', yet: 'y_kub', never: 'n_kub' } },
]
