// Дела «Фонарика» и поступки на плёнке «Видел или догадался» — только данные (их сверяет тест).
// Каждое грузинское слово здесь — плитка: слово фразы из data.ts или ловушка из того же материала (material.json).
export type Who = 'cat' | 'nino' | 'gran' | 'bomb' | 'all'
export type Act = 'eat' | 'drink' | 'open' | 'close' | 'break' | 'hide' | 'lose' | 'find' | 'buy' | 'bring' | 'bake' | 'leave' | 'write' | 'go' | 'come' | 'be' | 'sleep' | 'left' | 'forget' | 'have' | 'know'

/** Кто сделал. form: s — хвост ს, m — хвост მ («видел сам»), 0 — без хвоста. */
export const WHO: Record<string, { who: Who; form: 's' | 'm' | '0' }> = {
  'კატას': { who: 'cat', form: 's' }, 'კატამ': { who: 'cat', form: 'm' }, 'კატა': { who: 'cat', form: '0' }, 'კატაც': { who: 'cat', form: '0' },
  'ნინოს': { who: 'nino', form: 's' }, 'ნინომ': { who: 'nino', form: 'm' }, 'ნინო': { who: 'nino', form: '0' },
  'ბებიას': { who: 'gran', form: 's' }, 'ბებია': { who: 'gran', form: '0' },
  'ბომბორას': { who: 'bomb', form: 's' }, 'ბომბორა': { who: 'bomb', form: '0' }, 'ყველას': { who: 'all', form: 's' }, 'ყველა': { who: 'all', form: '0' },
}
/** Что сделал. need — какой хвост просит у того, кто сделал; as — «видел сам», «я», «ты». */
export const DID: Record<string, { act: Act; need: 's' | '0'; he: string; she: string; as?: 'saw' | 'me' | 'you' }> = {
  'შეუჭამია': { act: 'eat', need: 's', he: 'съел', she: 'съела' }, 'შეჭამა': { act: 'eat', need: 's', he: 'съел', she: 'съела', as: 'saw' }, 'შემიჭამია': { act: 'eat', need: 's', he: 'съел', she: 'съела', as: 'me' }, 'შეგიჭამია': { act: 'eat', need: 's', he: 'съел', she: 'съела', as: 'you' },
  'დაულევია': { act: 'drink', need: 's', he: 'выпил', she: 'выпила' }, 'დალია': { act: 'drink', need: 's', he: 'выпил', she: 'выпила', as: 'saw' },
  'გაუღია': { act: 'open', need: 's', he: 'открыл', she: 'открыла' }, 'გააღო': { act: 'open', need: 's', he: 'открыл', she: 'открыла', as: 'saw' },
  'დაუხურავს': { act: 'close', need: 's', he: 'закрыл', she: 'закрыла' },
  'გაუტეხია': { act: 'break', need: 's', he: 'разбил', she: 'разбила' }, 'გატეხა': { act: 'break', need: 's', he: 'разбил', she: 'разбила', as: 'saw' },
  'დაუმალავს': { act: 'hide', need: 's', he: 'спрятал', she: 'спрятала' }, 'დამალა': { act: 'hide', need: 's', he: 'спрятал', she: 'спрятала', as: 'saw' },
  'დაუკარგავს': { act: 'lose', need: 's', he: 'потерял', she: 'потеряла' }, 'უპოვია': { act: 'find', need: 's', he: 'нашёл', she: 'нашла' },
  'უყიდია': { act: 'buy', need: 's', he: 'купил', she: 'купила' }, 'იყიდა': { act: 'buy', need: 's', he: 'купил', she: 'купила', as: 'saw' },
  'მოუტანია': { act: 'bring', need: 's', he: 'принёс', she: 'принесла' }, 'გამოუცხვია': { act: 'bake', need: 's', he: 'испёк', she: 'испекла' },
  'დაუტოვებია': { act: 'leave', need: 's', he: 'оставил', she: 'оставила' }, 'დაუწერია': { act: 'write', need: 's', he: 'написал', she: 'написала' },
  'დარჩენია': { act: 'left', need: 's', he: 'забыл', she: 'забыла' }, 'დავიწყებია': { act: 'forget', need: 's', he: 'забыл про', she: 'забыла про' }, 'დამვიწყებია': { act: 'forget', need: 's', he: 'забыл про', she: 'забыла про', as: 'me' },
  'ჰქონია': { act: 'have', need: 's', he: 'празднует', she: 'празднует' }, 'სცოდნია': { act: 'know', need: 's', he: 'знал', she: 'знала' },
  'ჩასძინებია': { act: 'sleep', need: 's', he: 'уснул', she: 'уснула' }, 'ჩამძინებია': { act: 'sleep', need: 's', he: 'уснул', she: 'уснула', as: 'me' },
  'ჩაგძინებია': { act: 'sleep', need: 's', he: 'уснул', she: 'уснула', as: 'you' },
  'წასულა': { act: 'go', need: '0', he: 'ушёл', she: 'ушла' }, 'წავიდა': { act: 'go', need: '0', he: 'ушёл', she: 'ушла', as: 'saw' },
  'მოსულა': { act: 'come', need: '0', he: 'пришёл', she: 'пришла' }, 'მოვიდა': { act: 'come', need: '0', he: 'пришёл', she: 'пришла', as: 'saw' },
  'ყოფილა': { act: 'be', need: '0', he: 'был', she: 'была' },
}
/** Что: слово → [вещь (картинка), по-русски «кого, что»]. */
export const WHAT: Record<string, [string, string]> = {
  'ყველი': ['cheese', 'сыр'], 'ხაჭაპური': ['khach', 'хачапури'], 'რძე': ['milk', 'молоко'], 'ფანჯარა': ['window', 'окно'], 'კარი': ['door', 'дверь'], 'ფინჯანი': ['cup', 'чашку'],
  'თევზი': ['fish', 'рыбу'], 'გასაღები': ['key', 'ключ'], 'საჩუქარი': ['gift', 'подарок'], 'ტორტი': ['cake', 'торт'], 'წერილი': ['letter', 'письмо'], 'ქოლგა': ['umbrella', 'зонт'],
}
export const NAME: Record<Who, [string, boolean]> = { cat: ['Кот', false], nino: ['Нино', true], gran: ['Бабушка', true], bomb: ['Бомбора', false], all: ['Все', false] }

