// @ts-nocheck — план уроков: подписи шагов и механик — в lessonkit/types.ts и mechanics.ts.
// Модуль «Кто это сделал» (past-who) — раздел 6 плана A2. Грузится лениво, когда ученик открывает урок.
// Памятка строителю — lessonkit/README.md. Грузинский — только из data.ts (а туда — из таблиц плана, material.json).
import { createKit, BASE_ICONS, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, LessonFactory, SortCard, TruthCard } from '../../lessonkit'
import { META } from './meta'
import { DATA, DID, WHO, CAT_DAY, MOM_NOTE, caseKey } from './data'
import { ART, duo } from './art'
import { MECHANICS } from './mechanics'

const W = DATA.WORDS, PH = DATA.PHRASES
const ka = (k: string) => (W[k] ?? PH[k]).ka

// Облачко «не я!» для мультика и картинки «кто + что сделал», «Нино + место»
const bubble = (t: string) => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 14a8 8 0 0 1 8-8h36a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H30l-12 12v-12h-4a8 8 0 0 1-8-8z" fill="#fff" stroke="#2A1F18" stroke-width="2.5" stroke-linejoin="round"/><text x="32" y="29" text-anchor="middle" font-size="11.5" font-weight="800" fill="#E01A3C" font-family="'Noto Sans Georgian', system-ui, sans-serif">${t}</text></svg>`
const ACT_IC = { tsavida: 'left', movida: 'came', shechama: 'ate', iqida: 'bought', dalia: 'drank' }
const ICONS: Record<string, string> = {
  ...ART,
  me_ara: bubble(PH.me_ara.ka),
  ...Object.fromEntries(Object.keys(W).filter(k => k.startsWith('c_')).map(k => { const [, who, did] = k.split('_'); return [k, duo(ART[who], ART[ACT_IC[did]])] })),
  ...Object.fromEntries(['bazaar', 'sea', 'home', 'cafe'].map(p => ['n_' + p, duo(ART.nino, BASE_ICONS[p])])),
  cat_came: duo(ART.cat, ART.came), nino_left: duo(ART.nino, ART.left), mom_left: duo(ART.mom, ART.left), nino_came: duo(ART.nino, ART.came),
}

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ICONS })
const { S, P, recall } = kit
const caseLevel = MECHANICS.caseLevel(kit), arrowLevel = MECHANICS.arrowLevel(kit)
Object.assign(kit.CAP, { did: 'сделал', was: 'был', what: 'что', who: 'кто' })

const C = (who: string, verb: string, thing: string, also?: string[], t?: string) =>
  ({ who, verb, thing, also, line: caseKey(who, verb, t === '' ? undefined : (t ?? (['in', 'out'].includes(thing) ? undefined : thing))) })
const el = (sel: string) => kit.root()?.querySelector(sel) as HTMLElement | null

/* ───────── Мультики-правила (план, раздел 6.3) ───────── */
const EP_HE_WENT: EpisodeDef = {
  title: 'Нино ушла', cat: { x: -30 },
  props: [{ id: 'door', ic: 'door_open', x: 74, y: 8, w: 78 }, { id: 'nino', ic: 'nino', x: 52, y: 6, w: 58, off: true }],
  async run(a) {
    a.at(24); a.word(ka('tsavedi'), 'я ушёл', 'tsavedi'); await a.wait(900)
    await a.move(74); a.away(true); await a.wait(500)
    a.show('nino')
    await a.tap('nino', 'Теперь у двери Нино. Нажми на неё')
    a.place('nino', 74, 8)
    await a.swap({ hint: 'Нажми на слово: как сказать это про Нино?', to: ka('tsavida'), toRu: 'он ушёл, она ушла', toA: 'c_nino_tsavida' })
    a.gone('nino'); await a.wait(500)
    a.away(false); a.word(ka('movedi'), 'я пришёл', 'movedi'); await a.move(40); await a.wait(500)
    a.catMove(2)
    await a.tap('cat', 'А теперь пришёл кот. Нажми на кота')
    await a.swap({ hint: 'Нажми на слово: кот пришёл', to: ka('movida'), toRu: 'он пришёл, она пришла', toA: 'c_cat_movida' })
    a.cat('cheer')
    a.note(`Про другого — на конце <b lang="ka">ა</b>: <b lang="ka">${ka('tsavida')}</b>, <b lang="ka">${ka('movida')}</b>.`)
  },
}

// последняя буква слова в субтитре отвалится, когда прилипнет новый хвост
const dropTail = () => el('.tword b:last-child')?.classList.add('drop')
const EP_HE_DID: EpisodeDef = {
  title: 'Про другого', cat: { x: 70 },
  props: [{ id: 'bed', ic: 'slept', x: 40, y: 8, w: 64, off: true }],
  async run(a) {
    a.at(14); a.pose('stretch')
    a.split([{ t: 'გა', kind: 'pre' }, { t: 'ვ', kind: 'end', ru: 'я' }, { t: 'იღვიძ', kind: 'mid' }, { t: 'ე', kind: 'end' }], 'я проснулся')
    kit.say('gavighvidze'); await a.wait(1700)
    a.pose(''); a.word(ka('gavighvidze'), 'я проснулся')
    await a.cutAt(2, 'А теперь проснулся кот. Убери <b lang="ka">ვ</b> — она только у «я»')
    dropTail()
    await a.morph({ add: 'ა', to: ka('gaighvidza'), toRu: 'он проснулся', toA: 'gaighvidza', drag: 'И хвост другой: прилепи <b lang="ka">ა</b> на конец' })
    a.cat('cheer'); await a.wait(600)
    a.show('bed'); a.word(ka('davidzine'), 'я заснул', 'davidzine'); await a.wait(700)
    await a.cutAt(2, 'Теперь сам: сделай «он заснул»')
    dropTail()
    await a.morph({ add: 'ა', to: ka('daidzina'), toRu: 'он заснул', toA: 'daidzina', drag: 'Прилепи хвост' })
    a.cat('sleep')
    a.note(`Я — с <b lang="ka">ვ</b> и на <b lang="ka">ე</b>. Он, она — без <b lang="ka">ვ</b> и на <b lang="ka">ა</b>.`)
  },
}

