// Модуль «Что лучше?» (city-compare) — четвёртый модуль ступени A2.1 «Город». Грузится лениво.
// План: ~/repos/tralebot-wt/_plans/city-compare-plan.md. Сюжет: Бомбора торгует на рынке у моря вместе с Нино.
// Часть I — весы и ценники: что дороже, что больше. Часть II — «чем?»: города, чашки в кафе, Бомбора и кот меряются
// ростом. Часть III — «самый-самый»: самый высокий дом, самая дорогая гостиница, лучший хачапури, погода.
// Грузинский — только копией из таблицы раздела 8 плана (снимок material.json). Склеенное по образцу помечено ⚑п.
import { createKit, talkQs, talkRules, wholePhrase } from '../../lessonkit'
import type { EpisodeDef, LessonFactory, NinoStepDef, Step, TruthCard, ReviewRules } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS, mountMarket } from './mechanics'
import type { ScaleOpts, TowerOpts, TowerRound } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const scaleLevel = MECHANICS.scaleLevel(kit) as (stage: HTMLElement, o: ScaleOpts, done: () => void) => void
const towerLevel = MECHANICS.towerLevel(kit) as (stage: HTMLElement, o: TowerOpts, done: () => void) => void
const scale = (o: ScaleOpts): Step => S.of('scaleLevel', scaleLevel, o)
const tower = (o: TowerOpts): Step => S.of('towerLevel', towerLevel, o)
const ka = (k: string) => DATA.WORDS[k]?.ka ?? DATA.PHRASES[k].ka
const b = (k: string) => `<b lang="ka">${ka(k)}</b>`
kit.CAP.more = 'более'; kit.CAP.than = 'чем'; kit.CAP.kind = 'какой'; kit.CAP.am = 'есть'; kit.CAP.like = 'нравится'; kit.CAP.be = 'я'

/* ───────── Раунды башни «Выше всех» ───────── */
const T = (ask: string, cands: string[], right: string, o: Partial<TowerRound> = {}): TowerRound => {
  if (!cands.includes(right)) throw new Error(`city-compare: ${right} нет среди кандидатов`)
  return { ask, cands, right, ...o }
}
const PR: Record<string, string> = { coffee: '5 ₾', tea: '3 ₾', water: '2 ₾', wine: '8 ₾', khach: '9 ₾', khinkali: '1 ₾', beer: '4 ₾', bread: '2 ₾', cheese: '7 ₾', fruit: '4 ₾', milk: '3 ₾' }
const tags = (ks: string[]) => Object.fromEntries(ks.map(k => [k, PR[k]]))
const CITY_SIZE = { 'city:tbilisi': 1, 'city:batumi': 0.78, 'city:kutaisi': 0.64 }
const TW = {
  taller: [T('uproMaghali', ['tw_2', 'tw_5'], 'tw_5'), T('uproMaghali', ['tw_6', 'tw_3'], 'tw_6'), T('uproMaghali', ['tw_4', 'tw_2'], 'tw_4')],
  bigger: [T('uproDidi', ['melon_s', 'melon_l'], 'melon_l'), T('uproPatara', ['melon_l', 'melon_m'], 'melon_m'), T('uproDidi', ['melon_m', 'melon_s'], 'melon_m'), T('uproPatara', ['melon_m', 'melon_s'], 'melon_s')],
  pricier: [T('uproDzviri', ['coffee', 'wine'], 'wine', { tags: tags(['coffee', 'wine']) }), T('uproIapi', ['khach', 'bread'], 'bread', { tags: tags(['khach', 'bread']) })],
  faster: [T('uproSwrapi', ['bus', 'train'], 'train'), T('uproSwrapi', ['feet', 'bus'], 'bus')],
  most: [T('yvMaghali', ['tw_2', 'tw_6', 'tw_4'], 'tw_6'), T('yvDidi', ['melon_m', 'melon_s', 'melon_l'], 'melon_l'), T('yvPatara', ['melon_l', 'melon_s', 'melon_m'], 'melon_s'),
    T('yvMaghali', ['tw_5', 'tw_3', 'tw_2', 'tw_4'], 'tw_5')],
  mostPrice: [T('yvDzviri', ['tea', 'khach', 'coffee'], 'khach', { tags: tags(['tea', 'khach', 'coffee']) }), T('yvIapi', ['beer', 'cheese', 'khinkali'], 'khinkali', { tags: tags(['beer', 'cheese', 'khinkali']) }),
    T('yvDzviri', ['milk', 'bread', 'wine', 'fruit'], 'wine', { tags: tags(['milk', 'bread', 'wine', 'fruit']) }), T('yvIapi', ['water', 'cheese', 'coffee'], 'water', { tags: tags(['water', 'cheese', 'coffee']) })],
  cities: [T('yvDidi', ['city:batumi', 'city:tbilisi', 'city:kutaisi'], 'city:tbilisi', { size: CITY_SIZE })],
  best: [T('sauketeso', ['kh1', 'kh3', 'kh2'], 'kh3'), T('uketesi', ['kh2', 'kh1'], 'kh2'), T('sauketeso', ['kh2', 'kh1', 'kh3'], 'kh3'), T('uketesi', ['kh1', 'kh3'], 'kh3')],
  worse: [T('uaresi', ['cloud_worse', 'cloud_bad'], 'cloud_worse'), T('uaresi', ['kh3', 'kh1'], 'kh1')],
}

