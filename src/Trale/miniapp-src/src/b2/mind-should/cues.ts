// Катушки «Машины времени» и пары «До поезда и после» — только данные (их сверяет тест).
// Каждое грузинское слово здесь — плитка: слово фразы из data.ts или ловушка из того же материала (material.json).

export type DayId = 'umb' | 'wake' | 'burnt' | 'win' | 'coat' | 'key' | 'tick' | 'much' | 'cake' | 'blab' | 'sleep' | 'call' | 'come' | 'late' | 'home' | 'door'
export type Hero = 'bomb' | 'nino' | 'cat'
/** me — «мне», you — «тебе», he — «ему, ей». */
export type Who = 'me' | 'you' | 'he'
export interface Reel {
  /** Ключ фразы (data.ts). */
  key: string
  day: DayId
  hero: Hero
  who: Who
  /** Что стряслось — одной строкой, без подсказки грузинского. */
  cue: string
  /** Ловушки: thing — чужая вещь, now — «ещё можно», who — «не тот человек», deed — другое дело. */
  traps: Partial<Record<'thing' | 'now' | 'who' | 'deed', string[]>>
  /** «Не надо было»: после фразы вещь вырывают из рук. */
  neg?: boolean
}
const r = (key: string, day: DayId, hero: Hero, who: Who, cue: string, traps: Reel['traps'], neg = false): Reel => ({ key, day, hero, who, cue, traps, ...(neg ? { neg } : {}) })

export const REELS: Record<string, Reel> = {
  // ── Бомбора о себе ──
  umb: r('umb_me', 'umb', 'bomb', 'me', 'Промок насквозь!', { thing: ['ტორტი'], now: ['ავიღო'], who: ['აგეღო'] }),
  wake: r('wake_me', 'wake', 'bomb', 'me', 'Автобус ушёл без меня!', { deed: ['დამეძინა'], now: ['დავიძინო'] }),
  burnt: r('say_me', 'burnt', 'bomb', 'me', 'Торт сгорел, а я молчал!', { deed: ['ამეღო'], now: ['ვთქვა'], who: ['გეთქვა'] }),
  win: r('win_me', 'win', 'bomb', 'me', 'Попугай улетел!', { thing: ['ბილეთი'], now: ['დავხურო'], who: ['დაგეხურა'] }),
  coat: r('coat_me', 'coat', 'bomb', 'me', 'Я превратился в сосульку!', { thing: ['ფანჯარა'], now: ['ჩავიცვა'], who: ['ჩაგეცვა'] }),
  key: r('key_me', 'key', 'bomb', 'me', 'Не могу попасть домой!', { thing: ['ტორტი'], now: ['ავიღო'], who: ['აგეღო'] }),
  tick: r('tick_me', 'tick', 'bomb', 'me', 'Меня не пустили в поезд!', { thing: ['ქურთუკი'], now: ['ვიყიდო'], who: ['გეყიდა'] }),
  much: r('nomuch_me', 'much', 'bomb', 'me', 'Ой, мой живот!', { deed: ['მეყიდა'], who: ['შეეჭამა'] }, true),
  cake: r('nocake_me', 'cake', 'bomb', 'me', 'Гости пришли, а торта нет!', { thing: ['ქოლგა'], who: ['შეეჭამა'], deed: ['ამეღო'] }, true),
  blab: r('nosay_me', 'blab', 'bomb', 'me', 'Проболтался про подарок!', { deed: ['შემეჭამა'], now: ['ვთქვა'], who: ['გეთქვა'] }, true),
  sleep: r('sleep_me', 'sleep', 'bomb', 'me', 'Глаза не открываются!', { deed: ['გამეღვიძა'], now: ['დავიძინო'], who: ['დაგეძინა'] }),
  call: r('call_me', 'call', 'bomb', 'me', 'Мама весь день ждала звонка!', { deed: ['მეყიდა'], now: ['დავრეკო'], who: ['დაგერეკა'] }),
  late: r('go_me', 'late', 'bomb', 'me', 'Опоздал на поезд!', { deed: ['გამეღვიძა'], now: ['წავიდე'], who: ['წასულიყო'] }),
  // ── говорим Бомборе: тебе ──
  umb_you: r('umb_you', 'umb', 'bomb', 'you', 'Бомбора промок', { thing: ['ტორტი'], now: ['ავიღო'], who: ['ამეღო'] }),
  say_you: r('say_you', 'burnt', 'bomb', 'you', 'Бомбора молчал, торт сгорел', { deed: ['აგეღო'], now: ['ვთქვა'], who: ['მეთქვა'] }),
  call_you: r('call_you', 'call', 'bomb', 'you', 'Мама Бомборы ждала звонка', { deed: ['გეყიდა'], now: ['დავრეკო'], who: ['დამერეკა'] }),
  coat_you: r('coat_you', 'coat', 'bomb', 'you', 'Бомбора замёрз', { thing: ['ფანჯარა'], now: ['ჩავიცვა'], who: ['ჩამეცვა'] }),
  sleep_you: r('sleep_you', 'sleep', 'bomb', 'you', 'Бомбора не выспался', { deed: ['გეფიქრა'], now: ['დავიძინო'], who: ['დამეძინა'] }),
  // ── рассказываем о других ──
  call_nino: r('call_nino', 'call', 'nino', 'he', 'Мама ждала звонка от Нино', { deed: ['აეღო'], who: ['ნინო', 'დამერეკა'] }),
  umb_he: r('umb_he', 'umb', 'bomb', 'he', 'Бомбора промок', { thing: ['ტორტი'], who: ['ბომბორა', 'ამეღო'] }),
  cat_cake: r('nocake_cat', 'cake', 'cat', 'he', 'Кот съел весь торт', { who: ['კატა', 'შემეჭამა'] }, true),
  cat_say: r('say_cat', 'burnt', 'cat', 'he', 'Кот видел дым и молчал', { deed: ['აეღო'], who: ['კატა', 'მეთქვა'] }),
  door_he: r('nodoor_he', 'door', 'bomb', 'he', 'Кот остался за дверью', { deed: ['აეღო'], who: ['ბომბორა'] }, true),
  // ── пойти, прийти, быть: кто — без хвостика ──
  come_nino: r('come_nino', 'come', 'nino', 'he', 'Нино пришла, а торта нет', { deed: ['წასულიყო'], who: ['ნინოს'] }),
  go_bomb: r('go_bomb', 'late', 'bomb', 'he', 'Поезд ушёл без Бомборы', { deed: ['მოსულიყო'], who: ['ბომბორას'] }),
  home_cat: r('home_me', 'home', 'cat', 'me', 'Кот жалуется: я весь мокрый', { deed: ['წავსულიყავი'], who: ['წასულიყავი'] }),
  come_cat: r('come_me', 'door', 'cat', 'me', 'Кот жалуется: дверь закрыли', { deed: ['გამეღვიძა'], now: ['წავიდე'] }),
}