const EP_MA: EpisodeDef = {
  title: 'Значок', cat: { x: 78 },
  props: [
    { id: 'table', ic: 'table', x: 40, y: 4, w: 86 }, { id: 'plate', ic: 'ate', x: 45, y: 30, w: 50 },
    { id: 'boy', ic: 'boy', x: 12, y: 8, w: 62 }, { id: 'no', ic: 'me_ara', x: 20, y: 52, w: 62, off: true },
    { id: 'badge', ic: 'badge_ma', x: 44, y: 62, w: 46 }, { id: 'badgem', ic: 'badge_m', x: 44, y: 62, w: 46, off: true },
  ],
  async run(a) {
    a.word(ka('shechama'), 'он съел', 'shechama'); await a.wait(900)
    a.catSay('?'); await a.wait(900); a.catHush()
    a.word(ka('boy'), 'мальчик', 'boy', true)
    await a.drag('badge', 'boy', 'Кто съел? Перетащи значок на мальчика')
    a.place('badge', 16, 34)
    await a.morph({ add: 'მა', to: ka('boyM'), toRu: 'мальчик — тот, кто сделал', toA: 'boyM' })
    a.word(ka('c_boy_shechama'), 'мальчик съел', 'c_boy_shechama'); await a.wait(1500)
    a.show('no'); a.fx('boy', 'live'); kit.say('me_ara'); await a.wait(1600)
    a.gone('no'); a.gone('badge'); a.show('badgem')
    a.word(ka('cat'), 'кот', 'cat')
    await a.drag('badgem', 'cat', 'Значит, кот. Перетащи значок на кота — он стал короче')
    a.place('badgem', 80, 34)
    await a.morph({ add: 'მ', to: ka('catM'), toRu: 'кот — тот, кто сделал', toA: 'catM' })
    a.word(ka('c_cat_shechama'), 'кот съел', 'c_cat_shechama'); a.cat('cheer'); await a.wait(1400)
    a.note(`Кто сделал — тому значок: <b lang="ka">${ka('boy')}</b> → <b lang="ka">${ka('boyM')}</b>, <b lang="ka">${ka('cat')}</b> → <b lang="ka">${ka('catM')}</b>.`)
  },
}

// нажал не тот значок — подсказка, без «ошибки»
const wrongBadge = (id: string, html: string) => { const b = el(`.p-${id}`); if (b) b.onclick = () => { kit.fx.bad(); kit.shake(b); kit.tip(b, html, 'below') } }
const EP_M: EpisodeDef = {
  title: 'Короткий значок',
  props: [
    { id: 'woman', ic: 'woman', x: 24, y: 6, w: 52, label: ka('woman') }, { id: 'mom', ic: 'mom', x: 43, y: 6, w: 52, label: ka('mom') },
    { id: 'nino', ic: 'nino', x: 62, y: 6, w: 52, label: ka('nino') }, { id: 'man', ic: 'man', x: 81, y: 6, w: 52, label: ka('man') },
    { id: 'badge', ic: 'badge_ma', x: 34, y: 60, w: 46 }, { id: 'badgem', ic: 'badge_m', x: 62, y: 60, w: 46 },
  ],
  async run(a) {
    a.at(2)
    const one = async (who: string, badge: string, hint: string, own = false) => {
      const w = WHO[who], sfx = badge === 'badge' ? 'მა' : 'მ', other = badge === 'badge' ? 'badgem' : 'badge'
      a.word(w.ka, w.ru, who, sfx === 'მა')
      if (own) wrongBadge(other, sfx === 'მა' ? `Слово на <b lang="ka">ი</b> — значок целый` : `Слово на гласную — значок короткий`)
      await a.drag(badge, who, hint)
      kit.untip(); const o = el(`.p-${other}`); if (o) o.onclick = null
      await a.morph({ add: sfx, to: w.m, toRu: `${w.ru} — кто сделал`, toA: who + 'M' })
    }
    await one('woman', 'badge', 'Перетащи значок <b lang="ka">მა</b> на женщину')
    await one('mom', 'badgem', 'А маме — короткий значок <b lang="ka">მ</b>')
    a.note(`Слово на <b lang="ka">ი</b> — <b lang="ka">ი</b> уходит, значок целый: <b lang="ka">მა</b>. Слово на <b lang="ka">ა</b>, <b lang="ka">ო</b> — значок короткий: <b lang="ka">მ</b>.`)
    await a.wait(1800)
    await one('nino', 'badgem', 'Теперь сам: какой значок у Нино?', true)
    await one('man', 'badge', 'И мужчине', true)
  },
}

const EP_NO_MA: EpisodeDef = {
  title: 'Значок не липнет', cat: { x: 8 },
  props: [{ id: 'door', ic: 'door_open', x: 76, y: 8, w: 78 }, { id: 'nino', ic: 'nino', x: 36, y: 6, w: 58 }, { id: 'bag', ic: 'bought', x: 20, y: 6, w: 50 }, { id: 'cup', ic: 'drank', x: 20, y: 6, w: 50, off: true }],
  async run(a) {
    a.word(ka('c_nino_iqida'), 'Нино купила', 'c_nino_iqida'); await a.wait(1800)
    a.place('nino', 74, 8); await a.wait(700)
    a.word(ka('tsavida'), '…ушла', 'tsavida')
    await a.prefix({ add: WHO.nino.ka, to: ka('c_nino_tsavida'), toRu: 'Нино ушла', toA: 'c_nino_tsavida', space: true, choice: [WHO.nino.m, WHO.nino.ka],
      why: { [WHO.nino.m]: 'Значок не прилип: «ушла» — без значка' }, drag: 'Нино ушла. Какое слово встанет в начало?' })
    a.gone('nino')
    a.note('Ушёл, пришёл, вернулся, был — без значка. У дел из этого урока — купил, съел, выпил, открыл, проснулся, заснул — значок нужен.')
    await a.wait(2200); a.unnote()
    a.gone('bag'); a.word(ka('movida'), '…пришла', 'movida')
    await a.prefix({ add: WHO.mom.ka, to: ka('c_mom_movida'), toRu: 'мама пришла', toA: 'c_mom_movida', space: true, choice: [WHO.mom.ka, WHO.mom.m],
      why: { [WHO.mom.m]: '«Пришла» — без значка' }, drag: 'Проверка: мама пришла' })
    a.show('nino'); a.place('nino', 36, 6); a.show('cup'); a.word(ka('dalia'), '…выпила', 'dalia')
    await a.prefix({ add: WHO.nino.m, to: ka('c_nino_dalia'), toRu: 'Нино выпила', toA: 'c_nino_dalia', space: true, choice: [WHO.nino.ka, WHO.nino.m],
      why: { [WHO.nino.ka]: '«Выпила» — это дело: нужен значок' }, drag: 'А теперь: Нино выпила' })
    a.cat('cheer')
    a.note('Ушёл, пришёл, вернулся, был — без значка. У дел из этого урока — купил, съел, выпил, открыл, проснулся, заснул — значок нужен.')
  },
}