/* ───────── Мультики-правила (план, раздел 3) ───────── */
// Урок 1: უფრო перед описанием — «более». Само описание не меняется.
const EP_MORE: EpisodeDef = {
  title: 'Ценники',
  props: [{ id: 'hi', ic: 'tag_more', x: 66, y: 6, w: 62 }, { id: 'lo', ic: 'tag_less', x: 66, y: 6, w: 62, off: true }],
  async run(a) {
    a.at(18); a.word(ka('dzviria'), 'дорого', 'city:f_pricey'); await a.wait(1400)
    a.note('Знакомое из «Кафе и рынка»: «дорого».'); await a.wait(2000); a.unnote()
    a.word(ka('dzviri'), 'дорогой', 'dzviri'); await a.wait(1200)
    a.pose('point')
    await a.prefix({ add: 'უფრო', to: 'უფრო ძვირი', toRu: 'дороже', toA: 'uproDzviri', space: true, drag: 'Второй ценник выше. Поставь «более» перед словом' })
    a.mood('cheer')
    a.split([{ t: 'უფრო ', kind: 'pre', ru: 'более' }, { t: 'ძვირი', kind: 'dim', ru: 'дорогой' }], 'дороже'); await a.wait(2000)
    a.gone('hi'); a.show('lo')
    a.word(ka('iapi'), 'дешёвый', 'iapi'); await a.wait(1100)
    await a.prefix({ add: 'უფრო', to: 'უფრო იაფი', toRu: 'дешевле', toA: 'uproIapi', space: true, drag: 'А этот ценник ниже. Снова «более» перед словом' })
    a.word(ka('esUproDzviria'), 'это дороже', 'esUproDzviria'); await a.wait(1300)
    a.split([{ t: 'ეს ', kind: 'dim', ru: 'это' }, { t: 'უფრო ', kind: 'pre', ru: 'более' }, { t: 'ძვირია', kind: 'dim', ru: 'дорого' }], 'это дороже')
    a.note('Дороже, дешевле — <b lang="ka">უფრო</b> перед описанием. Само описание не меняется.'); await a.wait(3200)
  },
}
// Урок 6: с чем сравнивают — к тому слову ზე. ბათუმი → ბათუმზე (ი отпадает, как перед ში).
const EP_THAN: EpisodeDef = {
  title: 'Два города на весах',
  props: [{ id: 'c', ic: 'cities_tb', x: 64, y: 6, w: 70 }],
  async run(a) {
    a.at(18); a.word('ბათუმში', 'в Батуми', 'city:batumiL'); await a.wait(1400)
    a.note(`Знакомое из «По городу»: у Батуми отпадает <b lang="ka">ი</b> и прилипает <b lang="ka">ში</b>.`); await a.wait(2400); a.unnote()
    a.word('ბათუმი', 'Батуми', 'city:batumi', true)
    await a.morph({ add: 'ზე', to: 'ბათუმზე', toRu: 'чем Батуми', toA: 'batumze', drag: `Сравниваем с Батуми: прилепи <b lang="ka">ზე</b> — <b lang="ka">ი</b> отвалится, как перед <b lang="ka">ში</b>` })
    a.mood('cheer')
    a.word(ka('tbBt'), 'Тбилиси больше Батуми', 'tbBt'); await a.wait(1500)
    a.split([{ t: 'თბილისი ', kind: 'dim', ru: 'Тбилиси' }, { t: 'უფრო დიდია ', kind: 'pre', ru: 'больше' }, { t: 'ბათუმზე', kind: 'end', ru: 'чем Батуми' }], 'Тбилиси больше Батуми'); await a.wait(2400)
    a.word('თბილისი', 'Тбилиси', 'city:tbilisi', true)
    await a.morph({ add: 'ზე', to: 'თბილისზე', toRu: 'чем Тбилиси', toA: 'tbilisze', drag: 'Теперь сравни с Тбилиси' })
    a.note(`С чем сравниваем — к тому слову <b lang="ka">ზე</b>: ${b('batumze')}, ${b('tbilisze')}.`); await a.wait(3200)
  },
}
// Урок 7: как в «пью кофе» — только ს меняется на ზე: ყავას → ყავაზე, ჩაის → ჩაიზე.
const EP_CUP: EpisodeDef = {
  title: 'Чашки на весах',
  props: [{ id: 's', ic: 'sc_coffee_tea', x: 66, y: 4, w: 66 }],
  async run(a) {
    a.at(18); a.word('ყავას ვსვამ', 'пью кофе'); await a.wait(1400)
    a.note('Знакомое из «Моего дня»: «пью кофе».'); await a.wait(2000); a.unnote()
    a.word('ყავას', 'кофе (как в «пью кофе»)'); await a.wait(900)
    await a.swapAt(4, 'ზე', { choice: ['ზე', 'ში'], why: { 'ში': '<b lang="ka">ში</b> — «в». А нам «чем кофе» — <b lang="ka">ზე</b>' }, to: 'ყავაზე', toRu: 'чем кофе', toA: 'kavaze', hint: `Было <b lang="ka">ს</b> — поменяй на <b lang="ka">ზე</b>` })
    a.mood('cheer')
    a.word('ჩაის', 'чай (как в «пью чай»)'); await a.wait(900)
    await a.swapAt(3, 'ზე', { choice: ['ზე', 'ში'], why: { 'ში': '<b lang="ka">ში</b> — «в». Нам «чем чай» — <b lang="ka">ზე</b>' }, to: 'ჩაიზე', toRu: 'чем чай', toA: 'chaize', hint: `И у чая: <b lang="ka">ს</b> → <b lang="ka">ზე</b>` })
    a.note(`У чая <b lang="ka">ი</b> осталась: меняется только <b lang="ka">ს</b>.`); await a.wait(2400); a.unnote()
    a.word(ka('kavaChaize'), 'кофе дороже чая', 'kavaChaize'); await a.wait(1400)
    a.split([{ t: 'ყავა ', kind: 'dim', ru: 'кофе' }, { t: 'უფრო ძვირია ', kind: 'pre', ru: 'дороже' }, { t: 'ჩაიზე', kind: 'end', ru: 'чем чай' }], 'кофе дороже чая')
    a.note(`Берём слово как в «пью чай» и меняем <b lang="ka">ს</b> на <b lang="ka">ზე</b>: ${b('kavaze')}, ${b('chaize')}.`); await a.wait(3200)
  },
}
// Урок 8: Бомбора и кот меряются ростом. ჩემზე — чем я, შენზე — чем ты.
const EP_ME: EpisodeDef = {
  title: 'Кто выше?', cat: { x: 70 },
  props: [{ id: 'r', ic: 'me_short', x: 88, y: 4, w: 40 }],
  async run(a) {
    a.at(34); a.cat('cheer')
    a.catSay(ka('isDidiaChemze'), 'isDidiaChemze'); a.word(ka('isDidiaChemze'), 'он больше меня'); await a.wait(1800)
    a.split([{ t: 'ის ', kind: 'dim', ru: 'он' }, { t: 'უფრო დიდია ', kind: 'pre', ru: 'больше' }, { t: 'ჩემზე', kind: 'end', ru: 'чем я' }], 'он больше меня'); await a.wait(2400)
    a.catHush(); a.pose('stretch'); a.mood('cheer')
    a.word(ka('chemze'), 'чем я', 'chemze'); await a.wait(900)
    await a.swap({ hint: 'Бомбора отвечает коту. Нажми на слово — будет «чем ты»', to: 'შენზე', toRu: 'чем ты', toA: 'shenze' })
    a.say(ka('meShenze'), 'meShenze'); a.word(ka('meShenze'), 'я выше тебя'); await a.wait(1600)
    a.split([{ t: 'მე ', kind: 'dim', ru: 'я' }, { t: 'შენზე ', kind: 'end', ru: 'чем ты' }, { t: 'მაღალი ვარ', kind: 'pre', ru: 'высокий' }], 'я выше тебя')
    a.note(`Чем я — ${b('chemze')}, чем ты — ${b('shenze')}. Тоже с <b lang="ka">ზე</b>.`); await a.wait(3200)
  },
}
// Урок 11: из двух — უფრო, из всех — ყველაზე.
const EP_MOST: EpisodeDef = {
  title: 'Выше всех',
  props: [{ id: 't', ic: 'tw_top', x: 64, y: 4, w: 70 }, { id: 'm', ic: 'melon_top', x: 64, y: 8, w: 70, off: true }],
  async run(a) {
    a.at(18); a.word(ka('uproMaghali'), 'выше', 'uproMaghali'); await a.wait(1400)
    a.pose('point')
    await a.swap({ hint: 'Этот дом выше всех. Нажми на слово', to: 'ყველაზე მაღალი', toRu: 'самый высокий', toA: 'yvMaghali' })
    a.mood('cheer')
    a.split([{ t: 'ყველაზე ', kind: 'pre', ru: 'самый' }, { t: 'მაღალი', kind: 'dim', ru: 'высокий' }], 'самый высокий'); await a.wait(2000)
    a.gone('t'); a.show('m')
    a.word(ka('uproDidi'), 'больше', 'uproDidi'); await a.wait(1100)
    await a.swap({ hint: 'А этот арбуз больше всех. Нажми на слово', to: 'ყველაზე დიდი', toRu: 'самый большой', toA: 'yvDidi' })
    a.note(`Из двух — <b lang="ka">უფრო</b>. Из всех — ${b('yvelaze')}. Описание не меняется.`); await a.wait(3200)
  },
}
// Урок 13: «хороший» меняется целиком: კარგი → უკეთესი → საუკეთესო.
const EP_BEST: EpisodeDef = {
  title: 'Лучший хачапури',
  props: [{ id: 'k1', ic: 'kh1', x: 66, y: 8, w: 62 }, { id: 'k2', ic: 'kh2', x: 66, y: 8, w: 62, off: true }, { id: 'k3', ic: 'kh3', x: 66, y: 8, w: 62, off: true }],
  async run(a) {
    a.at(18); a.word(ka('kargi'), 'хороший', 'kargi'); await a.wait(1400)
    a.gone('k1'); a.show('k2')
    await a.swap({ hint: 'Этот хачапури ещё лучше. Нажми на слово', to: 'უკეთესი', toRu: 'лучше', toA: 'uketesi' })
    a.gone('k2'); a.show('k3'); a.mood('cheer')
    await a.swap({ hint: 'А этот — лучший. Нажми ещё раз', to: 'საუკეთესო', toRu: 'лучший', toA: 'sauketeso' })
    a.word(ka('saukKhach'), 'это лучший хачапури!', 'saukKhach'); await a.wait(1600)
    a.note(`«Хороший» меняется целиком: ${b('kargi')} → ${b('uketesi')} → ${b('sauketeso')}. Без <b lang="ka">უფრო</b> и <b lang="ka">ყველაზე</b>.`); await a.wait(3400)
  },
}
// Урок 14: ცუდი → უარესი; ხვალ იქნება უკეთესი.
const EP_WORSE: EpisodeDef = {
  title: 'Погода',
  props: [{ id: 'c1', ic: 'cloud_bad', x: 66, y: 6, w: 60 }, { id: 'c2', ic: 'cloud_worse', x: 66, y: 6, w: 60, off: true }, { id: 'sun', ic: 'sun_tomorrow', x: 66, y: 6, w: 60, off: true }],
  async run(a) {
    a.at(18); a.mood('think'); a.word(ka('tsudi'), 'плохой', 'tsudi'); await a.wait(1400)
    a.gone('c1'); a.show('c2')
    await a.swap({ hint: 'Туча стала ещё темнее. Нажми на слово', to: 'უარესი', toRu: 'хуже', toA: 'uaresi' })
    a.note(`Плохой → хуже: ${b('tsudi')} → ${b('uaresi')}. Тоже целиком, как «лучше».`); await a.wait(2800); a.unnote()
    a.gone('c2'); a.show('sun'); a.mood('cheer'); a.pose('wave')
    a.word(ka('khvalUketesi'), 'завтра будет лучше', 'khvalUketesi'); await a.wait(1500)
    a.split([{ t: 'ხვალ ', kind: 'dim', ru: 'завтра' }, { t: 'იქნება ', kind: 'mid', ru: 'будет' }, { t: 'უკეთესი', kind: 'pre', ru: 'лучше' }], 'завтра будет лучше')
    await a.wait(3000)
  },
}