/* ═════════ «До поезда и после» ═════════ */
export interface Haul {
  /** Вещь на перроне (картинка из art.ts). */
  thing: string
  now: string
  was: string
  /** Слово-плитка: ещё можно / уже поздно. */
  nowW: string
  wasW: string
}
export const HAULS: Record<string, Haul> = {
  umb: { thing: 'umbrella', now: 'umb_now', was: 'umb_me', nowW: 'ავიღო', wasW: 'ამეღო' },
  tick: { thing: 'ticket', now: 'tick_now', was: 'tick_me', nowW: 'ვიყიდო', wasW: 'მეყიდა' },
  call: { thing: 'phone', now: 'call_now', was: 'call_me', nowW: 'დავრეკო', wasW: 'დამერეკა' },
  win: { thing: 'window', now: 'win_now', was: 'win_me', nowW: 'დავხურო', wasW: 'დამეხურა' },
  coat: { thing: 'jacket', now: 'coat_now', was: 'coat_me', nowW: 'ჩავიცვა', wasW: 'ჩამეცვა' },
  say: { thing: 'bubble', now: 'say_now', was: 'say_me', nowW: 'ვთქვა', wasW: 'მეთქვა' },
  sleep: { thing: 'moon', now: 'sleep_now', was: 'sleep_me', nowW: 'დავიძინო', wasW: 'დამეძინა' },
}
/** Ход «кто»: про кого речь (портрет), фраза с пропуском и плитки. gap — какое слово пропущено. */
export interface WhoTurn { key: string; thing: string; who: 'bomb' | 'you' | 'nino' | 'cat' | 'hebomb'; here: boolean; gap: number; tiles: string[] }
export const WHO_TURNS: Record<string, WhoTurn> = {
  umb_me: { key: 'umb_me', thing: 'umbrella', who: 'bomb', here: false, gap: 2, tiles: ['ამეღო', 'აგეღო', 'აეღო'] },
  umb_you: { key: 'umb_you', thing: 'umbrella', who: 'you', here: false, gap: 2, tiles: ['აგეღო', 'ამეღო', 'აეღო'] },
  umb_he: { key: 'umb_he', thing: 'umbrella', who: 'hebomb', here: false, gap: 3, tiles: ['აეღო', 'ამეღო', 'აგეღო'] },
  umb_now: { key: 'umb_now', thing: 'umbrella', who: 'bomb', here: true, gap: 2, tiles: ['ავიღო', 'ამეღო', 'აგეღო'] },
  say_you: { key: 'say_you', thing: 'bubble', who: 'you', here: false, gap: 1, tiles: ['გეთქვა', 'მეთქვა', 'ეთქვა'] },
  say_cat: { key: 'say_cat', thing: 'bubble', who: 'cat', here: false, gap: 0, tiles: ['კატას', 'კატა'] },
  say_now: { key: 'say_now', thing: 'bubble', who: 'bomb', here: true, gap: 1, tiles: ['ვთქვა', 'მეთქვა', 'გეთქვა'] },
  call_nino: { key: 'call_nino', thing: 'phone', who: 'nino', here: false, gap: 0, tiles: ['ნინოს', 'ნინო'] },
  come_nino: { key: 'come_nino', thing: 'suitcase', who: 'nino', here: false, gap: 0, tiles: ['ნინო', 'ნინოს'] },
  go_bomb: { key: 'go_bomb', thing: 'suitcase', who: 'hebomb', here: false, gap: 0, tiles: ['ბომბორა', 'ბომბორას'] },
  go_me: { key: 'go_me', thing: 'suitcase', who: 'bomb', here: false, gap: 2, tiles: ['წავსულიყავი', 'წავიდე'] },
  go_now: { key: 'go_now', thing: 'suitcase', who: 'bomb', here: true, gap: 1, tiles: ['წავიდე', 'წავსულიყავი'] },
  tick_you: { key: 'tick_you', thing: 'ticket', who: 'you', here: false, gap: 2, tiles: ['გეყიდა', 'მეყიდა', 'ვიყიდო'] },
}