const EP_THING: EpisodeDef = {
  title: 'Что съел', cat: { x: 74 },
  props: [{ id: 'table', ic: 'table', x: 38, y: 4, w: 86 }, { id: 'khach', ic: 'khach', x: 43, y: 30, w: 54 }, { id: 'plate', ic: 'ate', x: 43, y: 30, w: 54, off: true }, { id: 'cheese', ic: 'cheese', x: 8, y: 58, w: 48, off: true }],
  async run(a) {
    a.at(12); a.word(ka('khach_shevchame'), 'я съел хачапури', 'khach_shevchame'); await a.wait(1800)
    await a.tap('cat', 'А теперь хачапури съел кот. Нажми на кота')
    a.gone('khach'); a.show('plate'); a.cat('cheer')
    a.split([[{ t: WHO.cat.ka, kind: 'mid' }, { t: 'მ', kind: 'end', ru: 'кто сделал' }], [{ t: DID.shechama[0], kind: 'dim' }], [{ t: ka('khach'), kind: 'pre', ru: 'как в словаре' }]], 'кот съел хачапури')
    kit.say('c_cat_shechama_khach'); await a.wait(2400)
    // разбор по частям высокий: к подсказке хода возвращаем фразу одной строкой
    a.word(ka('c_cat_shechama_khach'), 'кот съел хачапури'); a.note('У того, кто сделал, — значок. У вещи — ничего.'); await a.wait(2400)
    a.unnote(); a.show('cheese')
    await a.drag('cheese', 'plate', 'Поменяй вещь: положи на тарелку сыр')
    a.place('cheese', 44, 32); await a.wait(400)
    a.word(ka('c_cat_shechama_cheese'), 'кот съел сыр', 'c_cat_shechama_cheese'); await a.wait(1200)
    a.gone('cheese')
  },
}

const EP_O: EpisodeDef = {
  title: 'Взял и положил', cat: { x: 30 },
  props: [{ id: 'key', ic: 'key', x: 50, y: 6, w: 44 }, { id: 'door', ic: 'door_shut', x: 76, y: 8, w: 78 }, { id: 'dooro', ic: 'door_open', x: 76, y: 8, w: 78, off: true }],
  async run(a) {
    a.at(6); a.word(ka('aighe'), 'ты взял', 'aighe'); a.say(ka('aighe') + '?'); await a.wait(900)
    a.place('key', 36, 22); a.cat('cheer'); await a.wait(1100); a.hush()
    await a.swap({ hint: 'Кот взял ключ. Нажми на слово: как сказать «он взял»?', to: ka('aigho'), toRu: 'он взял', toA: 'aigho' })
    a.note(`У нескольких слов про другого на конце <b lang="ka">ო</b>: <b lang="ka">${ka('aigho')}</b> — взял, <b lang="ka">${ka('dado')}</b> — положил, <b lang="ka">${ka('gaagho')}</b> — открыл.`)
    await a.wait(2800); a.unnote()
    await a.tap('door', 'Открой дверь пальцем')
    a.gone('door'); a.show('dooro'); kit.tone(240, 0.24, 'sawtooth', 0.03, 380)
    a.word(ka('gaagho'), 'он открыл', 'gaagho'); await a.wait(900)
  },
}

/* ───────── Карточки сортировки ───────── */
const pair = (l: string, r: string, whyL: string, whyR: string): SortCard[] => [
  { ic: l, frame: ka(l), ru: W[l].ru, side: 'l', audio: l, why: `<b lang="ka">${ka(l)}</b> — ${whyL}` },
  { ic: r, frame: ka(r), ru: W[r].ru, side: 'r', audio: r, why: `<b lang="ka">${ka(r)}</b> — ${whyR}` },
]
const meHe = (pairs: [string, string][]) => pairs.flatMap(([l, r]) => pair(l, r, `«${W[l].ru}»: про себя — с <b lang="ka">ვ</b>`, `«${W[r].ru}»: про другого`))
const Z = (lc: string, l: string, rc: string, r: string) => ({ l: { cap: lc, ka: l }, r: { cap: rc, ka: r } })
const ME_SHE = Z('я', ka('tsavedi'), 'она', ka('tsavida')), ME_HE = Z('я', ka('tsavedi'), 'он', ka('tsavida'))
// «ушёл / пришёл»: ვ есть и в წავიდა — различает конец: про себя на ე, про другого на ა
const endEA = (pairs: [string, string][]) => pairs.flatMap(([l, r]) => pair(l, r, `«${W[l].ru}»: про себя — на <b lang="ka">ე</b>`, `«${W[r].ru}»: про другого — на <b lang="ka">ა</b>`))
const CARDS_L1 = () => kit.shuffle([...endEA([['tsavedi', 'tsavida'], ['movedi', 'movida']]), ...meHe([['viqavi', 'iqo']])])
const CARDS_L3 = () => kit.shuffle(meHe([['gavighvidze', 'gaighvidza'], ['davidzine', 'daidzina'], ['davbrundi', 'dabrunda']]))
const CARDS_L13 = () => kit.shuffle(meHe([['avighe', 'aigho'], ['davde', 'dado'], ['gavaghe', 'gaagho'], ['davkhure', 'dakhura']]))
const PLAIN_MARK = Z('просто слово', WHO.cat.ka, 'кто сделал', WHO.cat.m)
const CARDS_MARK = () => kit.shuffle((['cat', 'boy'] as const).flatMap(w => pair(w, w + 'M', `просто «${WHO[w].ru}»`, `со значком: ${WHO[w].ru} что-то сделал`)))
const MA_M = Z('значок', 'მა', 'значок', 'მ')
const CARDS_MA = (n = 6): SortCard[] => kit.shuffle(Object.keys(WHO).filter(w => w !== 'girl')).slice(0, n).map(w => {
  const x = WHO[w], full = x.m.endsWith('მა')
  return { ic: w, frame: x.ka, ru: x.ru, side: full ? 'l' : 'r', audio: w + 'M', why: `<b lang="ka">${x.ka}</b> → <b lang="ka">${x.m}</b>: ${full ? `слово на <b lang="ka">ი</b> — значок целый` : 'слово на гласную — значок короткий'}` }
})
const THERE_HERE = Z('туда, прочь', ka('tsavida'), 'сюда', ka('movida'))
const CARDS_DIR = (): SortCard[] => kit.shuffle((['tsavedi', 'movedi', 'tsavida', 'movida', 'c_nino_tsavida', 'c_mom_movida'] as const).map((k, i) =>
  ({ ic: k, frame: ka(k), ru: W[k].ru, side: i % 2 ? 'r' : 'l', audio: k, why: `<b lang="ka">${ka(k)}</b> — ${W[k].ru}` })))
const NO_YES = Z('без значка', WHO.nino.ka, 'со значком', WHO.nino.m)
const CARDS_NEED = (): SortCard[] => kit.shuffle([...kit.shuffle(['tsavida', 'movida', 'dabrunda', 'iqo']).slice(0, 3).map(k => [k, 'l']), ...kit.shuffle(['shechama', 'iqida', 'dalia', 'gaighvidza', 'daidzina']).slice(0, 3).map(k => [k, 'r'])]).map(([k, side]) =>
  ({ ic: k, frame: ka(k), ru: W[k].ru, side, audio: k, why: side === 'l' ? `<b lang="ka">${ka(k)}</b> — ушёл, пришёл, вернулся, был: без значка` : `<b lang="ka">${ka(k)}</b> — это дело: тому, кто сделал, нужен значок` }))
