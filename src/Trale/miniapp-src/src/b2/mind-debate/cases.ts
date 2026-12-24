// «Кошачий суд»: пять дел. Только данные и объяснения ошибок — их сверяет тест. Фразы — data.ts, по ключам.
// Объяснение всегда называет то слово, на котором человек ошибся, и что оно значит.
export type Act = 'witness' | 'object' | 'proof' | 'twist' | 'speech'

/** Места в театре теней: декорация, куда ставим (по-русски) и что там случается с фигуркой, если место не то. */
export interface Spot { set: string; to: string; gag: 'shiver' | 'fall' | 'bounce' | 'squash' | 'spin' }
export const SPOTS: Record<string, Spot> = {
  table: { set: 't_table', to: 'на стол', gag: 'bounce' }, fridge: { set: 't_fridge', to: 'в холодильник', gag: 'shiver' }, window: { set: 't_window', to: 'к окну', gag: 'fall' },
  door: { set: 't_door', to: 'к двери', gag: 'squash' }, sofa: { set: 't_sofa', to: 'на диван', gag: 'bounce' }, yard: { set: 't_tree', to: 'во двор, под дерево', gag: 'fall' }, kennel: { set: 't_kennel', to: 'в будку', gag: 'spin' },
  kitchen: { set: 't_fridge', to: 'на кухню', gag: 'shiver' },
}
/** Свидетель: что сказано, кого ставим, куда. word — слово-разгадка и его перевод. open — не фигурка, а «открой». */
export interface Witness { say: string; fig: string; spots: string[]; at: string; word: string; ru: string; open?: boolean; mid?: string }
/** Гусь: что кричит и какая лапа верна. why — объяснение, если нажал другую. */
export interface Claim { say: string; paw: 'disagree' | 'nothing'; why: string }
/** Фото-улика: вещь и обстоятельство. */
export interface Photo { a: string; b: string }
export interface Proof { say: string; ok: Photo; others: Photo[]; a?: { word: string; ru: string }; b: { word: string; ru: string } }
/** Собери фразу: каждое слово падает на своё место; ловушка — слово и почему оно не сюда. hero — кто от неё выйдет на сцену. */
export interface Build { say: string; traps: { t: string; why: string; hero?: string }[] }
/** Немой повтор: кто что делает на самом деле. */
export interface Replay { actor: string; thing: string; set: string[]; act: 'eat' | 'take' | 'open' | 'fridge' }
export interface Case { id: string; ask: string; pic: string; witness: Witness[]; claims: Claim[]; proof: Proof; replay: Replay; twist: Build; speech: Build[] }

const ka = (s: string) => `<b lang="ka">${s}</b>`
export const THING_RU: Record<string, string> = { cake: 'торт', key: 'ключ', khach: 'хачапури', cheese: 'сыр', fish: 'рыба', cat: 'кот', dog: 'собака', jacket: 'куртка', pigeon: 'голубь' }
export const AT_RU: Record<string, string> = { table: 'лежит на столе', fridge: 'стоит в холодильнике', window: 'лежит на окне', door: 'висит на двери', sofa: 'лежит на диване', waitdog: 'ждёт собаку', waitcat: 'ждёт кота', sleep: 'спит', eat: 'ест рыбу', kennel: 'живёт во дворе', home: 'живёт дома', bomb: 'купил Бомбора', nino: 'купила Нино' }

const NOFISH: Claim = { say: 'g_fish', paw: 'nothing', why: `${ka('კატას თევზი უყვარს')} — кот любит рыбу. Это правда, но она ничего не доказывает` }
const GUILTY: Claim = { say: 'g_guilty', paw: 'disagree', why: `${ka('კატა დამნაშავეა')} — «кот виновен». С этим спорим: ${ka('არ გეთანხმები')}` }
const notCat = (who: string) => ({ t: 'კატას', why: `${ka('კატას')} — это про кота. А в театре теней был не кот, а ${who}`, hero: 'c_happy' })
const tail = (bare: string, full: string, verb: string) => ({ t: bare, why: `${ka(bare)} — без хвостика. Перед ${ka(verb)} нужен хвостик: ${ka(full)}` })

