// Модуль «Оказывается…» (say-turns-out) — B2.1, план B2.1, раздел 1. Грузится лениво, когда ученик открывает урок.
// Сюжет: ночью в доме Бомборы (он) кто-то хозяйничает. Сыщик с фонариком ведёт дело: часть I — кот и кухня,
// II — кто приходил и что принёс, III — «не ожидал!», «оказывается, это я» и день рождения, про который все знали.
// Грузинский — копией из таблицы 1.11 плана (material.json рядом). Кто сделал — с хвостиком -ს, кто пришёл и ушёл — без.
import { createKit, questionRu, trapCheck } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, NinoStepDef, ReviewRules, SortCard, Step, TalkQ, TrapQuestion, WriteOpts } from '../../lessonkit'
import { DATA as SUDDENLY } from '../../b1/before-suddenly/data'
import { DATA as GIFT } from '../../b1/like-gift/data'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { svgOf } from './sprites'
import { MECHANICS } from './mechanics'
import type { CameraOpts, TorchOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'
import './say-turns-out.css'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: { ...ART, d_gran: svgOf('g_happy'), d_nino: svgOf('n_happy'), d_hush: svgOf('n_hush'), d_granhush: svgOf('g_hush') } })
const { S, P, recall, CAP } = kit
const W = (k: string) => kit.W(k)
const torchLevel = MECHANICS.torchLevel(kit), cameraLevel = MECHANICS.cameraLevel(kit)
const torch = (o: TorchOpts): Step => S.of('torchLevel', torchLevel, o)
const camera = (o: CameraOpts): Step => S.of('cameraLevel', cameraLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
CAP.did = 'оказывается'; CAP.kind = 'какой'; CAP.wow = 'удивись'; CAP.whose = 'кто'

/* ═════════ Мультики-правила (раздел 1.3) ═════════ */
const EP_TRACES: EpisodeDef = {
  title: 'Сыр пропал', cat: { x: 80 },
  props: [{ id: 'cheese', ic: 't_cheese', x: 58, y: 12, w: 74 }, { id: 'gone', ic: 't_cheesegone', x: 58, y: 12, w: 74, off: true }, { id: 'lamp', ic: 'lampon', x: 48, y: 62, w: 44 },
    { id: 'paws', ic: 't_paws', x: 76, y: 8, w: 56, off: true }, { id: 'lens', ic: 't_lens', x: 40, y: 36, w: 54, off: true }],
  async run(a) {
    a.at(12); a.cat('cheer', 'hop'); a.word('კატამ ყველი შეჭამა', 'кот съел сыр — я видел', 'cheese_saw'); await a.wait(700); a.gone('cheese'); a.show('gone'); await a.wait(1200)
    a.note(`Ты видел это сам: ${ka('კატამ')}, ${ka('შეჭამა')}.`); await a.wait(1800)
    a.gone('gone'); a.show('cheese'); a.note('На тарелку положили новый сыр.'); await a.wait(1300); a.unnote()
    await a.tap('lamp', 'А теперь ничего не видно. Погаси свет'); a.night(true); a.gone('cheese'); a.note('Хрум-хрум…'); await a.wait(1300); a.catMove(91); await a.wait(700); a.unnote()
    a.show('gone'); a.show('paws'); a.mood('hungry')
    await a.tap('lamp', 'Кто хрустел? Включи свет'); a.night(false); a.mood('think'); a.show('lens'); await a.wait(500)
    await a.drag('lens', 'paws', 'Кот ни при чём? А следы чьи? Поднеси к ним лупу'); a.gone('lens'); a.pose('jump')
    a.word('კატამ', 'кот — я видел сам'); await a.wait(900)
    await a.swapAt(4, 'ს', { hint: 'Не видел, понял по следам — меняется хвостик', choice: ['ს', 'მ'], why: { 'მ': `${ka('მ')} — когда видел сам. А тут только следы` }, to: 'კატას', toRu: 'кот — понял по следам' })
    a.word('შეჭამა', 'съел — я видел'); await a.wait(900)
    await a.swap({ hint: 'И последнее слово другое. Переверни его', to: 'შეუჭამია', toRu: 'оказывается, съел', toA: 'w_ate' })
    a.mood('cheer'); a.word('თურმე კატას ყველი შეუჭამია', 'оказывается, кот съел сыр', 'cheese_cat_t')
    a.note(`Не видел, понял по следам — «оказывается»: не ${ka('კატამ')}, а ${ka('კატას')}.`); await a.wait(3400)
  },
}
const EP_CAMERA: EpisodeDef = {
  title: 'Лапа на объективе', cat: { x: 82 },
  props: [{ id: 'cup', ic: 't_cup', x: 57, y: 12, w: 62 }, { id: 'broken', ic: 't_shards', x: 57, y: 10, w: 76, off: true }, { id: 'paw', ic: 'bigpaw', x: 57, y: -6, w: 170, off: true },
    { id: 'eye', ic: 't_eye', x: 42, y: 58, w: 52, off: true }, { id: 'trace', ic: 't_paws', x: 60, y: 60, w: 50, off: true }],
  async run(a) {
    a.at(12); a.note('Камера на кухне пишет всё.'); await a.wait(1300); a.unnote()
    await a.tap('cup', 'Кот смотрит на чашку. Подтолкни её'); a.gone('cup'); a.show('broken'); a.cat('cheer', 'hop')
    a.word('კატამ ფინჯანი გატეხა', 'кот разбил чашку — я видел', 'cup_saw'); await a.wait(2200)
    a.gone('broken'); a.show('cup'); a.word('გატეხა', 'разбил — я видел', 'w_broke_saw'); await a.wait(700)
    a.catMove(68); a.gone('cup'); a.show('paw'); a.note('Кот закрыл объектив лапой. Дзынь!'); await a.wait(1700); a.unnote(); a.gone('paw'); a.catMove(91); a.show('broken'); a.show('eye'); a.show('trace'); a.mood('think')
    await a.drag('trace', 'broken', 'Ты это видел — глаз? Или остались следы — лапа? Положи нужное к осколкам')
    a.gone('eye'); a.gone('trace')
    await a.swap({ hint: 'Видел только осколки. Переверни слово', to: 'გაუტეხია', toRu: 'оказывается, разбил', toA: 'w_broke' })
    a.mood('cheer'); a.word('კატას ფინჯანი გაუტეხია', 'кот, оказывается, разбил чашку', 'cup_cat')
    a.note(`Видел — ${ka('გატეხა')}. Нашёл осколки — ${ka('გაუტეხია')}.`); await a.wait(3300)
  },
}
const EP_CAME: EpisodeDef = {
  title: 'Кто-то был', cat: { x: 90 },
  props: [{ id: 'door', ic: 't_dooropen', x: 72, y: 6, w: 84 }, { id: 'gran', ic: 'd_gran', x: 52, y: 3, w: 76, off: true }, { id: 'tail', ic: 'tail', x: 40, y: 70, w: 44, off: true }, { id: 'cake', ic: 't_cakebox', x: 70, y: 10, w: 64, off: true }],
  async run(a) {
    a.at(12); a.mood('think'); a.word('ვიღაც მოსულა!', 'кто-то, оказывается, приходил!', 'someone_came'); await a.wait(1500)
    await a.tap('door', 'Дверь открыта, на полу мокрые следы. Загляни за дверь'); a.show('gran'); a.word('ბებია', 'бабушка'); a.show('tail'); await a.wait(600)
    await a.drag('tail', 'gran', `Попробуй дать бабушке хвостик ${ka('ს')}`)
    a.place('tail', 24, 60); a.fx('gran', 'st-shake'); a.cat('cheer', 'hop'); a.note('Отскочил! Кто пришёл — тому хвостик не нужен.'); await a.wait(2200); a.unnote()
    a.word('თურმე ბებია მოსულა', 'оказывается, бабушка пришла', 'came_gran_t'); await a.wait(1900)
    a.gone('door'); a.show('cake'); a.place('tail', 40, 70); a.word('ბებია', 'бабушка'); a.note('А ещё она принесла торт.'); await a.wait(1200); a.unnote()
    await a.drag('tail', 'gran', 'Принесла! Теперь дай ей хвостик'); a.gone('tail'); a.fx('gran', 'st-wag'); a.mood('cheer')
    a.word('ბებიას ტორტი მოუტანია', 'бабушка, оказывается, принесла торт', 'cake_gran')
    a.note(`Пришёл, ушёл, был — слово не меняем. Принёс, съел, купил — с хвостиком ${ka('ს')}.`); await a.wait(3600)
  },
}
const EP_WOW: EpisodeDef = {
  title: 'Не ожидал', cat: { x: 86 },
  props: [{ id: 'cake', ic: 't_cake', x: 58, y: 12, w: 80 }, { id: 'spoon', ic: 't_spoon', x: 47, y: 62, w: 48 }, { id: 'lan', ic: 't_lantern', x: 58, y: 40, w: 60, off: true }, { id: 'off', ic: 'lampon', x: 46, y: 12, w: 40, off: true }],
  async run(a) {
    a.at(16); a.mood('hungry'); a.note('Незнакомый торт. Бомбора морщится: наверное, невкусный.'); await a.wait(2000); a.unnote()
    await a.drag('spoon', 'cake', 'Дай ему попробовать: ложку к торту'); a.gone('spoon'); a.mood('cheer'); a.pose('jump')
    a.word('რა გემრიელი ყოფილა!', 'как, оказывается, вкусно!', 'whattasty'); await a.wait(2400)
    a.gone('cake'); a.show('lan'); a.show('off'); a.mood('think'); a.note('Бумажный шар. Что в нём такого?'); await a.wait(1500); a.unnote()
    await a.tap('off', 'Погаси свет в комнате'); a.gone('off'); a.night(true); a.fx('lan', 'st-glow'); a.mood('cheer'); a.pose('jump')
    a.word('რა ლამაზი ყოფილა!', 'как, оказывается, красиво!', 'pretty'); await a.wait(2300)
    a.note(`Ждал одного, вышло лучше — ${ka('ყოფილა')}.`); await a.wait(3000)
  },
}
const EP_ME: EpisodeDef = {
  title: 'Вилка', cat: { x: 86 },
  props: [{ id: 'plate', ic: 't_khachgone', x: 60, y: 10, w: 78 }, { id: 'bell', ic: 't_pillow', x: 34, y: 58, w: 54 }, { id: 'fork', ic: 't_fork', x: 41, y: 26, w: 54, off: true }],
  async run(a) {
    a.at(14); a.mood('sleep'); a.word('ბომბორას ჩასძინებია', 'Бомбора, оказывается, уснул', 'slept_bomb'); await a.wait(1700)
    await a.tap('bell', 'Бомбора спит стоя. Забери подушку — проснётся'); a.gone('bell'); a.mood('think'); a.show('fork'); a.word('ჩასძინებია', 'оказывается, он уснул', 'w_slept'); await a.wait(900)
    await a.swapAt(2, 'მ', { hint: `Теперь он говорит о себе. Поменяй ${ka('ს')} в середине`, choice: ['მ', 'გ'], why: { 'გ': `${ka('გ')} — это «ты». О себе — ${ka('მ')}` }, to: 'ჩამძინებია', toRu: 'оказывается, я уснул', toA: 'w_slept_me' })
    a.word('თურმე ჩამძინებია', 'оказывается, я уснул', 'slept_me'); await a.wait(1700)
    await a.tap('fork', 'А что это у него в лапе? Нажми'); a.cat('cheer', 'hop'); a.word('თურმე შენ შეგიჭამია!', 'оказывается, это ты съел!', 'ate_you'); a.mood('hungry'); await a.wait(1900)
    a.word('შეგიჭამია', 'оказывается, ты съел', 'w_ate_you'); await a.wait(700)
    await a.swapAt(2, 'მ', { hint: `Кот сказал «ты» — ${ka('გ')}. Ответь за Бомбору: «я»`, to: 'შემიჭამია', toRu: 'оказывается, я съел', toA: 'w_ate_me' })
    a.mood('cheer'); a.word('თურმე ხაჭაპური მე შემიჭამია!', 'оказывается, хачапури съел я!', 'ate_me')
    a.note(`Сам не заметил — тоже «оказывается»: ${ka('მ')}\u00a0—\u00a0я, ${ka('გ')}\u00a0—\u00a0ты.`); await a.wait(3500)
  },
}
const EP_ALLKNEW: EpisodeDef = {
  title: 'Секрет', cat: { x: 88 },
  props: [{ id: 'nino', ic: 'd_hush', x: 72, y: 3, w: 70 }, { id: 'gran', ic: 'd_granhush', x: 56, y: 3, w: 70 }, { id: 'cur', ic: 'curtain', x: 44, y: 55, w: 66 }, { id: 'lan', ic: 't_lantern', x: 44, y: 58, w: 54, off: true }, { id: 'cal', ic: 't_calendar', x: 40, y: 6, w: 50, off: true }],
  async run(a) {
    a.at(12); a.mood('think'); a.cat('happy'); a.note('Бомбора вошёл — и все смотрят в потолок.'); await a.wait(2100); a.unnote()
    await a.tap('nino', 'Спроси Нино: что происходит?'); a.fx('nino', 'st-wag'); a.word('ნინოს სცოდნია!', 'Нино, оказывается, знала!', 'knew_nino'); await a.wait(1900)
    await a.tap('cur', 'Что-то светится за занавеской. Отдёрни её'); a.gone('cur'); a.show('lan'); a.fx('lan', 'st-glow'); a.cat('cheer', 'hop'); a.mood('cheer')
    a.word('ყველას სცოდნია!', 'все, оказывается, знали!', 'knew_all'); await a.wait(2300)
    a.show('cal'); await a.tap('cal', 'С полки упал календарь. Какой сегодня день?'); a.pose('jump')
    a.word('თურმე დამვიწყებია!', 'оказывается, я забыл!', 'forgot_me')
    a.note('Все знали и молчали, а сам он забыл.'); await a.wait(3300)
  },
}

/* ═════════ Сортировки ═════════ */
// картинка одна и та же в обеих половинах: решает только слово
const card = (k: string, side: 'l' | 'r', ic: string, why: string): SortCard => ({ ic, frame: W(k).ka, ru: '', side, audio: k, why })
const SAW = { l: { cap: 'видел сам', ka: 'შეჭამა' }, r: { cap: 'понял по следам', ka: 'შეუჭამია' } }
const saw = (k: string, ic: string) => card(k, 'l', ic, `${ka(W(k).ka)}: ${ka('მ')} — видел сам`), tr = (k: string, ic: string) => card(k, 'r', ic, `${ka(W(k).ka)}: ${ka('ს')} — понял по следам`)
const sawOne = () => kit.shuffle([saw('cheese_saw', 't_cheese'), tr('cheese_cat', 't_cheese'), tr('cheese_nino', 't_cheese'), saw('milk_saw', 't_milk')])
const sawAll = () => kit.shuffle([saw('milk_saw', 't_milk'), tr('milk_cat', 't_milk'), saw('win_saw', 't_window'), tr('win_cat', 't_window'), saw('fish_saw', 't_fish'), tr('fish_cat', 't_fish')])
const TAIL = { l: { cap: 'с хвостиком', ka: 'ნინოს' }, r: { cap: 'без хвостика', ka: 'ნინო' } }
const tail = (k: string, side: 'l' | 'r', ic: string): SortCard => ({ ic, frame: W(k).ka.replace(/^(თურმე )?\S+/, '$1…'), ru: W(k).ru.replace(/, оказывается,/, '').replace(/^оказывается, /, ''), side, audio: k, why: side === 'l' ? `Что-то сделал — с хвостиком: ${ka(W(k).ka)}` : `Пришёл, ушёл, был — без хвостика: ${ka(W(k).ka)}` })
const tailCards = () => kit.shuffle([tail('milk_cat', 'l', 't_milk'), tail('door_nino', 'l', 't_door'), tail('cake_gran', 'l', 't_cake'), tail('gone_cat', 'r', 't_paws'), tail('came_gran', 'r', 't_shoes'), tail('home_nino', 'r', 't_armchair')])

/* ═════════ Нино спрашивает ═════════ */
const chat = (sub = 'соседка, ведёт дело вместе с тобой') => kit.chatEl('Нино', sub)
const N_GIFT: NinoStepDef = { ask: ['ნინომ რა იყიდა?', 'что купила Нино?', 'q_buy'], pics: ['gift_nino'], slots: ['whose', 'what', 'did'], need: ['ნინოს', 'საჩუქარი', 'უყიდია'],
  tiles: [['ნინოს', 'whose'], ['ნინომ', 'whose'], ['საჩუქარი', 'what'], ['ტორტი', 'what'], ['უყიდია', 'did'], ['იყიდა', 'did']],
  bad: { 'ნინომ': `${ka('ნინომ')} — если ты видел сам. По чеку и ленте: ${ka('ნინოს')}`, 'იყიდა': `${ka('იყიდა')} — если видел сам. По следам: ${ka('უყიდია')}`, 'ტორტი': 'Торт в чеке не пробит. Там подарок' },
  ru: 'Нино, оказывается, купила подарок', audio: 'gift_nino', intro: 'Кто — что — «оказывается, купил»' }
const N_TASTY: NinoStepDef = { ask: ['გემრიელი იყო?', 'вкусно было?', 'q_tasty'], pics: ['whattasty'], slots: ['wow', 'kind', 'did'], need: ['რა', 'გემრიელი', 'ყოფილა'],
  tiles: [['რა', 'wow'], ['გემრიელი', 'kind'], ['ლამაზი', 'kind'], ['ყოფილა', 'did'], ['იყო', 'did']],
  bad: { 'ლამაზი': `${ka('ლამაზი')} — красивый. А хачапури ты уже съел`, 'იყო': `${ka('იყო')} — просто «было». Не ожидал — ${ka('ყოფილა')}` },
  ru: 'Как, оказывается, вкусно!', audio: 'whattasty' }

/* ═════════ «Пишу сам» и разбор (раздел 1.8) ═════════ */
const DEED = ['შეუჭამია', 'დაულევია', 'გაუღია', 'დაუხურავს', 'გაუტეხია', 'დაუმალავს', 'დაუკარგავს', 'უპოვია', 'უყიდია', 'მოუტანია', 'გამოუცხვია', 'დაუტოვებია', 'დაუწერია', 'დარჩენია', 'ჩასძინებია', 'ჰქონია', 'სცოდნია', 'დავიწყებია']
const WALK = ['მოსულა', 'წასულა', 'ყოფილა'], ME = ['ჩამძინებია', 'შემიჭამია', 'დამვიწყებია']
/** «Видел сам» → «понял по следам». */
const LATE: Record<string, string> = { 'შეჭამა': 'შეუჭამია', 'დალია': 'დაულევია', 'გააღო': 'გაუღია', 'გატეხა': 'გაუტეხია', 'დამალა': 'დაუმალავს', 'იყიდა': 'უყიდია' }
const NAMES: Record<string, string> = { 'კატა': 'კატას', 'ნინო': 'ნინოს', 'ბებია': 'ბებიას', 'ბომბორა': 'ბომბორას', 'კატამ': 'კატას', 'ნინომ': 'ნინოს' }
const BARE: Record<string, string> = { 'კატას': 'კატა', 'ნინოს': 'ნინო', 'ბებიას': 'ბებია', 'ბომბორას': 'ბომბორა' }
// вопросы финалов B1, которые Нино вспоминает в конце («что случилось?» — свой, второй такой же не нужен), и слова их ответов
const OLD_QS = [SUDDENLY, GIFT].map((d) => ({ id: d.id, qs: d.QUESTIONS.filter((q) => q.ka !== DATA.PHRASES.q_what.ka) }))
const OLD_ALL = OLD_QS.flatMap((d) => d.qs)
/** Перевод их слов по порядку: ответ, потом ловушки. */
const OLD_RU: Record<string, string[]> = {
  ras_aketebdi: ['книгу', 'я читал', 'я прочитал', 'я читаю'],
  q_when_rang: ['ужин', 'я готовил', 'ужин', 'я позвонил'],
  q_vis_gaugzavne: ['маме', 'я отправил ей', 'для мамы', 'я прислал тебе'],
  q_es_vistvis: ['это', 'для Нино', 'Нино', 'для меня'],
  q_vis: ['маме', 'цветы', 'я купил ей', 'я купил', 'для мамы'],
}
const RULES: ReviewRules = {
  verbs: [...DEED, ...WALK, ...ME, ...Object.keys(LATE), 'წავიდა', 'მოვიდა', 'მოხდა', 'იყო', 'ვიცი', 'ვიყავი', 'მოვედი', 'ღიაა', 'გავიღვიძე', 'მეძინა', 'არის', 'შენია', 'დღეა', ...OLD_ALL.flatMap((q) => q.answer)],
  verbsHint: 'Не хватает слова-действия: съел, принёс, ушёл…',
  ru: { ...questionRu(OLD_ALL, OLD_RU), 'თურმე': 'оказывается', 'კატას': 'кот', 'კატა': 'кот', 'კატამ': 'кот (видел сам)', 'კატაც': 'и кот', 'ნინოს': 'Нино', 'ნინო': 'Нино', 'ნინომ': 'Нино (видел сам)', 'ბებიას': 'бабушка', 'ბებია': 'бабушка', 'ბომბორას': 'Бомбора', 'ბომბორა': 'Бомбора', 'ყველას': 'все', 'ყველა': 'все', 'ვიღაც': 'кто-то',
    'ყველი': 'сыр', 'რძე': 'молоко', 'ფანჯარა': 'окно', 'კარი': 'дверь', 'ხაჭაპური': 'хачапури', 'ფინჯანი': 'чашка', 'თევზი': 'рыба', 'გასაღები': 'ключ', 'საჩუქარი': 'подарок', 'ტორტი': 'торт', 'წერილი': 'письмо', 'ქოლგა': 'зонт', 'ჩანგალი': 'вилка', 'დაბადების': 'рождения', 'დღე': 'день', 'დღეა': 'день', 'დღეს': 'сегодня', 'ჩემი': 'мой', 'შენი': 'твой', 'მე': 'я', 'აქ': 'здесь', 'სახლში': 'дома', 'გემრიელი': 'вкусный', 'ლამაზი': 'красивый', 'რა': 'как, что', 'გუშინ': 'вчера', 'დილით': 'утром',
    'შეუჭამია': 'оказывается, съел', 'დაულევია': 'оказывается, выпил', 'გაუღია': 'оказывается, открыл', 'დაუხურავს': 'оказывается, закрыл', 'გაუტეხია': 'оказывается, разбил', 'დაუმალავს': 'оказывается, спрятал', 'დაუკარგავს': 'оказывается, потерял', 'უპოვია': 'оказывается, нашёл', 'უყიდია': 'оказывается, купил', 'მოუტანია': 'оказывается, принёс', 'გამოუცხვია': 'оказывается, испёк', 'დაუტოვებია': 'оказывается, оставил', 'დაუწერია': 'оказывается, написал', 'დარჩენია': 'оказывается, забыл у нас', 'ჩასძინებია': 'оказывается, уснул', 'ჰქონია': 'оказывается, у него было', 'სცოდნია': 'оказывается, знал', 'დავიწყებია': 'оказывается, забыл',
    'მოსულა': 'оказывается, пришёл', 'წასულა': 'оказывается, ушёл', 'ყოფილა': 'оказывается, был', 'ჩამძინებია': 'оказывается, я уснул', 'ჩაგძინებია': 'оказывается, ты уснул', 'მეძინა': 'я спал', 'შემიჭამია': 'оказывается, я съел', 'დამვიწყებია': 'оказывается, я забыл', 'შეჭამა': 'съел (видел сам)', 'დალია': 'выпил (видел сам)', 'გააღო': 'открыл (видел сам)', 'გატეხა': 'разбил (видел сам)', 'დამალა': 'спрятал (видел сам)', 'იყიდა': 'купил (видел сам)', 'წავიდა': 'ушёл (видел сам)', 'მოვიდა': 'пришёл (видел сам)' },
  topics: { tail: '«Следы на кухне»', walk: '«Оказывается, ушла»', saw: '«Камера»' },
  praise: 'Следы ты читаешь, как настоящий сыщик.',
  soft: true,
  checks: [
    // съел, принёс, купил — кто сделал с хвостиком ს; пришёл, ушёл, был — без
    (words, out, fixes, topics) => {
      const deed = words.some((w) => DEED.includes(w)), walk = words.some((w) => WALK.includes(w))
      words.forEach((w, i) => {
        if (deed && !walk && NAMES[w]) { out[i] = `<s>${w}</s> <ins>${NAMES[w]}</ins>`; fixes.push(`Кто сделал — с хвостиком: ${ka(NAMES[w])}`); topics.add('tail') }
        if (walk && !deed && BARE[w]) { out[i] = `<s>${w}</s> <ins>${BARE[w]}</ins>`; fixes.push(`Кто пришёл, ушёл или был — без хвостика: ${ka(BARE[w])}`); topics.add('walk') }
      })
    },
    // კატას … შეჭამა → შეუჭამია
    (words, out, fixes, topics) => {
      if (!words.some((w) => BARE[w])) return
      words.forEach((w, i) => { const f = LATE[w]; if (!f) return; out[i] = `<s>${w}</s> <ins>${f}</ins>`; fixes.push(`Ты этого не видел: ${ka(f)}`); topics.add('saw') })
    },
  ],
}
/* Разговоры (10, 15). Что ответить, видно по уликам в вопросе: зонт — бабушка пришла, коробка с бантом — подарок, мяч — Бомбора.
   Не поправляем то, что тоже верно: «оказывается, я спал» (на щеке след от подушки) и «это для меня» (для кого — не сказано). */
export const FINE = ['მეძინა', GIFT.QUESTIONS.find((q) => q.audio === 'q_es_vistvis')!.traps![1]!]
const MY_DAY: TrapQuestion = { answer: ['თურმე', 'დღეს', 'ჩემი', 'დაბადების', 'დღეა'], traps: ['შენი', 'გუშინ', 'დღე'] }
export const TALK_QS: TrapQuestion[] = [...DATA.QUESTIONS, MY_DAY, ...OLD_ALL]
export const TALK_RULES: ReviewRules = { ...RULES, checks: [...RULES.checks!, trapCheck(TALK_QS, { fine: FINE })] }
// образцы — без запятых и точек: на грузинской клавиатуре набора их нет, разбор их не требует
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
const ask = (k: string) => ({ ka: DATA.PHRASES[k].ka, ru: DATA.PHRASES[k].ru, a: k })
export const WRITES: Record<string, WriteOpts> = {
  cat: {
    topic: 'Что натворил кот? Расскажи по следам', ask: ask('q_what'), pics: ['t_cheesegone', 't_milkgone', 't_winopen'], min: 2,
    need: [{ label: 'оказывается: თურმე', hasAny: ['თურმე'] }, { label: 'съел, выпил, открыл', hasAny: ['შეუჭამია', 'დაულევია', 'გაუღია'] }, { label: 'кот: კატას', hasAny: ['კატას'] }],
    rules: rules(['თურმე კატას ყველი შეუჭამია', 'კატას რძე დაულევია']),
    bank: ['თურმე', 'კატას', 'ყველი', 'რძე', 'ფანჯარა', 'შეუჭამია', 'დაულევია', 'გაუღია'], fold: true,
  },
  guest: {
    topic: 'Кто приходил, пока нас не было?', ask: ask('q_who'), pics: ['t_umbrella', 't_cakebox'], min: 3,
    need: [{ label: 'пришла или была: მოსულა, ყოფილა', hasAny: ['მოსულა', 'ყოფილა'] }, { label: 'что сделала: მოუტანია, დარჩენია…', hasAny: ['მოუტანია', 'დარჩენია', 'უყიდია'] }],
    rules: rules(['თურმე ბებია მოსულა', 'ბებიას ტორტი მოუტანია', 'ბებიას ქოლგა დარჩენია']),
    bank: ['ბებია', 'ბებიას', 'მოსულა', 'აქ', 'ყოფილა', 'ტორტი', 'მოუტანია', 'ქოლგა', 'დარჩენია'], fold: true,
  },
  night: {
    topic: 'Ночное происшествие: расскажи Нино по следам', ask: ask('q_what'), pics: ['t_pillow', 't_cakebox', 't_milkgone'], min: 4,
    need: [{ label: 'оказывается: თურმე', hasAny: ['თურმე'] }, { label: 'пришёл, ушёл, был', hasAny: WALK }, { label: 'съел, выпил, разбил', hasAny: ['შეუჭამია', 'დაულევია', 'გაუტეხია'] }, { label: 'о себе: ჩამძინებია…', hasAny: ['ჩამძინებია', 'შემიჭამია'] }],
    rules: rules(['თურმე ჩამძინებია', 'ბებია მოსულა', 'ბებიას ტორტი მოუტანია', 'კატას რძე დაულევია']),
  },
  feast: {
    topic: 'Почему у Бомборы сегодня праздник?', ask: ask('q_what'), pics: ['t_calendar', 't_gift', 't_cake'], min: 4,
    need: [{ label: 'был праздник или знали: ჰქონია, სცოდნია', hasAny: ['ჰქონია', 'სცოდნია'] }, { label: 'купил, принёс, испёк', hasAny: ['უყიდია', 'მოუტანია', 'გამოუცხვია'] }],
    rules: rules(['ბომბორას დაბადების დღე ჰქონია', 'ნინოს საჩუქარი უყიდია', 'ბებიას ტორტი გამოუცხვია', 'ყველას სცოდნია']),
  },
}

/* ═════════ Записка Нино (урок 14) ═════════ */
const NOTE = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, k] as [string, string, string])
const NOTE_QS: [string, boolean][] = [['Нино видела бабушку своими глазами', false], ['Бабушка принесла хачапури', true], ['Нино пишет, что кот разбил чашку', false], ['Бомбора не спал всю ночь', false], ['Бабушка забыла зонт', true]]