const OPEN_SHUT = Z('открыл', ka('gaagho'), 'закрыл', ka('dakhura'))
const CARDS_OPEN = (): SortCard[] => kit.shuffle([['door_open', 'door', 'l'], ['door_shut', 'door', 'r'], ['window_open', 'window', 'l'], ['window_shut', 'window', 'r']]).map(([ic, k, side]) =>
  ({ ic, frame: ka(k), ru: side === 'l' ? `${W[k].ru}: открыто` : `${W[k].ru}: закрыто`, side, audio: side === 'l' ? 'gaagho' : 'dakhura', why: side === 'l' ? `Открыто — значит, кто-то открыл: <b lang="ka">${ka('gaagho')}</b>` : `Закрыто — кто-то закрыл: <b lang="ka">${ka('dakhura')}</b>` }))
// «я / ты» из «Вчера» — запасная разминка урока 13 (формы — из таблицы материала «Вчера»)
const ME_YOU = Z('я', 'დავლიე', 'ты', 'დალიე')
const CARDS_YOU = (): SortCard[] => kit.shuffle([['დავლიე', 'я выпил', 'l'], ['დალიე', 'ты выпил', 'r'], ['შევჭამე', 'я съел', 'l'], ['შეჭამე', 'ты съел', 'r'], ['წავედი', 'я ушёл', 'l'], ['წახვედი', 'ты ушёл', 'r']]).map(([f, ru, side]) =>
  ({ ic: f === 'წავედი' ? 'tsavedi' : undefined, frame: f, ru, side, why: side === 'l' ? `<b lang="ka">${f}</b> — про себя: с <b lang="ka">ვ</b>` : `<b lang="ka">${f}</b> — «ты»: без <b lang="ka">ვ</b>` }))

/* ───────── Правда или нет ───────── */
const T = (ic: string, k: string, truth: boolean, why: string): TruthCard => ({ ic, ka: ka(k), truth, ru: (W[k] ?? PH[k]).ru, why, audio: k })
const TRUTH_DOOR: TruthCard[] = [
  T('c_mom_movida', 'c_mom_movida', true, 'На картинке мама пришла'), T('c_cat_tsavida', 'c_cat_movida', false, 'Кот на картинке ушёл, а в подписи — пришёл'),
  T('c_nino_tsavida', 'c_nino_tsavida', true, 'Нино ушла — так и написано'), T('c_nino_movida', 'c_mom_movida', false, 'Пришла Нино, а не мама'),
  T('c_cat_movida', 'c_cat_movida', true, 'Кот пришёл'), T('c_mom_tsavida', 'c_mom_movida', false, 'Мама ушла, а в подписи — пришла'),
]
const TRUTH_WAS: TruthCard[] = [
  T('n_bazaar', 'n_bazaar', true, 'Нино была на рынке'), T('n_sea', 'n_home_not', true, 'Нино на море — значит, дома её не было'),
  T('n_home', 'n_home_not', false, `Нино дома. <b lang="ka">არ</b> перед словом — «не»`), T('n_cafe', 'n_sea', false, 'Нино была в кафе, а не на море'),
  T('n_sea', 'n_sea', true, 'Нино была на море'), T('n_bazaar', 'n_home', false, 'Нино была на рынке, а не дома'),
]

/* ───────── Переписка ───────── */
const ninoChat = () => kit.chatEl('Нино', 'только что из Тбилиси')
const momChat = () => kit.chatEl('Мама Нино', 'ищет Нино', 'დ')
const NINO = {
  whoCame: { ask: [PH.q_vin_movida.ka, 'кто пришёл?', 'q_vin_movida'], pics: ['mom', 'came'], slots: ['who', 'did'], need: [WHO.mom.ka, ka('movida')],
    tiles: [[WHO.mom.ka, 'who'], [ka('movida'), 'did'], [ka('movedi'), 'did'], [ka('tsavida'), 'did'], [WHO.cat.ka, 'who']],
    bad: { [ka('movedi')]: 'Это «я пришёл». Про маму — на конце <b lang="ka">ა</b>', [ka('tsavida')]: 'Это «ушла». А мама пришла', [WHO.cat.ka]: 'На картинке мама' }, ru: 'Мама пришла', audio: 'c_mom_movida', guide: true },
  whoCameCat: { ask: [PH.q_vin_movida.ka, 'кто пришёл?', 'q_vin_movida'], pics: ['cat', 'came'], slots: ['who', 'did'], need: [WHO.cat.ka, ka('movida')],
    tiles: [[WHO.cat.ka, 'who'], [ka('movida'), 'did'], [ka('movedi'), 'did'], [WHO.nino.ka, 'who']], bad: { [ka('movedi')]: 'Это «я пришёл»', [WHO.nino.ka]: 'На картинке кот' }, ru: 'Кот пришёл', audio: 'c_cat_movida' },
  where: { ask: [PH.q_nino_sad.ka, 'где была Нино?', 'q_nino_sad'], pics: ['nino', 'bazaar'], slots: ['who', 'where', 'was'], need: [WHO.nino.ka, 'ბაზარში', ka('iqo')],
    tiles: [[WHO.nino.ka, 'who'], ['ბაზარში', 'where'], [ka('iqo'), 'was'], [ka('viqavi'), 'was'], ['სახლში', 'where']],
    bad: { [ka('viqavi')]: 'Это «я был». Про Нино — <b lang="ka">იყო</b>', 'სახლში': 'На картинке рынок' }, ru: 'Нино была на рынке', audio: 'n_bazaar' },
  whoBought: { ask: [PH.q_vin_iqida.ka, 'кто купил хлеб?', 'q_vin_iqida'], pics: ['mom', 'bought'], slots: ['who', 'did'], need: [WHO.mom.m, ka('iqida')],
    tiles: [[WHO.mom.m, 'who'], [ka('iqida'), 'did'], [WHO.mom.ka, 'who'], ['ვიყიდე', 'did']],
    bad: { [WHO.mom.ka]: 'Мама купила — ей нужен значок', 'ვიყიდე': 'Это «я купил». Про маму — без <b lang="ka">ვ</b> и на <b lang="ka">ა</b>' }, ru: 'Мама купила', audio: 'c_mom_iqida' },
  ninoLeft: { cue: 'Нино ушла', pics: ['nino', 'left'], slots: ['who', 'did'], need: [WHO.nino.ka, ka('tsavida')],
    tiles: [[WHO.nino.ka, 'who'], [ka('tsavida'), 'did'], [WHO.nino.m, 'who'], [ka('dalia'), 'did']], bad: { [WHO.nino.m]: '«Ушла» — без значка', [ka('dalia')]: 'Это «выпила»' }, ru: 'Нино ушла', audio: 'c_nino_tsavida' },
  ninoDrank: { cue: 'Нино выпила', pics: ['nino', 'drank'], slots: ['who', 'did'], need: [WHO.nino.m, ka('dalia')],
    tiles: [[WHO.nino.m, 'who'], [ka('dalia'), 'did'], [WHO.nino.ka, 'who'], [ka('tsavida'), 'did']], bad: { [WHO.nino.ka]: '«Выпила» — дело: нужен значок', [ka('tsavida')]: 'Это «ушла»' }, ru: 'Нино выпила', audio: 'c_nino_dalia' },
  catAte: { cue: 'Кот съел хачапури', pics: ['cat', 'ate', 'khach'], slots: ['who', 'did', 'what'], need: [WHO.cat.m, ka('shechama'), ka('khach')],
    tiles: [[WHO.cat.m, 'who'], [ka('shechama'), 'did'], [ka('khach'), 'what'], [WHO.cat.ka, 'who'], ['შევჭამე', 'did'], [ka('cheese'), 'what']],
    bad: { [WHO.cat.ka]: 'Кот съел — ему нужен значок', 'შევჭამე': 'Это «я съел»', [ka('cheese')]: 'На картинке хачапури' }, ru: 'Кот съел хачапури', audio: 'c_cat_shechama_khach' },
  whoAte: { ask: [PH.q_vin_shechama.ka, 'кто съел?', 'q_vin_shechama'], pics: ['boy', 'ate'], slots: ['who', 'did'], need: [WHO.boy.m, ka('shechama')],
    tiles: [[WHO.boy.m, 'who'], [ka('shechama'), 'did'], [WHO.boy.ka, 'who'], [ka('dalia'), 'did']], bad: { [WHO.boy.ka]: 'Мальчик съел — нужен значок', [ka('dalia')]: 'Это «выпил»' }, ru: 'Мальчик съел', audio: 'c_boy_shechama' },
  whoOpened: { ask: [PH.q_vin_gaagho.ka, 'кто открыл окно?', 'q_vin_gaagho'], pics: ['cat', 'window_open'], slots: ['who', 'did', 'what'], need: [WHO.cat.m, ka('gaagho'), ka('window')],
    tiles: [[WHO.cat.m, 'who'], [ka('gaagho'), 'did'], [ka('window'), 'what'], [WHO.cat.ka, 'who'], [ka('dakhura'), 'did'], [ka('door'), 'what']],
    bad: { [WHO.cat.ka]: 'Кот открыл — нужен значок', [ka('dakhura')]: 'Это «закрыл»', [ka('door')]: 'Это дверь, а открыто окно' }, ru: 'Кот открыл окно', audio: 'c_cat_gaagho_window' },
}