/* ───────── Переписка ───────── */
const chat = () => kit.chatEl('Нино', 'торгует на рынке у моря')
const catChat = () => kit.chatEl('Кот', 'меряется ростом с Бомборой', 'კ')
const N_CITY: NinoStepDef = { cue: 'Нино спрашивает про города. Скажи: Тбилиси больше Батуми', pics: ['cities_tb'], slots: ['what', 'more', 'kind', 'than'], need: ['თბილისი', 'უფრო', 'დიდია', 'ბათუმზე'],
  tiles: [['თბილისი', 'what'], ['უფრო', 'more'], ['ყველაზე', 'more'], ['დიდია', 'kind'], ['ბათუმზე', 'than'], ['ბათუმი', 'than']],
  bad: { 'ბათუმი': `С чем сравниваем — с <b lang="ka">ზე</b>: ${b('batumze')}`, 'ყველაზე': `${b('yvelaze')} — «самый». «Больше» — <b lang="ka">უფრო</b>` },
  ru: 'Тбилиси больше Батуми', audio: 'tbBt', intro: 'Что — более какой — чем что' }
const N_TALL: NinoStepDef = { cue: 'Кот говорит, что он больше. Ответь: «я выше тебя»', pics: ['bomb_cat_tall'], slots: ['be', 'than', 'kind', 'am'], need: ['მე', 'შენზე', 'მაღალი', 'ვარ'],
  tiles: [['მე', 'be'], ['შენზე', 'than'], ['ჩემზე', 'than'], ['მაღალი', 'kind'], ['ვარ', 'am']],
  bad: { 'ჩემზე': `${b('chemze')} — «чем я». Чем ты — ${b('shenze')}` },
  ru: 'Я выше тебя', audio: 'meShenze' } // ⚑п