export type Room = 'kitchen' | 'hall' | 'pantry'
/** Улика: картинка, о чём она говорит, подпись. win/door — улика живёт на своём месте (окно, дверь). */
export interface Clue { ic: string; tells: 'who' | 'what'; ru: string; at?: 'win' | 'door' }
export interface CaseDef {
  /** Ключ фразы (data.ts) — вывод. */
  key: string
  room: Room
  who: Who
  act: Act
  thing?: string
  /** Главная улика — что случилось; вторая, чьи следы, добавляется сама. */
  what: Clue
  /** Плитки-ловушки. */
  traps: string[]
  /** На кого ещё похоже: для дел с третьей уликой. */
  alike: Who
}
const c = (key: string, room: Room, who: Who, act: Act, thing: string | undefined, what: [string, string, ('win' | 'door')?], traps: string[], alike: Who): CaseDef =>
  ({ key, room, who, act, ...(thing ? { thing } : {}), what: { ic: what[0], ru: what[1], tells: 'what', ...(what[2] ? { at: what[2] } : {}) }, traps, alike })
export const MARK: Record<Who, [string, string]> = { cat: ['paws', 'Кошачьи лапы'], nino: ['bow', 'Бантик Нино'], gran: ['yarn', 'Бабушкин клубок'], bomb: ['scarf', 'Шарф Бомборы'], all: ['secret', 'Все молчат'] }

