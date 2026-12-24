// «Башня против лапы»: из чего строим. Только данные и правило «что можно класть следующим» — их сверяет тест.
// Слова блоков — data.ts. Каждая ошибка объясняется по тому блоку, который ученик положил, и по тому, чего башне не хватает.
import { DATA } from './data'

/** o — мнение (основание), one — первая причина, ex — пример, plus — ещё причина, but — «минус, зато плюс», so — вывод (крыша). */
export type Role = 'o' | 'one' | 'ex' | 'plus' | 'but' | 'so'
export interface Block { key: string; role: Role; pic: string }
export interface Tower {
  /** О чём спорим — строка над плитками. */
  goal: string
  pic: string
  blocks: Block[]
  /** Чужие доводы: внутри пусто. pic — кто вылетает на картинке, why — почему не сюда. */
  spies: { key: string; why: string }[]
  /** Мнения нет: башня стоит на вопросе «почему?». */
  base?: boolean
}
const b = (key: string, role: Role, pic: string): Block => ({ key, role, pic })
export const TOWERS: Record<string, Tower> = {
  sea: { goal: 'Докажи: море лучше гор', pic: 'sea',
    blocks: [b('sea_o', 'o', 'sea'), b('sea_1', 'one', 'sea'), b('sea_ex', 'ex', 'bubble'), b('sea_2', 'plus', 'sun'), b('sea_so', 'so', 'train')],
    spies: [{ key: 'mt_1', why: 'მთაში — в горах. А башня про море' }, { key: 'mt_so', why: 'მთაში — в горы. А доказываем, что лучше море' }] },
  mount: { goal: 'Докажи: в горах лучше', pic: 'mount',
    blocks: [b('mt_o', 'o', 'mount'), b('mt_1', 'one', 'tree'), b('mt_but', 'but', 'sun'), b('mt_so', 'so', 'bus')],
    spies: [{ key: 'sea_1', why: 'ზღვა — море. А башня про горы' }, { key: 'sea_2', why: 'ზღვაზე — на море. А башня про горы' }] },
  mount2: { goal: 'Докажи: в горах лучше', pic: 'mount',
    blocks: [b('mt_o', 'o', 'mount'), b('mt_1', 'one', 'tree'), b('mt_but', 'but', 'sun'), b('mt_end', 'so', 'train')],
    spies: [{ key: 'sea_so', why: 'ზღვაზე — на море. А доказываем, что лучше в горах' }, { key: 'sea_1', why: 'ზღვა — море. А башня про горы' }] },
  cat: { goal: 'Докажи: кошка лучше собаки', pic: 'cat',
    blocks: [b('cat_o', 'o', 'cat'), b('cat_1', 'one', 'cat'), b('cat_ex', 'ex', 'dooropen'), b('cat_2', 'plus', 'cat'), b('cat_so', 'so', 'cat')],
    spies: [{ key: 'dog_1', why: 'Это довод за собаку: она вернее кошки' }, { key: 'kh_2', why: 'ხაჭაპური — хачапури. А башня про кошку' }] },
  khach: { goal: 'Почему хачапури лучше?', pic: 'khach', base: true,
    blocks: [b('kh_1', 'one', 'khach'), b('kh_ex', 'ex', 'coin'), b('kh_2', 'plus', 'coin'), b('kh_end', 'so', 'khach')],
    spies: [{ key: 'khin_o', why: 'Это довод за хинкали: они вкуснее' }, { key: 'khin_1', why: 'ხინკალი — хинкали. А башня про хачапури' }] },
  law: { goal: 'Докажи: кот не виновен', pic: 'cat',
    blocks: [b('law_o', 'o', 'cat'), b('law_1', 'one', 'sofa'), b('law_2', 'plus', 'dooropen'), b('law_so', 'so', 'cat')],
    spies: [{ key: 'g_fish', why: 'Кот любит рыбу — это довод гуся, а не твой' }, { key: 'g_guilty', why: 'Кот виновен? Это говорит гусь, а ты кота защищаешь' }] },
}

/** Слово-связка блока: по нему и видно, куда он встаёт. */
export const connOf = (key: string) => { const ka = DATA.WORDS[key].ka; return ka.includes('სამაგიეროდ') ? 'სამაგიეროდ' : ka.includes(', ') ? ka.split(', ')[0] : ka }
const CONN_RU: Record<string, string> = { 'ჩემი აზრით': 'по-моему', 'პირველ რიგში': 'прежде всего', 'მაგალითად': 'например', 'გარდა ამისა': 'кроме того', 'ასე რომ': 'так что', 'მოკლედ': 'короче', 'სამაგიეროდ': 'зато' }
export const ROLE_ASK: Record<Role, string> = { o: 'Сначала — твоё мнение', one: 'Почему? Первая причина', ex: 'Теперь пример', plus: 'И ещё причина', but: 'И ещё причина', so: 'Осталась крыша — вывод' }