const N_LIKE: NinoStepDef = { cue: 'Нино предлагает кофе или чай. Скажи: чай мне нравится больше', pics: ['tea_like'], slots: ['what', 'more', 'like'], need: ['ჩაი', 'უფრო', 'მომწონს'],
  tiles: [['ჩაი', 'what'], ['ყავა', 'what'], ['უფრო', 'more'], ['ყველაზე', 'more'], ['მომწონს', 'like']],
  bad: { 'ყავა': 'Это кофе. Тебе больше нравится чай — <b lang="ka">ჩაი</b>', 'ყველაზე': `${b('yvelaze')} — «самый». «Больше» — <b lang="ka">უფრო</b>` },
  ru: 'Чай мне нравится больше', audio: 'chaiMomtsons', intro: 'Фраза целиком, как «зелёный мне больше нравится»' } // ⚑п

/* ───────── «Правда или нет?» ───────── */
const tc = (ic: string, k: string, truth: boolean, why: string): TruthCard => ({ ic, ka: ka(k), truth, ru: truth ? `Да: «${(DATA.WORDS[k] ?? DATA.PHRASES[k]).ru}»` : why, why: truth ? `${b(k)} — ${(DATA.WORDS[k] ?? DATA.PHRASES[k]).ru}. Верно` : why, audio: k })
const THAN_CARDS: TruthCard[] = [
  tc('sc_coffee_tea', 'kavaChaize', true, ''),
  tc('tag_more', 'uproIapi', false, `На картинке ценник выше — это ${b('uproDzviri')}, а не «дешевле»`),
  tc('cities_tb', 'tbBt', true, ''),
  tc('cmp_smaller', 'uproDidi', false, `Второй арбуз меньше — это ${b('uproPatara')}`),
  tc('sc_coffee_tea', 'chaiKavaze', true, ''),
  tc('cmp_taller', 'uproMaghali', true, ''),
]
const MOST_CARDS: TruthCard[] = [
  tc('tw_top', 'yvMaghali', true, ''),
  tc('melon_low', 'yvDidi', false, `Флажок у самого маленького арбуза — это ${b('yvPatara')}`),
  tc('tag_top', 'yvDzviri', true, ''),
  tc('tag_low', 'yvDzviri', false, `Флажок у самого низкого ценника — это ${b('yvIapi')}`),
  tc('hotel_top', 'sastumro', true, ''),
  tc('cities_3', 'tbYvelaze', true, ''),
]

// Праздник на рынке: гирлянды, фонари, салют — награда в конце части I, части II и в финале
const fair = (title: string): Step => Object.assign((stage: HTMLElement, done: () => void) => {
  stage.replaceChildren(); kit.fill(stage)
  const root = kit.$(`<div class="cc-sc"><div class="round">${title}</div><div class="cc-host"></div><p class="cc-congrats"><b lang="ka">${ka('sauketeso')}!</b> <small>${kit.cyr(ka('sauketeso'))} — лучший!</small></p></div>`)
  stage.append(root)
  const MM = mountMarket(kit, root.querySelector('.cc-host') as HTMLElement)
  MM.ready.then(async (M: any) => {
    if (!M) return
    kit.say('sauketeso'); await kit.wait(500)
    M.coins(6); await M.party(); kit.fx.win(); kit.confetti()
    await kit.wait(1800); MM.kill(); kit.unfill(stage); done()
  })
}, { mech: 'party' })