export const CASES: Record<string, CaseDef> = {
  cheese_cat_t: c('cheese_cat_t', 'kitchen', 'cat', 'eat', 'cheese', ['cheesegone', 'Сыра нет, крошки есть'], ['ნინოს', 'კატამ', 'ხაჭაპური', 'შეჭამა'], 'nino'),
  cheese_cat: c('cheese_cat', 'kitchen', 'cat', 'eat', 'cheese', ['cheesegone', 'Сыра нет, крошки есть'], ['ნინოს', 'კატამ', 'რძე', 'შეჭამა'], 'nino'),
  cheese_nino: c('cheese_nino', 'pantry', 'nino', 'eat', 'cheese', ['cheesegone', 'Сыра нет, крошки есть'], ['კატას', 'ნინომ', 'ხაჭაპური', 'შეჭამა'], 'cat'),
  khach_bomb: c('khach_bomb', 'kitchen', 'bomb', 'eat', 'khach', ['khachgone', 'От хачапури — одна корочка'], ['კატას', 'ბომბორა', 'ყველი', 'შეჭამა'], 'cat'),
  khach_cat: c('khach_cat', 'kitchen', 'cat', 'eat', 'khach', ['khachgone', 'От хачапури — одна корочка'], ['ბებიას', 'კატა', 'ფინჯანი', 'დაულევია'], 'gran'),
  khach_gran: c('khach_gran', 'pantry', 'gran', 'eat', 'khach', ['khachgone', 'От хачапури — одна корочка'], ['კატას', 'ბებია', 'რძე', 'დაულევია'], 'cat'),
  milk_cat: c('milk_cat', 'kitchen', 'cat', 'drink', 'milk', ['milkgone', 'Стакан пуст, на полу лужа'], ['ნინოს', 'კატამ', 'ყველი', 'დალია'], 'bomb'),
  win_cat: c('win_cat', 'kitchen', 'cat', 'open', 'window', ['winopen', 'Окно нараспашку', 'win'], ['ნინოს', 'კატამ', 'რძე', 'გააღო'], 'nino'),
  win_nino: c('win_nino', 'pantry', 'nino', 'open', 'window', ['winopen', 'Окно нараспашку', 'win'], ['კატას', 'ნინომ', 'ყველი', 'გააღო'], 'cat'),
  door_nino: c('door_nino', 'hall', 'nino', 'close', 'door', ['door', 'Дверь закрыта', 'door'], ['კატას', 'ნინო', 'ფანჯარა', 'გაუღია'], 'cat'),
  cup_cat: c('cup_cat', 'kitchen', 'cat', 'break', 'cup', ['shards', 'Осколки чашки'], ['ბომბორას', 'კატამ', 'რძე', 'გატეხა'], 'bomb'),
  cup_bomb: c('cup_bomb', 'kitchen', 'bomb', 'break', 'cup', ['shards', 'Осколки чашки'], ['კატას', 'ბომბორა', 'ყველი', 'გატეხა'], 'cat'),
  fish_cat: c('fish_cat', 'hall', 'cat', 'hide', 'fish', ['fishtail', 'Из-под коврика торчит хвост'], ['ნინოს', 'კატამ', 'გასაღები', 'დამალა'], 'gran'),
  key_bomb: c('key_bomb', 'hall', 'bomb', 'lose', 'key', ['keygone', 'Крючок пуст: ключа нет'], ['ნინოს', 'ბომბორა', 'თევზი', 'უპოვია'], 'nino'),
  key_nino: c('key_nino', 'hall', 'nino', 'find', 'key', ['keyfound', 'Ключ снова на крючке'], ['ბომბორას', 'ნინომ', 'თევზი', 'დაუკარგავს'], 'bomb'),
  gift_nino: c('gift_nino', 'pantry', 'nino', 'buy', 'gift', ['receipt', 'Чек и обрезок ленты'], ['ბებიას', 'ნინომ', 'ტორტი', 'იყიდა'], 'gran'),
  cake_gran: c('cake_gran', 'kitchen', 'gran', 'bring', 'cake', ['cakebox', 'Коробка с тортом'], ['ნინოს', 'ბებია', 'საჩუქარი', 'გამოუცხვია'], 'nino'),
  bake_gran: c('bake_gran', 'kitchen', 'gran', 'bake', 'cake', ['flour', 'Мука и скалка'], ['კატას', 'ბებია', 'წერილი', 'მოუტანია'], 'nino'),
  letter_nino: c('letter_nino', 'hall', 'nino', 'leave', 'letter', ['letter', 'На полу письмо'], ['ბებიას', 'ნინომ', 'ტორტი', 'დაუწერია'], 'gran'),
  wrote_nino: c('wrote_nino', 'pantry', 'nino', 'write', 'letter', ['ink', 'Чернила ещё не высохли'], ['ბებიას', 'ნინომ', 'საჩუქარი', 'დაუტოვებია'], 'gran'),
  gone_nino: c('gone_nino', 'hall', 'nino', 'go', undefined, ['dooropen', 'Дверь открыта, следы наружу', 'door'], ['ნინოს', 'კატა', 'მოსულა', 'წავიდა'], 'cat'),
  gone_cat: c('gone_cat', 'hall', 'cat', 'go', undefined, ['dooropen', 'Дверь открыта, следы наружу', 'door'], ['კატას', 'ნინო', 'მოსულა', 'ყოფილა'], 'nino'),
  came_gran: c('came_gran', 'hall', 'gran', 'come', undefined, ['shoes', 'Мокрые туфли у порога'], ['ბებიას', 'ნინო', 'წასულა', 'მოვიდა'], 'nino'),
  here_gran: c('here_gran', 'pantry', 'gran', 'be', undefined, ['armchair', 'Кресло ещё тёплое'], ['ბებიას', 'კატა', 'წასულა'], 'cat'),
  umb_gran: c('umb_gran', 'hall', 'gran', 'left', 'umbrella', ['umbrella', 'Мокрый зонт в углу'], ['ნინოს', 'ბებია', 'ტორტი', 'მოუტანია'], 'nino'),
  slept_cat: c('slept_cat', 'pantry', 'cat', 'sleep', undefined, ['pillow', 'Подушка ещё тёплая'], ['კატა', 'ბომბორას', 'წასულა'], 'bomb'),
  slept_bomb: c('slept_bomb', 'pantry', 'bomb', 'sleep', undefined, ['pillow', 'Подушка ещё тёплая'], ['ბომბორა', 'კატას', 'მოსულა'], 'cat'),
  forgot_bomb: c('forgot_bomb', 'hall', 'bomb', 'forget', 'calendar', ['calq', 'Листок с вопросом'], ['ნინოს', 'ბომბორა', 'ჰქონია'], 'nino'),
  bday_bomb: c('bday_bomb', 'kitchen', 'bomb', 'have', 'calendar', ['calendar', 'Листок с тортом'], ['ბებიას', 'ბომბორა', 'დავიწყებია'], 'gran'),
  knew_nino: c('knew_nino', 'pantry', 'nino', 'know', undefined, ['secret', 'Палец у губ: секрет'], ['ნინო', 'კატას', 'ჩასძინებია'], 'cat'),
}
/** «Ух ты»: что нашёл луч и как удивиться. */
export interface WowDef { key: string; room: Room; ic: string; ru: string; adj: string; traps: string[] }
export const WOWS: Record<string, WowDef> = {
  cake: { key: 'whattasty', room: 'kitchen', ic: 'cake', ru: 'Торт под полотенцем!', adj: 'გემრიელი', traps: ['ლამაზი', 'იყო'] },
  lantern: { key: 'pretty', room: 'hall', ic: 'lantern', ru: 'Фонарик!', adj: 'ლამაზი', traps: ['გემრიელი', 'იყო'] },
  gent: { key: 'pretty', room: 'pantry', ic: 'c_gent', ru: 'Кот в бабочке!', adj: 'ლამაზი', traps: ['გემრიელი', 'იყო'] },
  khach: { key: 'whattasty', room: 'kitchen', ic: 'khach', ru: 'Горячий хачапури!', adj: 'გემრიელი', traps: ['ლამაზი', 'იყო'] },
}