/* ═════════ Уроки (раздел 1.4): три части по пять ═════════ */
const talk = (keys: string[]): TalkQ[] => DATA.QUESTIONS.filter((q) => keys.includes(q.audio!)).map((q) => ({ ka: q.ka, q: q.ru, audio: q.audio, words: [...q.answer, ...(q.traps ?? [])] }))
/** Два вопроса из финалов B1: по одному из «И тут вдруг» и «Подарков». */
const past = (): TalkQ[] => OLD_QS.map((d) => { const q = kit.shuffle([...d.qs])[0]; return { ka: q.ka, q: q.ru, audio: q.audio ? `${d.id}:${q.audio}` : undefined, words: [...q.answer, ...(q.traps ?? [])] } })
const PLAN: LessonFactory[] = [
  // ── Часть I. Следы на кухне ──
  () => ({ act: 0, title: 'Следы на кухне', sub: 'თურმე', levels: [
    { review: true, name: 'Из «Кто это сделал»: сыщик', run: recall.use('past-who.caseLevel', { cases: [{ who: 'cat', verb: 'shechama', thing: 'khach', line: 'c_cat_shechama_khach' }, { who: 'cat', verb: 'shechama', thing: 'cheese', line: 'c_cat_shechama_cheese' }], suspects: 2 }) },
    { name: 'Мультик: сыр пропал', run: S.episode(EP_TRACES) },
    { name: 'Оказывается, съел', run: S.learnRow(['turme', 'w_ate']) },
    { name: 'Фонарик: кто это съел?', run: torch({ rounds: 3, mode: 'find', traps: 1, ru: true, cases: ['cheese_cat_t', 'cheese_nino', 'khach_bomb'], hint: true }) },
    { name: 'Видел или понял по следам', run: S.sortRounds({ cards: sawOne(), zones: SAW, intro: 'მ — видел сам, ს — понял по следам' }) },
  ], end: { big: 'თურმე კატას ყველი შეუჭამია', text: 'Первое дело закрыто. Кот обещал больше не хрустеть.', items: kit.items(['turme', 'w_ate']) } }),

  () => ({ act: 0, title: 'Выпил молоко', sub: 'დაულევია', levels: [
    { review: true, name: 'Из «Вчера»: по следам дня', run: recall.pastYesterday.trail() },
    { name: 'Выпил, открыл', run: S.learnRow(['w_drank', 'w_opened']) },
    { name: 'История «Кто съел сыр?»', run: S.storyListen(STORY.cheese, 1, STORY_QS.cheese[1]!) },
    { name: 'Пары: глаз — видел, лапа — по следам', run: S.pairsLevel(['milk_saw', 'milk_cat', 'win_saw', 'win_cat', 'cheese_saw', 'cheese_cat']) },
    { name: 'Фонарик: три ночи подряд', run: torch({ rounds: 3, mode: 'find', traps: 2, cases: ['milk_cat', 'win_nino', 'khach_gran'], hint: false }) },
  ], end: { big: 'კატას რძე დაულევია', text: 'Молочные усы выдали кота с головой.', items: kit.items(['w_drank', 'w_opened']) } }),

  () => ({ act: 0, title: 'Камера', sub: 'გაუტეხია', levels: [
    { review: true, name: 'Из «И тут вдруг»: комикс', run: recall.beforeSuddenly.comic() },
    { name: 'Мультик: лапа на объективе', run: S.episode(EP_CAMERA) },
    { name: 'Разбил, закрыл, чашка', run: S.learnRow(['w_broke', 'w_closed', 'cup']) },
    { name: 'Камера: видел или догадался', run: camera({ rounds: 3, mode: 'stick', ru: true, films: [['cheese!', 'milk'], ['cup', 'win!'], ['cheese', 'cup!']], hint: true }) },
    { name: 'На слух: что случилось', run: S.bubbleRounds({ pool: ['w_broke_saw', 'w_broke', 'w_opened', 'w_drank'], n: 3, rounds: 3, listen: true, hint: true, intro: 'Слушай и лови нужную картинку' }) },
  ], end: { big: 'კატას ფინჯანი გაუტეხია', text: 'Кот раскланялся на обе камеры.', items: kit.items(['w_broke', 'w_closed', 'cup']) } }),

  () => ({ act: 0, title: 'Спрятал и нашёл', sub: 'დაუმალავს', levels: [
    { review: true, name: 'Из «Дома»: где что стоит', run: recall.use('city-home.furnishLevel', { asks: [{ thing: 'magida', big: true, room: 'kitchen' }] }) },
    { name: 'Спрятал, потерял, нашёл', run: S.learnRow(['w_hid', 'w_lost', 'w_found']) },
    { name: 'Фонарик на слух', run: torch({ rounds: 3, mode: 'hear', cases: ['fish_cat', 'key_bomb', 'milk_cat'], hint: true }) },
    { name: 'Собери подпись к записи', run: camera({ rounds: 2, mode: 'build', films: [['lose', 'find'], ['fish', 'milk']], hint: true }) },
    { name: 'Пишу сам: что натворил кот', run: S.writeLevel(WRITES.cat) },
  ], end: { big: 'ნინოს გასაღები უპოვია', text: 'Ключ снова на крючке, рыба — под ковриком.', items: kit.items(['w_hid', 'w_lost', 'w_found']) } }),

  () => ({ act: 0, title: 'Кто разбил чашку?', sub: 'ვინ გატეხა?', levels: [
    { review: true, name: 'Из «Дороги»: маршрут', run: recall.beforeRoad.route() },
    { name: 'Камера: три отрезка', run: camera({ rounds: 3, mode: 'stick', films: [['win', 'cup!', 'fish'], ['milk!', 'door'], ['cheese', 'win!', 'cup']], hint: false }) },
    { name: 'История «Чашка»', run: S.storyListen(STORY.cup, 2, STORY_QS.cup[2]!) },
    { name: 'Смесь', run: S.mix([P.of('torchLevel', torchLevel, { rounds: 1, mode: 'find', traps: 3, cases: ['cup_bomb'], hint: false }), P.sort(sawAll, SAW), P.bubble({ pool: ['w_hid', 'w_lost', 'w_found', 'w_broke', 'w_closed'], listen: true }), recall.random()]) },
  ], end: { big: 'თურმე ბომბორას ფინჯანი გაუტეხია', text: 'Дело № 1 раскрыто. Виноват сам сыщик!', items: kit.items(['cup_bomb', 'cup_cat', 'key_nino']) } }),

  // ── Часть II. Кто приходил? ──
  () => ({ act: 1, title: 'Оказывается, ушла', sub: 'წასულა', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.pastYesterday.stamp() },
    { name: 'Мультик: кто-то был', run: S.episode(EP_CAME) },
    { name: 'Ушёл, пришёл, кто-то', run: S.learnRow(['w_gone', 'w_came', 'someone']) },
    { name: 'Камера в коридоре', run: camera({ rounds: 2, mode: 'stick', films: [['gone!', 'came'], ['came!', 'gone']], hint: false }) },
    { name: 'С хвостиком или без', run: S.sortRounds({ cards: tailCards(), zones: TAIL, intro: 'Пришёл, ушёл, был — без хвостика' }) },
  ], end: { big: 'თურმე ნინო წასულა', text: 'Дверь скрипнула, в темноту ушли чьи-то следы.', items: kit.items(['w_gone', 'w_came', 'someone']) } }),

  () => ({ act: 1, title: 'Ночной гость', sub: 'ყოფილა', levels: [
    { review: true, name: 'Из «Подарков»: кому что', run: recall.likeGift.wrap() },
    { name: 'Был, принёс, забыл', run: S.learnRow(['w_was', 'w_brought', 'w_forgotten', 'umbrella']) },
    { name: 'История «Ночной гость»', run: S.storyListen(STORY.guest, 3, STORY_QS.guest[3]!) },
    { name: 'Фонарик: улики гостя', run: torch({ rounds: 3, mode: 'find', traps: 2, cases: ['here_gran', 'umb_gran', 'cake_gran'], hint: false }) },
    { name: 'На слух: пришёл, ушёл, был', run: S.bubbleRounds({ pool: ['w_came', 'w_gone', 'w_was', 'w_forgotten'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], end: { big: 'ბებია აქ ყოფილა!', text: 'Гость разгадан: зонт в углу бабушкин.', items: kit.items(['w_was', 'w_brought', 'w_forgotten', 'umbrella']) } }),

  () => ({ act: 1, title: 'Купила и испекла', sub: 'უყიდია', levels: [
    { review: true, name: 'Из «Кафе и рынка»: что купить', run: recall.cityFood.wantBuy() },
    { name: 'Купил, испёк', run: S.learnRow(['w_bought', 'w_baked']) },
    { name: 'Камера: подпиши сам', run: camera({ rounds: 3, mode: 'build', films: [['gift', 'bake'], ['cheese!', 'cake'], ['winnino', 'milk!']], hint: false }) },
    { name: 'Нино спрашивает', run: S.ninoStep(N_GIFT, chat('что-то прячет за спиной')) },
  ], end: { big: 'ნინოს საჩუქარი უყიდია', text: 'Коробка с бантом шевелится. Внутри кот.', items: kit.items(['w_bought', 'w_baked']) } }),

  () => ({ act: 1, title: 'Письмо на столе', sub: 'დაუტოვებია', levels: [
    { review: true, name: 'Из «Потому что»: цепочка', run: recall.ifWhy.chain() },
    { name: 'Оставил, написал', run: S.learnRow(['w_left', 'w_wrote']) },
    { name: 'История «Ночной гость» по кадрам', run: S.storyListen(STORY.guest, 4, STORY_QS.guest[4]!) },
    { name: 'Фонарик на слух', run: torch({ rounds: 2, mode: 'hear', cases: ['letter_nino', 'wrote_nino'], hint: false }) },
    { name: 'Пишу сам: кто приходил', run: S.writeLevel(WRITES.guest) },
  ], end: { big: 'ნინოს წერილი დაუტოვებია', text: 'Вместо печати на письме — кошачья лапа.', items: kit.items(['w_left', 'w_wrote']) } }),

  // урок 10 — финал части II: лента не ждёт, потом три вопроса
  (ctx) => {
    kit.talkGame({
      title: 'Уснул на посту', sub: ctx.sub, who: 'хочет знать, кто хозяйничал ночью', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Камера: разминка', run: camera({ rounds: 1, mode: 'stick', films: [['came', 'cheese!']], hint: false }) },
        { name: 'Оказывается, уснул', run: S.learnRow(['w_slept']) },
        { name: 'Лента не ждёт', run: camera({ rounds: 1, mode: 'live', films: [['sleepcat', 'win!', 'gift', 'gone', 'fish!']], hint: false }) },
        { name: 'Смесь', run: S.mix([P.of('torchLevel', torchLevel, { rounds: 1, mode: 'find', traps: 3, cases: ['slept_bomb'], hint: false }), P.sort(tailCards, TAIL), recall.random()]) },
      ],
      qs: kit.shuffle(talk(['q_who', 'q_buy', 'q_cheese'])),
    })
  },

  // ── Часть III. Вот это да! ──
  () => ({ act: 2, title: 'Ух ты, оказывается!', sub: 'გემრიელი ყოფილა!', levels: [
    { review: true, name: 'Из «Нравится»: на вкус', run: recall.likeTaste.taste() },
    { name: 'Мультик: не ожидал', run: S.episode(EP_WOW) },
    { name: 'На слух: чему удивились', run: S.bubbleRounds({ pool: ['tasty', 'good', 'pretty'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Фонарик: вот это находки!', run: torch({ rounds: 4, mode: 'wow', cases: ['cake', 'lantern', 'gent', 'khach'], hint: false }) },
    { name: 'Нино угощает', run: S.ninoStep(N_TASTY, chat('угощает: ты не ожидал, что так вкусно')) },
  ], end: { big: 'რა გემრიელი ყოფილა!', text: 'Торт спрятали под скатерть, но крошки остались.', items: kit.items(['tasty', 'good', 'pretty', 'whattasty']) } }),

  () => ({ act: 2, title: 'Оказывается, это я!', sub: 'ჩამძინებია', levels: [
    { review: true, name: 'Из «Самочувствия»: уют', run: recall.likeFeel.cozy() },
    { name: 'Мультик: вилка', run: S.episode(EP_ME) },
    { name: 'Я и ты', run: S.learnRow(['w_slept_me', 'w_slept_you', 'w_ate_me', 'w_ate_you', 'fork']) },
    { name: 'История «Пропавший хачапури»', run: S.storyListen(STORY.khach, 5, STORY_QS.khach[5]!) },
    { name: 'Камера: я, ты или кот', run: camera({ rounds: 3, mode: 'stick', who: 'mix', films: [['me_ate', 'you_slept'], ['he_ate', 'me_slept'], ['you_ate', 'he_slept']], hint: false }) },
  ], end: { big: 'თურმე ხაჭაპური მე შემიჭამია!', text: 'Сыщик нашёл преступника. В зеркале.', items: kit.items(['slept_me', 'slept_you', 'ate_me', 'ate_you', 'fork']) } }),

  () => ({ act: 2, title: 'Все знали', sub: 'სცოდნია', levels: [
    { review: true, name: 'Из «Мечтаю»: я бы…', run: recall.ifDream.would() },
    { name: 'Мультик: секрет', run: S.episode(EP_ALLKNEW) },
    { name: 'Было, знал, забыл', run: S.learnRow(['w_had', 'w_knew', 'w_forgot', 'w_forgot_me']) },
    { name: 'Фонарик: похоже на двоих', run: torch({ rounds: 3, mode: 'mix', traps: 3, cases: ['forgot_bomb', 'knew_nino', 'bday_bomb'], hint: false }) },
    { name: 'Подпиши улики', run: S.labelLevel(['knew_all', 'forgot_me', 'knew_nino']) },
    { name: 'Из прошлых тем', run: recall.random() },
  ], end: { big: 'ყველას სცოდნია!', text: 'Во дворе на миг вспыхнули фонарики. Показалось?', items: kit.items(['w_had', 'w_knew', 'w_forgot', 'w_forgot_me']) } }),

  () => ({ act: 2, title: 'Записка Нино', sub: 'ყველაფერი ვიცი!', levels: [
    { review: true, name: 'Фонарик на слух', run: torch({ rounds: 2, mode: 'hear', cases: ['cake_gran', 'cup_cat'], hint: false }) },
    { name: 'Что было ночью', run: S.readLevel({ title: 'Записка Нино', text: NOTE, qs: NOTE_QS }) },
    { name: 'След и вывод', run: S.pairsLevel(['umb_gran', 'slept_bomb', 'khach_cat', 'khachb_gran']) },
    { name: 'Пишу сам: рапорт сыщика', run: S.writeLevel(WRITES.night) },
  ], end: { big: 'ყველაფერი ვიცი!', text: 'Записка и твой рапорт висят рядом. Кот их прочитал.', items: kit.items(['came_gran_t', 'slept_bomb', 'umb_gran']) } }),

  // ── Урок 15. Финал: игры, история, «Пишу сам», потом Нино спрашивает вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Чей сегодня праздник?', sub: ctx.sub, who: 'спрашивает, что ты понял по следам', ka: true, kbd: 'ka', again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE(), can: CAN, rules: TALK_RULES,
      qs: kit.shuffle([...talk(['q_cheese', 'q_who', 'q_buy', 'q_cup', 'q_what']), { ru: 'Скажи: «оказывается, сегодня мой день рождения!»', q: 'оказывается, сегодня мой день рождения!', words: [...MY_DAY.answer, ...MY_DAY.traps!] }, ...past()] as TalkQ[]),
    })
  },
]
const FINAL_PRE = (): Level[] => [
  { review: true, name: 'Фонарик: последняя ночь', run: torch({ rounds: 3, mode: 'mix', traps: 3, battery: 14, cases: ['bake_gran', 'gift_nino', 'cheese_cat'], hint: false }) },
  { name: 'Лента не ждёт: я, ты и кот', run: camera({ rounds: 1, mode: 'live', who: 'mix', films: [['me_slept', 'he_ate', 'you_ate', 'he_slept', 'me_ate']], hint: false }) },
  { name: 'История «Сюрприз»', run: S.storyListen(STORY.party, 5, STORY_QS.party[5]!) },
  { name: 'Пишу сам: почему праздник', run: S.writeLevel(WRITES.feast) },
]
const CAN = ['скажу, что случилось без меня', 'пойму, видел человек сам или догадался', 'удивлюсь: «как, оказывается, вкусно!»', 'признаюсь, что уснул или забыл']

/** Сколько слов и фраз добавляет каждый урок в копилку. */
export const ADDS: number[] = [2, 2, 3, 3, 0, 3, 4, 2, 2, 1, 0, 5, 4, 0, 0]
export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