/* ───────── Пары «кто кого увидел» ───────── */
const PAIRS = [{ a: 'cat', b: 'boy' }, { a: 'girl', b: 'cat' }, { a: 'mom', b: 'nino' }, { a: 'boy', b: 'girl' }, { a: 'man', b: 'woman' }].map(p => ({ ...p, verb: 'dainakha' }))
const pairsN = (n: number) => kit.shuffle(PAIRS).slice(0, n)

const DOOR_CARDS = ['c_nino_tsavida', 'c_mom_movida', 'c_cat_tsavida', 'c_cat_movida', 'c_nino_movida', 'c_mom_tsavida']
const end = (big: string, text: string, keys: string[]) => ({ big, text, items: kit.items(keys) })

const PLAN: LessonFactory[] = [
  /* ─── Часть I. Он пришёл, она ушла ─── */
  () => ({ act: 0, title: 'Она ушла', sub: ka('tsavida'), levels: [
    { review: true, name: 'Из «Вчера»: следы', run: recall.use('past-yesterday.trailLevel', { rounds: 2, seq: 1, verb: 'mix' }, S.bubbleRounds({ pool: ['tsavedi', 'movedi', 'viqavi'], n: 3, rounds: 3, listen: true })) },
    { name: 'Мультик: Нино ушла', run: S.episode(EP_HE_WENT) },
    { name: 'Я или она', run: S.sortRounds({ cards: CARDS_L1(), zones: ME_SHE }) },
    { name: 'Кто пришёл, кто ушёл', run: S.of('caseLevel', caseLevel, { cases: [C('nino', 'tsavida', 'out'), C('mom', 'movida', 'in'), C('cat', 'movida', 'in'), C('mom', 'tsavida', 'out')], suspects: 2, guide: true }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: DOOR_CARDS, n: 3, rounds: 4, listen: true }) },
  ], end: end(ka('c_nino_tsavida'), 'Ты умеешь сказать про другого: ушла, пришла.', ['tsavida', 'movida', 'c_nino_tsavida']) }),

  () => ({ act: 0, title: 'Кто пришёл?', sub: ka('vin') + '?', levels: [
    { review: true, name: 'Из «Знакомства»: семья', run: S.pairsLevel(['mom', 'dad', 'cat']) },
    { name: 'Два слова', run: S.learnRow(['vin', 'is']) },
    { name: 'Нино спрашивает', run: S.ninoStep(NINO.whoCame, ninoChat()) },
    { name: 'Кто у двери', run: S.of('caseLevel', caseLevel, { cases: [C('nino', 'movida', 'in'), C('cat', 'tsavida', 'out'), C('boy', 'movida', 'in'), C('mom', 'tsavida', 'out')], suspects: 3, ru: false }) },
    { name: 'Правда или нет', run: S.truthRounds({ cards: TRUTH_DOOR, rounds: 4 }) },
  ], end: end(PH.q_vin_movida.ka, 'Ты спрашиваешь «кто?» и отвечаешь.', ['vin', 'is', 'c_mom_movida']) }),

  () => ({ act: 0, title: 'Проснулся, заснул', sub: 'день кота', levels: [
    { review: true, name: 'Из «Вчера»: штамп', run: recall.use('past-yesterday.stampLevel', { rows: ['wake', 'sleep', 'breakfast'], stamps: 3 }, S.bubbleRounds({ pool: ['gavighvidze', 'davidzine', 'davbrundi'], n: 3, rounds: 3, listen: true })) },
    { name: 'Мультик: про другого', run: S.episode(EP_HE_DID) },
    { name: 'Я или он', run: S.sortRounds({ cards: CARDS_L3(), zones: Z('я', ka('gavighvidze'), 'он', ka('gaighvidza')), fuse: true }) },
    { name: 'День кота на слух', run: S.orderLevel({ keys: ['gaighvidza', 'tsavida', 'dabrunda', 'daidzina'], listen: true, who: 'Кот', sub: 'его день — на слух', ava: 'კ' }) },
    { name: 'Подпиши картинки', run: S.labelLevel(['gaighvidza', 'daidzina', 'dabrunda', 'tsavida']) },
  ], end: end(`${ka('gaighvidza')} · ${ka('daidzina')}`, 'День кота в четырёх словах.', ['gaighvidza', 'daidzina', 'dabrunda']) }),

  () => ({ act: 0, title: 'Где была Нино', sub: ka('iqo'), levels: [
    { review: true, name: 'Из «По городу»: такси', run: recall.city.taxi({ ear: true }) },
    { name: 'Где была Нино', run: S.bubbleRounds({ pool: ['n_bazaar', 'n_sea', 'n_home', 'n_cafe'], n: 3, rounds: 3 }) },
    { name: 'Была или не была', run: S.truthRounds({ cards: TRUTH_WAS, rounds: 4, intro: `<b lang="ka">არ</b> перед словом — «не»: <b lang="ka">${PH.ar_iqo.ka}</b>` }) },
    { name: 'Мама спрашивает', run: S.ninoStep(NINO.where, momChat()) },
    { name: 'Поймай слово', run: S.catchLevel({ pool: ['tsavida', 'movida', 'iqo', 'gaighvidza', 'daidzina', 'dabrunda'], rounds: 4 }) },
  ], end: end(ka('n_bazaar'), 'Ты рассказал, где была Нино — и где её не было.', ['iqo', 'n_bazaar', 'n_sea']) }),

  () => ({ act: 0, title: 'Кто где был', sub: 'итог части', levels: [
    { review: true, name: 'Два дела у двери', run: S.of('caseLevel', caseLevel, { cases: [C('cat', 'movida', 'in'), C('nino', 'tsavida', 'out')], suspects: 3, ru: false }) },
    { name: 'День кота', run: S.readLevel({ title: 'День кота', text: CAT_DAY.map(([k, r], i) => [k, r, `cat_${i + 1}`]),
      qs: [['Кот проснулся утром', true], ['Потом кот пошёл на море', false], ['Нино была дома', false], ['Вечером кот вернулся домой', true], ['Потом кот заснул', true]] }) },
    { name: 'Смесь', run: kit.mix([P.sort(() => [CARDS_L1()[0]], ME_HE), P.nino(NINO.whoCameCat, ninoChat()), P.bubble({ pool: DOOR_CARDS, n: 3, listen: true }), recall.random(), P.sort(() => [CARDS_L3()[0]], ME_HE)]) },
  ], end: end('Часть пройдена', 'В квартире Нино стало уютнее: на окне цветы.', ['tsavida', 'movida', 'iqo', 'gaighvidza']) }),

  /* ─── Часть II. Кто съел? ─── */
  () => ({ act: 1, title: 'Кот съел', sub: 'значок მა', levels: [
    { review: true, name: 'Из «Кафе и рынка»: стойка', run: recall.cityFood.counter() },
    { name: 'Мультик: значок', run: S.episode(EP_MA) },
    { name: 'Кто съел', run: S.of('caseLevel', caseLevel, { cases: [C('cat', 'shechama', 'khach', undefined, ''), C('boy', 'shechama', 'khach', undefined, ''), C('cat', 'shechama', 'cheese', undefined, '')], suspects: 2, pool: ['cat', 'boy'], guide: true }) },
    { name: 'Со значком или без', run: S.sortRounds({ cards: CARDS_MARK(), zones: PLAIN_MARK }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['c_cat_shechama', 'c_boy_shechama', 'c_cat_tsavida', 'c_nino_movida'], n: 3, rounds: 4, listen: true }) },
  ], end: end(ka('c_cat_shechama'), 'Тот, кто сделал, получает значок.', ['shechama', 'catM', 'boyM', 'c_cat_shechama']) }),

  () => ({ act: 1, title: 'Мама купила', sub: 'მ и მა', levels: [
    { review: true, name: 'Из «Кафе и рынка»: цены', run: recall.cityFood.price() },
    { name: 'Мультик: короткий значок', run: S.episode(EP_M) },
    { name: 'Какой значок', run: S.sortRounds({ cards: CARDS_MA(), zones: MA_M }) },
    { name: 'Нино спрашивает', run: S.ninoStep(NINO.whoBought, ninoChat()) },
    { name: 'Кто и что', run: S.of('caseLevel', caseLevel, { cases: [C('mom', 'iqida', 'bread', ['cheese']), C('nino', 'iqida', 'cheese', ['bread']), C('cat', 'shechama', 'cheese', ['khach'])], suspects: 3 }) },
  ], end: end(ka('c_mom_iqida_bread'), 'Два значка: მა и მ.', ['iqida', 'momM', 'ninoM', 'womanM', 'manM']) }),

  () => ({ act: 1, title: 'Ушла без значка', sub: 'когда значок не нужен', levels: [
    { review: true, name: 'Туда или сюда', run: S.sortRounds({ cards: CARDS_DIR(), zones: THERE_HERE }) },
    { name: 'Мультик: значок не липнет', run: S.episode(EP_NO_MA) },
    { name: 'Собери: ушла', run: S.ninoStep(NINO.ninoLeft, ninoChat()) },
    { name: 'Нужен ли значок', run: S.sortRounds({ cards: CARDS_NEED(), zones: NO_YES }) },
    { name: 'Собери: выпила', run: S.ninoStep(NINO.ninoDrank, ninoChat()) },
    { name: 'Вещь или дверь', run: S.of('caseLevel', caseLevel, { cases: [C('nino', 'tsavida', 'out', ['cup']), C('nino', 'dalia', 'cup', ['khach']), C('mom', 'movida', 'in', ['bread']), C('boy', 'shechama', 'khach', ['cup'])], suspects: 3, ru: false }) },
  ], end: end(`${ka('c_nino_dalia')} · ${ka('c_nino_tsavida')}`, 'Ты знаешь, когда значок не нужен.', ['dalia', 'c_nino_dalia', 'c_nino_tsavida']) }),

  () => ({ act: 1, title: 'Кто кого увидел', sub: ka('dainakha'), levels: [
    { review: true, name: 'Была или не была', run: S.truthRounds({ cards: [...TRUTH_WAS].reverse(), rounds: 3 }) },
    { name: 'Мультик: что съел', run: S.episode(EP_THING) },
    { name: 'Кто кого', run: S.of('arrowLevel', arrowLevel, { pairs: PAIRS.slice(0, 4) }) },
    { name: 'Собери фразу', run: S.ninoStep(NINO.catAte, ninoChat()) },
    { name: 'Кто кого: слова переставлены', run: S.of('arrowLevel', arrowLevel, { pairs: pairsN(4), swap: true }) },
  ], end: end(PH.saw_cat_boy.ka, 'Ты читаешь, кто кого: смотри на значок.', ['dainakha', 'girlM', 'c_cat_shechama']) }),

  (ctx) => { kit.talkGame({
    title: 'Что случилось?', sub: 'Урок 10 · итог части', who: 'только что из Тбилиси', ka: true, again: ctx.again, bank: ctx.bank, rules: TALK_RULES,
    pre: [
      { review: true, name: 'Кто кого — на слух', run: S.of('arrowLevel', arrowLevel, { pairs: pairsN(3), ear: true }) },
      { name: 'Две фразы', run: S.learnRow(['ramokhda', 'arvitsi']) },
      { name: 'Три дела на слух', run: S.of('caseLevel', caseLevel, { cases: [C('cat', 'shechama', 'khach', ['cheese', 'cup']), C('mom', 'iqida', 'bread', ['cheese']), C('nino', 'dalia', 'cup', ['khach'])], suspects: 4, ear: true }) },
      { name: 'Смесь', run: kit.mix([P.sort(() => CARDS_MA(1), MA_M), P.nino(NINO.whoAte, ninoChat()), P.of('arrowLevel', arrowLevel, { pairs: pairsN(1), swap: true }), recall.random()]) },
    ],
    qs: MID_QS,
  }) },

  /* ─── Часть III. Что случилось? ─── */
  () => ({ act: 2, title: 'Взял и положил', sub: `${ka('aigho')} · ${ka('dado')}`, levels: [
    { review: true, name: 'Вещи дома', run: S.labelLevel(['book', 'phone', 'cup', 'bread']) },
    { name: 'Мультик: взял и положил', run: S.episode(EP_O) },
    { name: 'Четыре слова', run: S.learnRow(['aigho', 'dado', 'key', 'bag']) },
    { name: 'Ключ и сумка', run: S.of('caseLevel', caseLevel, { cases: [C('boy', 'aigho', 'key', ['bag']), C('mom', 'dado', 'bag', ['key']), C('nino', 'aigho', 'bag', ['key']), C('mom', 'dado', 'key', ['bag'])], suspects: 3 }) },
    { name: 'Пары', run: S.pairsLevel(['aigho', 'dado', 'key', 'bag']) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['aigho', 'dado', 'key', 'bag', 'shechama'], n: 3, rounds: 4, listen: true }) },
  ], end: end(ka('c_boy_aigho_key'), 'Взял и положил — на конце ო.', ['aigho', 'dado', 'key', 'bag']) }),

  () => ({ act: 2, title: 'Открыл и закрыл', sub: `${ka('gaagho')} · ${ka('dakhura')}`, levels: [
    { review: true, name: 'Из «По городу»: где это', run: recall.city.where() },
    { name: 'Четыре слова', run: S.learnRow(['gaagho', 'dakhura', 'door', 'window']) },
    { name: 'Окно и дверь', run: S.of('caseLevel', caseLevel, { cases: [C('cat', 'gaagho', 'window', ['door']), C('nino', 'dakhura', 'door', ['window']), C('boy', 'gaagho', 'door', ['window']), C('mom', 'dakhura', 'window', ['door'])], suspects: 3, ru: false }) },
    { name: 'Открыл или закрыл', run: S.sortRounds({ cards: CARDS_OPEN(), zones: OPEN_SHUT }) },
    { name: 'Нино спрашивает', run: S.ninoStep(NINO.whoOpened, ninoChat()) },
    { name: 'Кто кого', run: S.of('arrowLevel', arrowLevel, { pairs: pairsN(3), swap: true }) },
  ], end: end(ka('c_cat_gaagho_window'), 'Ты рассказал, кто открыл окно и кто закрыл дверь.', ['gaagho', 'dakhura', 'door', 'window']) }),

  () => ({ act: 2, title: 'Потерял и нашёл', sub: `${ka('dakarga')} · ${ka('ipova')}`, levels: [
    { review: true, name: 'Из «Вчера»: а ты?', run: recall.use('past-yesterday.stampLevel', { rows: ['q_dalie', 'q_shechame', 'q_iqide'], stamps: 4, you: true }, S.sortRounds({ cards: CARDS_YOU(), zones: ME_YOU, hint: false })) },
    { name: 'Три слова', run: S.learnRow(['dakarga', 'ipova', 'phone']) },
    { name: 'Два свидетеля', run: S.of('caseLevel', caseLevel, { cases: [C('nino', 'dakarga', 'phone'), C('boy', 'ipova', 'key'), C('boy', 'dakarga', 'key'), C('mom', 'ipova', 'phone')], suspects: 3, pair: true }) },
    { name: 'Я или он', run: S.sortRounds({ cards: CARDS_L13().slice(0, 6), zones: Z('я', ka('avighe'), 'он', ka('aigho')) }) },
    { name: 'История ключа на слух', run: S.orderLevel({ keys: ['aigho', 'dakarga', 'ipova', 'dado'], listen: true, who: 'Нино', sub: 'история ключа — на слух' }) },
    { name: 'Смесь', run: kit.mix([recall.random(), P.bubble({ pool: ['dakarga', 'ipova', 'aigho', 'dado'], n: 3, listen: true }), recall.random({ n: 1 })]) },
  ], end: end(`${ka('dakarga')} → ${ka('ipova')}`, 'История ключа: взял, потерял, нашёл, положил.', ['dakarga', 'ipova', 'phone', 'avighe']) }),

  () => ({ act: 2, title: 'Записка от мамы', sub: 'чтение', levels: [
    { review: true, name: 'Два дела на слух', run: S.of('caseLevel', caseLevel, { cases: [C('cat', 'shechama', 'cheese', ['bread']), C('boy', 'gaagho', 'door', ['window'])], suspects: 3, ear: true }) },
    { name: 'Записка', run: S.readLevel({ title: 'Записка от мамы', text: MOM_NOTE.map(([k, r], i) => [k, r, `note_${i + 1}`]),
      qs: [['Мама была дома', true], ['Мама купила хлеб и сыр', true], ['Сыр съел мальчик', false], ['Окно открыл кот', false], ['Звонил друг', true], ['Ключ лежит на столе', true]] }) },
    { name: 'Кто кого', run: S.of('arrowLevel', arrowLevel, { pairs: pairsN(4), swap: true }) },
    { name: 'Кто что сделал', run: S.pairsLevel(['pn_cat', 'pn_boy', 'pn_friend', 'md:read', 'md:rest']) },
  ], end: end('Записка прочитана', 'Ты понял, что было дома, пока Нино не было.', ['dareka', 'c_cat_shechama', 'gaagho']) }),

  (ctx) => { kit.talkGame({
    title: 'Кто это сделал?', sub: ctx.sub, who: 'хочет знать всё', ka: true, again: ctx.again, bank: ctx.bank, final: true,
    pre: [
      { review: true, name: 'Четыре дела на слух', run: S.of('caseLevel', caseLevel, { cases: kit.shuffle([C('nino', 'tsavida', 'out', ['cup']), C('cat', 'shechama', 'cheese', ['khach']), C('boy', 'gaagho', 'door', ['window']), C('mom', 'iqida', 'bread', ['cheese'])]), suspects: 4, ear: true }) },
      { name: 'Кто кого — на слух', run: S.of('arrowLevel', arrowLevel, { pairs: pairsN(3), swap: true, ear: true }) },
    ],
    qs: [...kit.shuffle(OWN_QS.slice(0, 5)), ...OWN_QS.slice(5)],
    can: ['скажу про другого: пришёл, ушёл, был', 'скажу, кто что сделал', 'пойму, кто кого', 'расскажу, что случилось'],
    review: (text, qs) => [...kit.review(text, TALK_RULES, qs), feastCard()],
  }) },
]