/* ───────── Плёнка ───────── */
export interface DeedDef {
  who: Who; act: Act; thing?: string
  /** Фраза «видел сам» (если есть) и «понял по следам». */
  saw?: string; trace: string
  /** Что осталось в кадре: следы дела и чьи они. */
  after: string[]
  /** Чужие плитки для сборки. */
  traps: string[]
  /** Кто и кому говорит (урок 12): сам о себе, тебе, о нём. */
  say?: 'me' | 'you' | 'he'
}
const d = (who: Who, act: Act, thing: string | undefined, saw: string | undefined, trace: string, after: string[], traps: string[], say?: 'me' | 'you' | 'he'): DeedDef => ({ who, act, ...(thing ? { thing } : {}), ...(saw ? { saw } : {}), trace, after, traps, ...(say ? { say } : {}) })
export const DEEDS: Record<string, DeedDef> = {
  cheese: d('cat', 'eat', 'cheese', 'cheese_saw', 'cheese_cat', ['cheesegone', 'paws'], ['რძე']),
  milk: d('cat', 'drink', 'milk', 'milk_saw', 'milk_cat', ['milkgone', 'paws'], ['ყველი']),
  win: d('cat', 'open', 'window', 'win_saw', 'win_cat', ['winopen', 'paws'], ['ფინჯანი']),
  cup: d('cat', 'break', 'cup', 'cup_saw', 'cup_cat', ['shards', 'paws'], ['ფანჯარა']),
  fish: d('cat', 'hide', 'fish', 'fish_saw', 'fish_cat', ['fishtail', 'paws'], ['ყველი']),
  gone: d('nino', 'go', undefined, 'left_saw', 'gone_nino', ['dooropen', 'bow'], ['მოსულა']),
  came: d('gran', 'come', undefined, 'came_saw', 'came_gran', ['shoes', 'yarn'], ['წასულა']),
  gonecat: d('cat', 'go', undefined, undefined, 'gone_cat', ['dooropen', 'paws'], ['მოსულა']),
  winnino: d('nino', 'open', 'window', undefined, 'win_nino', ['winopen', 'bow'], ['კარი']),
  door: d('nino', 'close', 'door', undefined, 'door_nino', ['door', 'bow'], ['ფანჯარა']),
  gift: d('nino', 'buy', 'gift', undefined, 'gift_nino', ['receipt', 'bow'], ['ტორტი']),
  cake: d('gran', 'bring', 'cake', undefined, 'cake_gran', ['cakebox', 'yarn'], ['საჩუქარი']),
  bake: d('gran', 'bake', 'cake', undefined, 'bake_gran', ['flour', 'yarn'], ['ხაჭაპური']),
  umb: d('gran', 'left', 'umbrella', undefined, 'umb_gran', ['umbrella', 'yarn'], ['ტორტი']),
  lose: d('bomb', 'lose', 'key', undefined, 'key_bomb', ['keygone', 'scarf'], ['უპოვია']),
  find: d('nino', 'find', 'key', undefined, 'key_nino', ['keyfound', 'bow'], ['დაუკარგავს']),
  sleepcat: d('cat', 'sleep', undefined, undefined, 'slept_cat', ['pillow', 'paws'], ['წასულა']),
  // урок 12: чьи это слова и про кого
  me_ate: d('bomb', 'eat', 'khach', undefined, 'ate_me', ['khachgone', 'fork'], [], 'me'),
  you_ate: d('bomb', 'eat', 'khach', undefined, 'ate_you', ['khachgone', 'fork'], [], 'you'),
  he_ate: d('cat', 'eat', 'khach', undefined, 'khach_cat', ['khachgone', 'paws'], [], 'he'),
  me_slept: d('bomb', 'sleep', undefined, undefined, 'slept_me', ['pillow', 'scarf'], [], 'me'),
  you_slept: d('bomb', 'sleep', undefined, undefined, 'slept_you', ['pillow', 'scarf'], [], 'you'),
  he_slept: d('cat', 'sleep', undefined, undefined, 'slept_cat', ['pillow', 'paws'], [], 'he'),
}
/** «Кто съел сыр»: слово → кто и как; нужно, чтобы одна неверная наклейка отличалась ровно одним. */
export const OTHER_WHO: Record<string, string[]> = { ate_me: ['ate_you', 'khach_cat'], ate_you: ['ate_me', 'khach_cat'], khach_cat: ['ate_me', 'ate_you'], slept_me: ['slept_you', 'slept_cat'], slept_you: ['slept_me', 'slept_cat'], slept_cat: ['slept_me', 'slept_you'] }