export type Part = Role
/** Блоки башни для урока: какие роли уже знакомы. */
export const blocksOf = (id: string, parts?: Part[]) => TOWERS[id].blocks.filter((x) => !parts || parts.includes(x.role))
/** Можно ли положить блок сейчас. Середина (пример, ещё причина) — в любом порядке, лишь бы после первой причины. */
export type Miss = 'early' | 'roof' | 'nofirst' | 'spy'
export function check(blocks: Block[], placed: string[], key: string): { ok: true } | { ok: false; miss: Miss } {
  const x = blocks.find((y) => y.key === key)
  if (!x) return { ok: false, miss: 'spy' }
  const left = blocks.filter((y) => !placed.includes(y.key)), has = (r: Role) => left.some((y) => y.role === r)
  if (x.role === 'so') return left.length === 1 ? { ok: true } : { ok: false, miss: 'roof' }
  if (x.role !== 'o' && has('o')) return { ok: false, miss: 'early' }
  if (x.role !== 'o' && x.role !== 'one' && has('one')) return { ok: false, miss: 'nofirst' }
  return { ok: true }
}
/** Почему блок не лёг: начинается с его собственного слова-связки. */
export function whyNot(id: string, key: string, miss: Miss): string {
  const c = connOf(key), head = `<b lang="ka">${c}</b> — «${CONN_RU[c] ?? DATA.WORDS[key].ru}»`
  if (miss === 'spy') return (TOWERS[id].spies.find((x) => x.key === key)?.why ?? 'Этот довод из другого спора').replace(/^([\u10D0-\u10FF]+)/, '<b lang="ka">$1</b>')
  if (miss === 'roof') return `${head}. Это вывод, крыша. Её кладут последней`
  if (miss === 'early') return `${head}. Но о чём спор? Сначала мнение: <b lang="ka">ჩემი აზრით</b>`
  return `${head}. Сначала первая причина: <b lang="ka">პირველ რიგში</b>`
}

/* ───────── две стороны ───────── */
export interface Arms { key: string; pic: string; goal: string; glue: 'erti' | 'samag'; con: Piece; pro: Piece; spies: Piece[] }
export interface Piece { ka: string; ru: string }
const p = (ka: string, ru: string): Piece => ({ ka, ru })
const TASTY = p('გემრიელია', 'вкусно'), METRO = p('მეტრო ახლოს არის', 'метро близко'), COLD = p('მთაში ცივა', 'в горах холодно'), CROWD = p('ზღვაზე ბევრი ხალხია', 'на море много народу'), LIGHT = p('ნათელი და მყუდროა', 'светлая и уютная'), SMALL = p('ბინა პატარაა', 'квартира маленькая')
export const ARMS: Record<string, Arms> = {
  food: { key: 'ar_food', pic: 'khin', goal: 'Ужин в ресторане', glue: 'erti', con: p('ძვირია', 'дорого'), pro: TASTY, spies: [SMALL, COLD] },
  mount: { key: 'ar_mount', pic: 'mount', goal: 'Поездка в горы', glue: 'erti', con: COLD, pro: p('სუფთა ჰაერია', 'чистый воздух'), spies: [METRO, SMALL] },
  street: { key: 'ar_street', pic: 'metro', goal: 'Квартира в центре', glue: 'erti', con: p('ხმაურია', 'шумно'), pro: METRO, spies: [TASTY, CROWD] },
  flat: { key: 'ar_flat', pic: 'flat', goal: 'Новая квартира', glue: 'samag', con: SMALL, pro: LIGHT, spies: [TASTY, COLD] },
  sea: { key: 'ar_sea', pic: 'sea', goal: 'Отдых на море', glue: 'samag', con: CROWD, pro: p('თბილა', 'тепло'), spies: [SMALL, COLD] },
  mount2: { key: 'mt_but', pic: 'mount', goal: 'Поездка в горы', glue: 'samag', con: COLD, pro: p('ლამაზია', 'красиво'), spies: [CROWD, METRO] },
}
/** Ошибка на весах: чужое — не про то; своё, но не на ту чашу. */
export function whyArm(a: Arms, side: 'con' | 'pro', x: Piece): string {
  const head = `<b lang="ka">${x.ka}</b> — «${x.ru}»`
  if (x.ka !== a.con.ka && x.ka !== a.pro.ka) return `${head}. Это про другое, а у нас: ${a.goal.toLowerCase()}`
  return side === 'con' ? `${head}. Это плюс! Слева под тучей нужен минус` : `${head}. Это минус! Справа под солнцем нужен плюс`
}