function pics(...keys: string[]) { return `<span class="pw-qpics">${keys.map(k => kit.IC(k)).join('')}</span>` }

/* ───────── Разбор ответов финала (план, раздел 6.6) ───────── */
const MOVE = ['tsavida', 'movida', 'dabrunda', 'iqo'].map(ka)
const TRANS = ['shechama', 'iqida', 'dalia', 'gaagho', 'dakhura', 'aigho', 'dado', 'dakarga', 'ipova', 'dainakha', 'gaighvidza', 'daidzina', 'dareka'].map(ka)
const PEOPLE = Object.values(WHO)
const RULES = {
  fix: {
    [ka('movedi')]: [ka('movida'), 'Про другого — на конце <b lang="ka">ა</b>', 'he'], [ka('tsavedi')]: [ka('tsavida'), 'Про другого — на конце <b lang="ka">ა</b>', 'he'],
    [ka('viqavi')]: [ka('iqo'), 'Про другого — <b lang="ka">იყო</b>', 'he'], 'შევჭამე': [ka('shechama'), 'Про другого — без <b lang="ka">ვ</b> и на <b lang="ka">ა</b>', 'he'],
    'ვიყიდე': [ka('iqida'), 'Про другого — без <b lang="ka">ვ</b> и на <b lang="ka">ა</b>', 'he'], 'პურს': [ka('bread'), `Сделал — вещь как в словаре: <b lang="ka">${ka('bread')}</b>`, 's'],
  },
  ru: {
    ...Object.fromEntries(PEOPLE.flatMap(p => [[p.ka, p.ru], [p.m, p.ru]])), ...Object.fromEntries(Object.values(DID).map(d => [d[0], d[1]])),
    [ka('iqo')]: 'был', [ka('dabrunda')]: 'вернулся', 'ბაზარში': 'на рынке', [ka('khach')]: 'хачапури', [ka('cheese')]: 'сыр', [ka('bread')]: 'хлеб', [ka('window')]: 'окно', [ka('door')]: 'дверь', 'არ': 'не', 'ვიცი': 'знаю',
    [ka('movedi')]: 'я пришёл', [ka('tsavedi')]: 'я ушёл', [ka('viqavi')]: 'я был', 'შევჭამე': 'я съел', 'ვიყიდე': 'я купил', 'პურს': 'хлеб',
  },
  verbs: [...MOVE, ...TRANS],
  topics: { he: '«Проснулся, заснул»', mark: '«Кот съел»', nomark: '«Ушла без значка»', m: '«Мама купила»', s: '«Вчера»: выпил и съел' },
  praise: 'Ты рассказал, кто что сделал.',
  verbsHint: 'Не хватает слова-действия: что он сделал?',
  checks: [(words: string[], out: string[], fixes: string[], topics: Set<string>) => {
    const verbAt = (i: number) => { for (let j = i + 1; j < words.length; j++) if (MOVE.includes(words[j]) || TRANS.includes(words[j])) return words[j]; for (let j = i - 1; j >= 0; j--) if (MOVE.includes(words[j]) || TRANS.includes(words[j])) return words[j]; return '' }
    const hasMarked = words.some(w => PEOPLE.some(p => p.m === w))
    words.forEach((w, i) => {
      const fixTo = (to: string, why: string, t: string) => { out[i] = `<s>${w}</s> <ins>${to}</ins>`; fixes.push(why); topics.add(t) }
      for (const p of PEOPLE) {
        const full = p.m.endsWith('მა'), stem = full ? p.m.slice(0, -2) : p.ka
        // значок не той длины: короткий после согласной или целый после гласной
        if (w !== p.m && w !== p.ka && (w === stem + (full ? 'მ' : 'მა') || w === p.ka + 'მა' || w === p.ka + 'მ')) return fixTo(p.m, full ? `Слово на <b lang="ka">ი</b>: <b lang="ka">ი</b> уходит, значок целый` : 'Слово на гласную — значок короткий', 'm')
        const v = verbAt(i)
        if (w === p.m && MOVE.includes(v)) return fixTo(p.ka, 'Ушёл, пришёл, вернулся, был — без значка', 'nomark')
        if (w === p.ka && TRANS.includes(v) && !hasMarked && i === words.findIndex(x => PEOPLE.some(q => q.ka === x))) return fixTo(p.m, 'Тому, кто сделал, нужен значок', 'mark')
      }
    })
  }],
}