export const CASES: Record<string, Case> = {
  cake: {
    id: 'cake', ask: 'c_cake', pic: 'cake',
    witness: [{ say: 't_cake', fig: 't_cake', spots: ['fridge', 'table', 'window'], at: 'table', word: 'მაგიდაზე', ru: 'на столе' }],
    claims: [GUILTY, NOFISH],
    proof: { say: 'p_cake', ok: { a: 'cake', b: 'table' }, others: [{ a: 'cake', b: 'fridge' }, { a: 'khach', b: 'table' }, { a: 'key', b: 'window' }], a: { word: 'ტორტი', ru: 'торт' }, b: { word: 'მაგიდაზე დევს', ru: 'лежит на столе' } },
    replay: { actor: 'b_happy', thing: 't_cake', set: ['t_table'], act: 'eat' },
    twist: { say: 'w_cake', traps: [tail('ბომბორა', 'ბომბორას', 'შეუჭამია'), notCat('Бомбора')] },
    speech: [{ say: 's_say', traps: [tail('ბომბორა', 'ბომბორას', 'უნდა ეთქვა'), { t: 'კატას', why: `${ka('კატას')} — коту. Но торт съел Бомбора, ему и надо было сказать`, hero: 'c_happy' }] }],
  },
  key: {
    id: 'key', ask: 'c_key', pic: 'key',
    witness: [{ say: 't_key', fig: 't_key', spots: ['door', 'sofa', 'table'], at: 'table', word: 'მაგიდაზე', ru: 'на столе' }],
    claims: [GUILTY],
    proof: { say: 'p_table', ok: { a: 'jacket', b: 'table' }, others: [{ a: 'jacket', b: 'sofa' }, { a: 'cake', b: 'fridge' }, { a: 'key', b: 'door' }], b: { word: 'მაგიდაზე დევს', ru: 'лежит на столе' } },
    replay: { actor: 'b_happy', thing: 't_key', set: ['t_table'], act: 'take' },
    twist: { say: 'w_key', traps: [tail('ბომბორა', 'ბომბორას', 'აუღია'), notCat('Бомбора')] },
    speech: [{ say: 's_truth', traps: [{ t: 'კატა', why: `${ka('კატა')} — без хвостика. Кому надо было сказать? ${ka('კატას')}` }, { t: 'ნინოს', why: `${ka('ნინოს')} — это Нино. А всё видел и молчал кот`, hero: 'n_happy' }] }],
  },
  window: {
    id: 'window', ask: 'c_win', pic: 'window',
    witness: [{ say: 't_yard', fig: 'c_happy', spots: ['window', 'yard', 'sofa'], at: 'yard', word: 'ეზოში', ru: 'во дворе' }],
    claims: [{ say: 'g_window', paw: 'disagree', why: `Гусь переврал: ${ka('ფანჯარასთან')} — «у окна». А свидетель сказал ${ka('ეზოში')} — «во дворе»` }, NOFISH],
    proof: { say: 'p_wait', ok: { a: 'cat', b: 'waitdog' }, others: [{ a: 'dog', b: 'waitcat' }, { a: 'cat', b: 'sleep' }, { a: 'cat', b: 'eat' }], a: { word: 'კატა', ru: 'кот' }, b: { word: 'ძაღლს ელოდება', ru: 'ждёт собаку' } },
    replay: { actor: 'n_happy', thing: 't_window', set: [], act: 'open' },
    twist: { say: 'w_win', traps: [tail('ნინო', 'ნინოს', 'გაუღია'), notCat('Нино')] },
    speech: [{ say: 's_not', traps: [{ t: 'უდანაშაულო', why: `${ka('უდანაშაულო არ არის')} — вышло «не невиновен». Гусь уже хлопает крыльями!` }, { t: 'კატას', why: `${ka('კატას')} — коту. А мы говорим, кто он: ${ka('კატა')}` }] }],
  },
  cheese: {
    id: 'cheese', ask: 'c_cheese', pic: 'cheese',
    witness: [{ say: 't_kitchen', fig: 'b_happy', spots: ['yard', 'kennel', 'kitchen'], at: 'kitchen', word: 'სამზარეულოში', ru: 'на кухне' }],
    claims: [{ say: 'g_cheese', paw: 'disagree', why: `${ka('თურმე კატას ყველი შეუჭამია')} — «кот съел сыр». Это никто не доказал. Спорь: ${ka('არ გეთანხმები')}` }, NOFISH],
    proof: { say: 'p_dog', ok: { a: 'dog', b: 'kennel' }, others: [{ a: 'dog', b: 'home' }, { a: 'cat', b: 'kennel' }, { a: 'cat', b: 'waitdog' }], a: { word: 'ძაღლი', ru: 'собака' }, b: { word: 'ეზოში ცხოვრობს', ru: 'живёт во дворе' } },
    replay: { actor: 'dog', thing: 't_cheese', set: ['t_table'], act: 'eat' },
    twist: { say: 'w_cheese', traps: [tail('ძაღლი', 'ძაღლს', 'შეუჭამია'), notCat('собака')] },
    speech: [{ say: 's_inno', traps: [{ t: 'დამნაშავეა', why: `${ka('დამნაშავეა')} — «виновен». Гусь в восторге, а кот — нет` }, { t: 'კატას', why: `${ka('კატას')} — коту. А мы говорим, кто он: ${ka('კატა')}` }] }],
  },
  fish: {
    id: 'fish', ask: 'c_fish', pic: 'fish',
    witness: [
      { say: 't_slept', fig: 'c_sleep', spots: ['fridge', 'sofa', 'table'], at: 'sofa', word: 'ეძინა', ru: 'спал' },
      { say: 't_win', fig: 'paw', spots: ['door', 'fridge', 'window'], at: 'window', word: 'ფანჯარა', ru: 'окно', open: true },
    ],
    claims: [{ say: 'g_yard', paw: 'disagree', why: `Гусь переврал: ${ka('ეზოში')} — «во дворе». А Нино сказала ${ka('კატას ეძინა')} — «кот спал»` }, { say: 'g_door', paw: 'nothing', why: `${ka('კარი ღია იყო')} — дверь была открыта. Это правда, но она ничего не доказывает` }],
    proof: { say: 'p_fish', ok: { a: 'fish', b: 'bomb' }, others: [{ a: 'fish', b: 'nino' }, { a: 'cheese', b: 'bomb' }, { a: 'cake', b: 'nino' }], a: { word: 'თევზი', ru: 'рыба' }, b: { word: 'ბომბორამ იყიდა', ru: 'купил Бомбора' } },
    replay: { actor: 'b_happy', thing: 't_fish', set: ['t_table', 't_fridge'], act: 'fridge' },
    twist: { say: 'w_fish', traps: [{ t: 'მაცივარი', why: `${ka('მაცივარი')} — сам холодильник. А рыба внутри: ${ka('მაცივარში')}` }, { t: 'მაგიდაზე', why: `${ka('მაგიდაზე')} — на столе. А на столе её нет` }] },
    speech: [
      { say: 's_fridge', traps: [tail('ბომბორა', 'ბომბორას', 'უნდა გაეღო'), { t: 'გაგეღო', why: `${ka('გაგეღო')} — это про тебя. Про Бомбору — ${ka('გაეღო')}` }] },
      { say: 's_inno', traps: [{ t: 'დამნაშავეა', why: `${ka('დამნაშავეა')} — «виновен». Гусь в восторге, а кот — нет` }, { t: 'კატას', why: `${ka('კატას')} — коту. А мы говорим, кто он: ${ka('კატა')}` }] },
    ],
  },
}
/** Свидетель: поставил не туда. */
export const whySpot = (w: Witness, spot: string) => w.open
  ? `${ka(w.word)} — «${w.ru}». А ты открыл ${spot === 'door' ? 'дверь' : 'холодильник'}`
  : w.at === 'sofa' ? `${ka(w.word)} — «${w.ru}». А ты поставил ${SPOTS[spot].to}: там не поспишь` : `${ka(w.word)} — «${w.ru}». А ты поставил ${SPOTS[spot].to}`
/** Улика: называет тот признак, который не сошёлся. */
export function whyPhoto(p: Proof, x: Photo): string {
  if (p.a && x.a !== p.ok.a) return `${ka(p.a.word)} — «${p.a.ru}». А тут ${THING_RU[x.a]}`
  return `${ka(p.b.word)} — «${p.b.ru}». А тут: ${AT_RU[x.b]}`
}
/** Лапа не та. */
export const whyPaw = (c: Claim) => c.why