/* ───────── Уроки (план, раздел 4) ───────── */
const PLAN: LessonFactory[] = [
  // ── Часть I. Дороже и больше ──
  () => ({ act: 0, title: 'Дороже', sub: 'უფრო ძვირი', levels: [
    { review: true, name: 'Из «Кафе и рынка»: дёшево или дорого', run: recall.cityFood.cheap() },
    { name: 'Два слова', run: S.learnRow(['dzviri', 'iapi'], 'Цены на рынке. Нажми — услышишь') },
    { name: 'Мультик: ценники', run: S.episode(EP_MORE) },
    { name: 'Весы на рынке', run: scale({ rounds: [{ base: 'tea', ask: 'dz' }, { base: 'wine', ask: 'ia' }, { base: 'beer', ask: 'dz' }] }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['dzviri', 'iapi', 'uproDzviri', 'uproIapi'], n: 3, rounds: 4, listen: true }) },
  ], end: { big: 'უფრო ძვირი', text: '«Более» — უფრო перед описанием: дороже, дешевле.', items: kit.items(['dzviri', 'iapi', 'uproDzviri', 'uproIapi']) } }),

  () => ({ act: 0, title: 'На рынке', sub: 'ეს უფრო ძვირია', levels: [
    { review: true, name: 'Из «Кафе и рынка»: цены на слух', run: recall.cityFood.price() },
    { name: 'Две фразы', run: S.learnRow(['esUproDzviria', 'esUproIapia'], 'Так говорят у прилавка. Нажми — услышишь') },
    { name: 'Весы на рынке', run: scale({ rounds: [{ base: 'coffee', ask: 'ia' }, { base: 'milk', ask: 'dz' }, { base: 'cheese', ask: 'ia' }, { base: 'water', ask: 'dz' }] }) },
    { name: 'История «На рынке»', run: S.storyListen(STORY.market, 1, STORY_QS.market[1]!) },
    { name: 'Пары', run: S.pairsLevel(['esUproDzviria', 'esUproIapia', 'uproDzviri', 'iapi']) },
  ], end: { big: 'ეს უფრო ძვირია', text: 'Ты говоришь у прилавка: это дороже, это дешевле.', items: kit.items(['esUproDzviria', 'esUproIapia']) } }),

  () => ({ act: 0, title: 'Больше и меньше', sub: 'უფრო დიდი', levels: [
    { review: true, name: 'Из «Дома и адреса»: большой или маленький', run: recall.use('city-home.furnishLevel', { asks: [{ thing: 'magida', big: true, room: 'kitchen' }, { thing: 'skami', big: false, room: 'room' }] }, recall.cityFood.cheap()) },
    { name: 'Два слова', run: S.learnRow(['uproDidi', 'uproPatara'], 'Арбузы на прилавке. Нажми — услышишь') },
    { name: 'Выше всех: арбузы', run: tower({ rounds: TW.bigger }) },
    { name: 'Поймай слово', run: S.catchLevel({ pool: ['uproDidi', 'uproPatara', 'uproDzviri', 'uproIapi', 'dzviri'], rounds: 4 }) },
    { name: 'Весы на слух', run: scale({ rounds: [{ base: 'melon_m', ask: 'big' }, { base: 'melon_m', ask: 'small' }], ear: true }) },
  ], end: { big: 'უფრო დიდი', text: 'Больше — უფრო დიდი, меньше — უფრო პატარა.', items: kit.items(['uproDidi', 'uproPatara']) } }),

  () => ({ act: 0, title: 'Выше', sub: 'უფრო მაღალი', levels: [
    { review: true, name: 'Весы на слух', run: scale({ rounds: [{ base: 'tea', ask: 'dz' }, { base: 'khach', ask: 'ia' }], ear: true }) },
    { name: 'Три слова', run: S.learnRow(['maghali', 'uproMaghali', 'uproLamazi'], 'Дома у моря. Нажми — услышишь') },
    { name: 'История «Какой дом?»', run: S.storyListen(STORY.house, 2, STORY_QS.house[2]!) },
    { name: 'Выше всех: дома', run: tower({ rounds: TW.taller }) },
    { name: 'Пары', run: S.pairsLevel(['maghali', 'uproMaghali', 'uproLamazi', 'uproDidi']) },
  ], end: { big: 'უფრო მაღალი', text: 'Выше, красивее — тоже с უფრო.', items: kit.items(['maghali', 'uproMaghali', 'uproLamazi']) } }),

  () => ({ act: 0, title: 'Рынок открыт', sub: 'финал части', levels: [
    { review: true, name: 'Из «По городу»: на чём ехать', run: recall.city.howWhere() },
    { name: 'Ещё две', run: S.learnRow(['uproSwrapi', 'esSakhli'], 'Нажми — услышишь') },
    { name: 'Смесь', run: kit.mix([P.of('towerLevel', towerLevel, { rounds: [TW.faster[0]] }), P.of('scaleLevel', scaleLevel, { rounds: [{ base: 'bread', ask: 'dz' }] }),
      P.bubble({ pool: ['uproSwrapi', 'esSakhli', 'uproMaghali', 'uproDidi'], listen: true }), P.of('towerLevel', towerLevel, { rounds: [TW.pricier[0]] }), recall.random()]) },
    { name: 'Весы на слух: покупатели ждут', run: scale({ rounds: [{ base: 'coffee', ask: 'dz' }, { base: 'cheese', ask: 'ia' }, { base: 'melon_m', ask: 'big' }], ear: true, fuse: true }) },
    { name: 'Праздник на рынке', run: fair('Рынок открыт!') },
  ], end: { big: 'ეს სახლი უფრო ძვირია', text: 'Дороже, дешевле, больше, выше, быстрее — всё с უფრო.', items: kit.items(['uproSwrapi', 'esSakhli', 'uproDzviri', 'uproDidi']) } }),

  // ── Часть II. Чем? ──
  () => ({ act: 1, title: 'Чем Батуми', sub: 'ბათუმზე', levels: [
    { review: true, name: 'Из «По городу»: в или на', run: recall.city.shiZe() },
    { name: 'Мультик: два города', run: S.episode(EP_THAN) },
    { name: 'Три слова', run: S.learnRow(['batumze', 'tbilisze', 'tbBt']) },
    { name: 'Нино спрашивает', run: S.ninoStep(N_CITY, chat()) },
    { name: 'Выше всех: города', run: tower({ rounds: [...TW.cities, TW.taller[1]] }) },
  ], end: { big: 'თბილისი უფრო დიდია ბათუმზე', text: 'С чем сравниваем — к тому слову ზე.', items: kit.items(['batumze', 'tbilisze', 'tbBt']) } }),

  () => ({ act: 1, title: 'Чем чай', sub: 'ჩაიზე', levels: [
    { review: true, name: 'Выше всех на слух', run: tower({ rounds: [TW.bigger[1], TW.taller[2]], ear: true }) },
    { name: 'Мультик: чашки на весах', run: S.episode(EP_CUP) },
    { name: 'Весы: что с чем', run: scale({ rounds: [{ than: 'kavaChaize' }, { than: 'chaiKavaze' }, { than: 'ghvinoLudze' }] }) },
    { name: 'История «Тбилиси и Батуми»', run: S.storyListen(STORY.cities, 3, STORY_QS.cities[3]!) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['kavaze', 'chaize', 'kavaChaize', 'batumze', 'tbBt'], n: 3, rounds: 4, listen: true, hint: false }) },
  ], end: { big: 'ყავა უფრო ძვირია ჩაიზე', text: 'Как в «пью чай», только ს → ზე: ყავაზე, ჩაიზე.', items: kit.items(['kavaze', 'chaize', 'kavaChaize']) } }),

  () => ({ act: 1, title: 'Кто выше', sub: 'ჩემზე, შენზე', levels: [
    { review: true, name: 'Из «По городу»: близко или далеко', run: recall.city.where() },
    { name: 'Мультик: кто выше?', run: S.episode(EP_ME) },
    { name: 'Четыре слова', run: S.learnRow(['chemze', 'shenze', 'isDidiaChemze', 'meShenze']) },
    { name: 'Кот спорит', run: S.ninoStep(N_TALL, catChat()) },
    { name: 'Выше всех: быстрее и выше', run: tower({ rounds: [TW.faster[1], TW.taller[0], TW.pricier[1]] }) },
  ], end: { big: 'მე შენზე მაღალი ვარ', text: 'Чем я — ჩემზე, чем ты — შენზე.', items: kit.items(['chemze', 'shenze', 'isDidiaChemze', 'meShenze']) } }),

  () => ({ act: 1, title: 'Или ვიდრე', sub: 'ვიდრე', levels: [
    { review: true, name: 'Весы на слух: что с чем', run: scale({ rounds: [{ than: 'tskaliGhvinoze' }, { than: 'kavaChaize' }], ear: true }) },
    { name: 'Ещё одно «чем»', run: S.learnRow(['vidre', 'tsveni'], `После ${b('vidre')} слово не меняется. Нажми — услышишь`) },
    { name: 'Правда или нет?', run: S.truthRounds({ cards: THAN_CARDS, rounds: 4, intro: 'Подпись подходит к картинке?' }) },
    { name: 'История «В кафе»', run: S.storyListen(STORY.cafe, 4, STORY_QS.cafe[4]!) },
    { name: 'Поймай слово', run: S.catchLevel({ pool: ['vidre', 'kavaze', 'chaize', 'chemze', 'shenze', 'batumze'], rounds: 4 }) },
  ], end: { big: 'ვიდრე', text: 'Ещё одно «чем» — ვიდრე. После него слово остаётся как есть.', items: kit.items(['vidre', 'tsveni']) } }),

  () => ({ act: 1, title: 'Торг', sub: 'финал части', levels: [
    { review: true, name: 'Из «Кафе и рынка»: прилавок', run: recall.cityFood.counter() },
    { name: 'Две фразы', run: S.learnRow(['esImaze', 'matarebeli'], 'Нажми — услышишь') },
    { name: 'Смесь', run: kit.mix([P.of('scaleLevel', scaleLevel, { rounds: [{ than: 'ghvinoLudze' }] }), P.nino(N_CITY, chat()), P.of('towerLevel', towerLevel, { rounds: [TW.faster[0]] }),
      P.bubble({ pool: ['esImaze', 'matarebeli', 'kavaChaize', 'meShenze'], listen: true }), recall.random()]) },
    { name: 'Весы на слух: покупатели ждут', run: scale({ rounds: [{ than: 'chaiKavaze' }, { than: 'tskaliGhvinoze' }, { than: 'ghvinoLudze' }], ear: true, fuse: true }) },
    { name: 'Вечерний рынок', run: fair('Вечерний рынок') },
  ], end: { big: 'მატარებელი უფრო სწრაფია ავტობუსზე', text: 'Ты сравниваешь цены, города и людей: «больше, чем…».', items: kit.items(['esImaze', 'matarebeli', 'tbBt', 'kavaChaize']) } }),

  // ── Часть III. Самый-самый ──
  () => ({ act: 2, title: 'Самый высокий', sub: 'ყველაზე', levels: [
    { review: true, name: 'Весы на слух: что с чем', run: scale({ rounds: [{ than: 'ghvinoLudze' }, { than: 'chaiKavaze' }], ear: true }) },
    { name: 'Мультик: выше всех', run: S.episode(EP_MOST) },
    { name: 'Четыре слова', run: S.learnRow(['yvelaze', 'yvMaghali', 'yvDidi', 'yvPatara']) },
    { name: 'Выше всех', run: tower({ rounds: TW.most }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['yvMaghali', 'yvDidi', 'yvPatara', 'uproDidi', 'uproMaghali'], n: 3, rounds: 4, listen: true, hint: false }) },
  ], end: { big: 'ყველაზე მაღალი', text: 'Из двух — უფრო, из всех — ყველაზე.', items: kit.items(['yvelaze', 'yvMaghali', 'yvDidi', 'yvPatara']) } }),

  () => ({ act: 2, title: 'Самый дешёвый', sub: 'ყველაზე იაფი', levels: [
    { review: true, name: 'Из «Кафе и рынка»: цены на слух', run: recall.cityFood.price() },
    { name: 'Три фразы', run: S.learnRow(['yvDzviri', 'yvIapi', 'sastumro']) },
    { name: 'Выше всех: цены', run: tower({ rounds: [...TW.mostPrice, ...TW.cities] }) },
    { name: 'Правда или нет?', run: S.truthRounds({ cards: MOST_CARDS, rounds: 4, intro: 'Флажок — у самого-самого. Подпись верная?' }) },
    { name: 'Весы на слух', run: scale({ rounds: [{ base: 'khinkali', ask: 'dz' }, { base: 'khach', ask: 'ia' }, { base: 'fruit', ask: 'dz' }], ear: true }) },
  ], end: { big: 'ეს ყველაზე ძვირი სასტუმროა', text: 'Самый дорогой, самый дешёвый, самый большой — ყველაზე.', items: kit.items(['yvDzviri', 'yvIapi', 'sastumro', 'tbYvelaze']) } }),

  () => ({ act: 2, title: 'Лучший', sub: 'საუკეთესო', levels: [
    { review: true, name: 'Выше всех на слух', run: tower({ rounds: [TW.most[0], TW.mostPrice[1]], ear: true }) },
    { name: 'Мультик: лучший хачапури', run: S.episode(EP_BEST) },
    { name: 'Четыре слова', run: S.learnRow(['kargi', 'uketesi', 'sauketeso', 'saukKhach']) },
    { name: 'Выше всех: кафе', run: tower({ rounds: TW.best }) },
    { name: 'История «Лучший день»', run: S.storyListen(STORY.best, 5, STORY_QS.best[5]!) },
  ], end: { big: 'ეს საუკეთესო ხაჭაპურია!', text: 'Хороший → лучше → лучший: კარგი, უკეთესი, საუკეთესო.', items: kit.items(['kargi', 'uketesi', 'sauketeso', 'saukKhach']) } }),

  () => ({ act: 2, title: 'Хуже и больше нравится', sub: 'უარესი', levels: [
    { review: true, name: 'Повторение', run: recall.random() },
    { name: 'Мультик: погода', run: S.episode(EP_WORSE) },
    { name: 'Четыре слова', run: S.learnRow(['tsudi', 'uaresi', 'khvalUketesi', 'chaiMomtsons']) },
    { name: 'Прогноз погоды', run: S.readLevel({ title: 'Бомбора смотрит в окно', text: [[ka('tsudiAmindi'), 'Сегодня плохая погода.', 'tsudiAmindi'], [ka('tsiva'), 'Холодно.', 'tsiva'], [ka('khvalUketesi') + '.', 'Завтра будет лучше.', 'khvalUketesi']],
      qs: [['Сегодня хорошая погода', false], ['Сегодня холодно', true], ['Завтра будет лучше', true], ['Завтра будет хуже', false]] }) },
    { name: 'Нино спрашивает', run: S.ninoStep(N_LIKE, chat()) },
    { name: 'Смесь', run: kit.mix([P.of('towerLevel', towerLevel, { rounds: [TW.worse[0]] }), P.of('towerLevel', towerLevel, { rounds: [TW.worse[1]] }),
      P.of('scaleLevel', scaleLevel, { rounds: [{ than: 'kavaChaize' }] }), recall.random()]) },
  ], end: { big: 'ხვალ იქნება უკეთესი', text: 'Хуже — უარესი. «Мне больше нравится» — უფრო მომწონს.', items: kit.items(['tsudi', 'uaresi', 'khvalUketesi', 'chaiMomtsons']) } }),

  // ── Финал модуля ──
  ctx => {
    kit.talkGame({
      title: 'Что лучше?', sub: ctx.sub, who: 'торгует на рынке и спрашивает твоё мнение',
      pre: [
        { review: true, name: 'Весы на слух', run: scale({ rounds: [{ than: 'ghvinoLudze' }, { base: 'tea', ask: 'dz' }, { than: 'chaiKavaze' }], ear: true, fuse: true }) },
        { name: 'Выше всех на слух', run: tower({ rounds: [TW.best[0], TW.mostPrice[2], TW.worse[0], TW.most[2]], ear: true }) },
        { name: 'Праздник на рынке', run: fair('Праздник на рынке') },
      ],
      qs: TALK_QS.map(q => ({ ...q, q: q.ru!, words: kit.shuffle([...q.words]) })),
      rules: TALK_RULES,
      can: ['скажу, что дороже и что дешевле', 'сравню города, кафе и людей: «больше, чем…»', 'назову самое дорогое и самое большое', 'скажу «лучше», «лучший» и «хуже»'],
      again: ctx.again, bank: ctx.bank, final: true,
    })
  },
]
/* ───────── вопросы и разбор финала ───────── */
// ALSO: верный ответ → как ещё это говорят этими же плитками (порядок слов свободный): за это не поправляем
const ALSO: Record<string, string[]> = {
  'თბილისი უფრო დიდია ბათუმზე': ['თბილისი ბათუმზე უფრო დიდია', 'თბილისი ბათუმზე დიდია', 'ბათუმზე უფრო დიდია თბილისი'],
  'მატარებელი უფრო სწრაფია ავტობუსზე': ['მატარებელი ავტობუსზე უფრო სწრაფია', 'მატარებელი ავტობუსზე სწრაფია'],
  'ხვალ იქნება უკეთესი': ['ხვალ უკეთესი იქნება', 'უკეთესი იქნება ხვალ'],
  'ჩაი უფრო მომწონს': ['უფრო მომწონს ჩაი', 'ჩაი მომწონს უფრო'],
}
export const TALK_QS = talkQs([
  ...DATA.QUESTIONS,
  // вопрос из финала «Дома и адреса»: слова — из city-home/data.ts
  { ka: '', ru: 'Из «Дома и адреса»: Нино спрашивает, твой ли это дом. Ответь: «это мой дом»', answer: ['ეს', 'ჩემი', 'სახლია'], traps: ['შენი'] },
], ALSO).map((q, i) => ({ ...q, ru: DATA.QUESTIONS[i]?.ru ?? q.ru }))
const RULES: ReviewRules = {
  // ყველაზე, უფრო, უკეთესი, საუკეთესო где-то верны — их разбирает проверка целой фразы ниже
  fix: {
    'ბათუმი': ['ბათუმზე', `С чем сравниваем — с <b lang="ka">ზე</b>: ${b('batumze')}`, 'than'],
    'ავტობუსი': ['ავტობუსზე', 'С чем сравниваем — с <b lang="ka">ზე</b>: <b lang="ka">ავტობუსზე</b>', 'than'],
    'იაფია': ['ძვირია', `${b('iapia')} — «дёшево». Дороже — <b lang="ka">უფრო ძვირია</b>`, 'more'],
    'იაფი': ['ძვირი', `${b('iapi')} — «дешёвый». Самая дорогая — ${b('yvDzviri')}`, 'most'],
    'უარესი': ['საუკეთესო', `${b('uaresi')} — «хуже». Лучший — ${b('sauketeso')}`, 'best'],
    'დღეს': ['ხვალ', '<b lang="ka">დღეს</b> — «сегодня». Завтра — <b lang="ka">ხვალ</b>', 'worse'],
    'ყავა': ['ჩაი', '<b lang="ka">ყავა</b> — кофе. Тебе больше нравится чай — <b lang="ka">ჩაი</b>', 'like'],
    'შენი': ['ჩემი', '<b lang="ka">შენი</b> — «твой». Про своё — <b lang="ka">ჩემი</b>', 'home'],
  },
  ru: { 'იაფია': 'дёшево', 'ბათუმი': 'Батуми', 'ავტობუსი': 'автобус', 'იაფი': 'дешёвый', 'უარესი': 'хуже', 'დღეს': 'сегодня', 'ყავა': 'кофе', 'შენი': 'твой',
    'ეს': 'это', 'უფრო': 'более', 'ძვირია': 'дорого', 'თბილისი': 'Тбилиси', 'დიდია': 'большой', 'ბათუმზე': 'чем Батуми', 'მატარებელი': 'поезд', 'სწრაფია': 'быстрый',
    'ავტობუსზე': 'чем автобус', 'ყველაზე': 'самый', 'ძვირი': 'дорогой', 'სასტუმროა': 'гостиница', 'საუკეთესო': 'лучший', 'ხაჭაპურია': 'хачапури', 'ხვალ': 'завтра', 'იქნება': 'будет',
    'უკეთესი': 'лучше', 'ჩაი': 'чай', 'მომწონს': 'мне нравится', 'ჩემი': 'мой', 'სახლია': 'дом (есть)' },
  topics: { more: '«Дороже»', than: '«Чем Батуми»', most: '«Самый дешёвый»', best: '«Лучший»', worse: '«Хуже»', like: '«Хуже и больше нравится»', home: '«Дом и адрес»' },
  praise: 'Лучше не бывает.',
}
// фраза без исправлений должна совпасть с верным ответом — иначе показываем полную
const TRAPS = talkRules(RULES, TALK_QS)
export const TALK_RULES: ReviewRules = { ...TRAPS, checks: [...TRAPS.checks!, wholePhrase(TALK_QS, (words, best) =>
  words.includes('ყველაზე') && best.includes('უფრო') ? ` (из двух — <b lang="ka">უფრო</b>, самый — <b lang="ka">ყველაზე</b>)`
    : words.includes('უფრო') && best.includes('ყველაზე') ? ` (самый — <b lang="ka">ყველაზე</b>)`
      : words.includes('უკეთესი') && best.includes('საუკეთესო') ? ` (<b lang="ka">უკეთესი</b> — «лучше», лучший — <b lang="ka">საუკეთესო</b>)` : '')] }

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 4). */
export const ADDS: number[] = [4, 2, 2, 3, 2, 3, 3, 4, 2, 2, 4, 4, 4, 4, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