/* Вопросы разговоров: урок 10 и финал. Картинка у вопроса подсказывает, о ком и о чём речь. */
const PICS: Record<string, string[]> = { q_vin_shechama: ['cat', 'ate'], q_vin_movida: ['mom', 'came'], q_vin_iqida: ['mom', 'bought'], q_nino_sad: ['nino', 'bazaar'] }
const noted = <T extends { audio?: string }>(qs: T[], what: string[]) => qs.map(q => ({ ...q, note: q.audio === 'ramokhda' ? pics(...what) : PICS[q.audio ?? ''] ? pics(...PICS[q.audio ?? '']) : undefined }))
const MID_QS = noted(talkQs([
  { ka: PH.q_vin_movida.ka, ru: 'кто пришёл?', audio: 'q_vin_movida', answer: [WHO.mom.ka, ka('movida')], traps: [WHO.mom.m, ka('movedi'), ka('tsavida')] },
  { ka: PH.q_vin_shechama.ka, ru: 'кто съел?', audio: 'q_vin_shechama', answer: [WHO.cat.m, ka('shechama')], traps: [WHO.cat.ka, 'შევჭამე', ka('dalia')] },
  { ka: ka('ramokhda'), ru: 'что случилось?', audio: 'ramokhda', answer: [WHO.boy.m, ka('shechama'), ka('khach')], traps: [WHO.boy.ka, 'შევჭამე'] },
]), ['boy', 'ate', 'khach'])
const OWN_QS = noted(talkQs(DATA.QUESTIONS), ['boy', 'window_open'])
export const TALK_QS = [...MID_QS, ...OWN_QS]
export const TALK_RULES = talkRules(RULES, TALK_QS)

// Финал модуля: под разбором — квартира, где вся компания собралась за столом
function feastCard() {
  const card = kit.$(`<div class="pw-feast" aria-label="Застолье в квартире Нино"></div>`)
  import('./scene').then(m => {
    // сцену создаём, когда карточка уже стоит в разборе и знает свой размер — иначе холст меряется по пустому месту
    let n = 0
    const go = () => {
      if (card.isConnected && card.clientHeight) {
        const room = m.makeRoom(card, { icon: (k: string) => kit.IC(k), cozy: 3, kit })
        kit.onReset(() => room.destroy()); kit.later(() => room.feast(), 500)
      } else if (n++ < 60) kit.later(go, 400)
    }
    go()
  })
  return card
}

/** Сколько слов и фраз добавляет каждый урок в копилку. В плане — [3,3,3,1,0,4,7,2,3,2,4,4,5,0,0]; уроки 7 и 13
 *  разгружены до четырёх (правило набора: не больше 4 новых единиц на урок), лишнее перешло в уроки 8. */
const ADDS: number[] = [3, 3, 3, 1, 0, 4, 4, 4, 3, 2, 4, 4, 4, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
