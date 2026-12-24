// @ts-nocheck — кадры историй модуля «Который». Поле 320×220; Бомбора — живая кукла (pup), остальное рисует этот файл
// из тех же людей и вещей, что в окнах дома (art.ts). Движение — классы rs-*, работают только в текущем кадре (.ss.on).
import type { StoryFrame } from '../../lessonkit/data'
import { fig, catG, dog, hat, chair, easel, gift, vase, key, umbrella, umbShut, house, bus, spark, notes, INK } from './art'

const s = (w = 2.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const S = (g) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${g}</svg>`
const at = (x, y, k, g, cls = '') => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${k})">${g}</g></g>`
/** Нино: голубое платье и жёлтый шарф — чтобы не путать с соседками. */
const nino = (x, y, k = 1, o = {}, cls = '') => at(x, y, k, `${fig('w', { c: 3, ...o })}<path d="M-13 -63 Q0 -55 13 -63 l1 6 Q0 -48 -14 -57z" fill="#FFD23F" ${s(2)}/>`, cls)
const evening = `<rect width="320" height="220" fill="#3B4478"/><path d="M0 60 h320 v120 h-320z" fill="#E89A82" opacity=".55"/><circle cx="286" cy="30" r="12" fill="#FFF3B0"/>`
const day = `<rect width="320" height="220" fill="#CFE9FB"/><circle cx="288" cy="30" r="15" fill="#FFD23F" ${s(2)}/>`
const ground = (c = '#D9BE94') => `<rect y="172" width="320" height="48" fill="${c}"/><path d="M0 172 H320" ${s(2.4)}/>`
const bulbs = `<path d="M0 14 Q80 34 160 14 Q240 -4 320 16" fill="none" stroke="#1F2A44" stroke-width="2"/>${[20, 62, 104, 146, 188, 230, 272, 308].map((x, i) => `<circle class="rs-tw" cx="${x}" cy="${[20, 25, 25, 19, 11, 8, 9, 15][i]}" r="5" fill="${['#FFD23F', '#FF7A8F', '#8FE0FF', '#B8F28A'][i % 4]}" ${s(1.4)}/>`).join('')}`
const wall = (c = '#F1C98F') => `<rect x="0" y="34" width="320" height="140" fill="${c}" ${s(2.4)}/><path d="M20 60 h14 M60 150 h14 M300 100 h12 M150 52 h14 M210 158 h14" stroke="#C99A5E" stroke-width="5"/>`
const win = (x, y, w, h, inside, c = '#FFE7A8') => `<g><rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="4" fill="#FFFDF6" ${s()}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg><path d="M${x - 5} ${y - 1} h-16 v${h + 2} h16z M${x + w + 5} ${y - 1} h16 v${h + 2} h-16z" fill="#3F8F7A" ${s(2.2)}/><path d="M${x - 8} ${y + h + 4} h${w + 16} v7 h-${w + 16}z" fill="#B9773A" ${s(2)}/></g>`
const rail = (x, y, w) => `<g fill="none" ${s(3)}><path d="M${x} ${y} h${w} M${x} ${y + 34} h${w}"/><path d="${Array.from({ length: Math.floor(w / 13) + 1 }, (_, i) => `M${x + i * 13} ${y} v34`).join(' ')}"/></g>`
const table = (x, y, w = 110) => `<g fill="#C98B4A" ${s()}><path d="M${x - w / 2} ${y} h${w} v9 h-${w}z M${x - w / 2 + 10} ${y + 9} v30 h7 v-30z M${x + w / 2 - 17} ${y + 9} v30 h7 v-30z"/></g>`
const tree = (x, y = 174) => `<path d="M${x} ${y} v-76" ${s(16)}/><path d="M${x} ${y} v-76" stroke="#9A6434" stroke-width="11"/><g fill="#7CC36A" ${s()}><circle cx="${x - 20}" cy="${y - 98}" r="28"/><circle cx="${x + 18}" cy="${y - 104}" r="30"/></g>`
const roof = (x, y) => `<path d="M${x - 90} ${y + 46} L${x} ${y} L${x + 90} ${y + 46}z" fill="#E0573A" ${s()}/><path d="M${x - 44} ${y + 34} h20 M${x} ${y + 20} h18 M${x + 22} ${y + 36} h20" ${s(2)}/>`
const rain = (n = 26) => `<g class="rs-rain" stroke="#7FB2E6" stroke-width="2.6" stroke-linecap="round">${Array.from({ length: n }, (_, i) => `<path d="M${(i * 47) % 320} ${(i * 71) % 170} l-5 14"/>`).join('')}</g>`
const street = `${day}${at(48, 172, 1.35, house(0, 0))}${at(252, 172, 1.15, house(0, 0, 1, { c: '#CFE8FF' }))}${ground('#C9C3B4')}`

/* ═════ А «Чей подарок?» (урок 2) ═════ */
const GIFT: StoryFrame[] = [
  { scene: 'Вечерний двор с гирляндой: на столе большой подарок с бантом, Нино разводит руками', pup: { mood: 'think', pose: 'point', left: 10, bottom: 8, h: 66 },
    art: S(`${evening}${bulbs}${ground()}${nino(268, 208, 1.15, { arms: [[-30, -60, -38, -52], [30, -60, 38, -52]] })}`), fg: S(`${table(172, 158, 92)}${at(172, 157, 1.5, gift(0, 0), 'rs-bob')}`) },
  { scene: 'В освещённом окне громко хохочет сосед Лука', pup: { mood: 'happy', pose: 'point', left: 6, bottom: 8, h: 58 },
    art: S(`${evening}${wall()}${bulbs}${win(150, 52, 100, 88, at(50, 118, 1.15, fig('m', { act: 'laugh', f: 1, noLegs: 1 }), 'rs-hop'))}${ground()}`) },
  { scene: 'На балконе поёт соседка, вокруг летают ноты', pup: { mood: 'cheer', pose: 'rest', left: 6, bottom: 8, h: 58 },
    art: S(`${evening}${wall('#EDB98E')}${bulbs}<rect x="160" y="50" width="70" height="96" fill="#FFE7A8" ${s()}/>${at(196, 152, 1.05, fig('w', { act: 'sing', f: 1 }), 'rs-hop')}${rail(136, 118, 118)}${ground()}<g class="rs-bob">${notes(254, 70)}${notes(276, 100, 0, '#1B5FB0')}</g>`) },
  { scene: 'Кот крепко обнимает коробку с подарком и довольно жмурится', pup: { mood: 'think', pose: 'rest', left: 4, bottom: 8, h: 58 },
    art: S(`${evening}${bulbs}${ground()}${nino(282, 208, 1, { laugh: 1 })}`), fg: S(`${catG(180, 210, 0.66, 'cheer', 'rs-hop')}${at(180, 214, 1.55, gift(0, 0))}<path d="M146 180 q18 12 34 6 M214 180 q-18 12 -34 6" fill="none" ${s(11)}/><path d="M146 180 q18 12 34 6 M214 180 q-18 12 -34 6" fill="none" stroke="#9AA0A8" stroke-width="6.5" stroke-linecap="round"/>`) },
]
/* ═════ Б «Старая фотография» (урок 5) ═════ */
const photo = (g) => `<rect width="320" height="220" fill="#8E6FC4"/><g transform="rotate(-1.5 160 110)"><rect x="14" y="10" width="292" height="196" fill="#FFFDF6" ${s()}/><svg x="24" y="20" width="272" height="164" viewBox="0 0 272 164"><rect width="272" height="164" fill="#D6EAFB"/><rect y="124" width="272" height="40" fill="#A9D98F"/><path d="M0 124 H272" ${s(2)}/>${g}</svg></g>`
const PHOTO: StoryFrame[] = [
  { scene: 'Нино показывает Бомборе старый снимок двора', pup: { mood: 'happy', pose: 'point', left: 6, bottom: 8, h: 66 },
    art: S(`<rect width="320" height="220" fill="#FBE7C2"/>${ground()}${nino(262, 208, 1.2, { arms: [[-30, -54, -44, -62], [23, -46, 20, -34]] })}<g class="rs-bob"><g transform="translate(176 92) rotate(-6)"><rect x="-44" y="-34" width="88" height="68" fill="#fff" ${s()}/><rect x="-38" y="-28" width="76" height="48" fill="#D6EAFB"/><rect x="-38" y="6" width="76" height="14" fill="#A9D98F"/>${at(-14, 14, 0.3, fig('b'))}${at(14, 14, 0.3, fig('g'))}</g></g>`) },
  { scene: 'На снимке мальчик рисует у мольберта, а рядом поёт девочка', pup: { mood: 'happy', pose: 'rest', left: 78, bottom: 0, h: 40 },
    art: S(photo(`${at(56, 150, 1.05, fig('b', { act: 'draw', f: 1 }))}${easel(100, 150, 1.05)}${at(178, 150, 1.05, fig('g', { act: 'sing', f: 1 }), 'rs-hop')}`)) },
  { scene: 'На снимке на балконе стоит дедушка с белой бородой', pup: { mood: 'think', pose: 'point', left: 2, bottom: 0, h: 44 },
    art: S(photo(`<rect x="86" y="0" width="150" height="126" fill="#F1C98F" ${s()}/><rect x="126" y="12" width="66" height="92" fill="#FFE7A8" ${s(2)}/>${at(160, 116, 1.02, fig('gp', {}))}${rail(98, 78, 126)}`)) },
  { scene: 'На снимке у дерева стоит стул, на стуле важно сидит кот', pup: { mood: 'happy', pose: 'rest', left: 2, bottom: 0, h: 44 },
    art: S(photo(`${tree(200, 146)}${chair(128, 152, 1.15)}<g class="rs-bob">${catG(128, 112, 0.34)}</g>`)) },
  { scene: 'Кот позирует перед фотоаппаратом, Нино и Бомбора смеются', pup: { mood: 'cheer', pose: 'jump', left: 4, bottom: 8, h: 60 },
    art: S(`<rect width="320" height="220" fill="#FFE3EA"/>${ground()}${nino(284, 208, 1.1, { laugh: 1 })}<g class="rs-tw">${spark(122, 54, 2)}${spark(222, 48, 1.6)}${spark(232, 118, 1.2)}</g>`), fg: S(`${catG(172, 212, 0.72, 'cheer', 'rs-hop')}<path d="M160 82 l12 9 12 -9 v18 l-12 -9 -12 9z" fill="#E01A3C" ${s(2)} transform="translate(0 78)"/>`) },
]
/* ═════ В «Собака в шапке» (урок 7) ═════ */
const HATDOG: StoryFrame[] = [
  { scene: 'По улице гордо идёт чёрная собака в мужской шляпе', pup: { mood: 'cheer', pose: 'point', left: 4, bottom: 8, h: 62 },
    art: S(street), fg: S(dog(210, 210, 1.75, { c: '#3A3A44', hatOn: true, f: 1, cls: 'rs-hop' })) },
  { scene: 'Бомбора и Нино расспрашивают прохожих, собака в шляпе сидит рядом', pup: { mood: 'think', pose: 'point', left: 26, bottom: 8, h: 62 },
    art: S(`${street}${nino(56, 208, 1.1)}`), fg: S(`${at(270, 210, 1.1, fig('w', { c: 1 }))}${dog(206, 212, 1, { c: '#3A3A44', hatOn: true })}<path d="M232 74 q0 -12 10 -12 q11 0 9 11 q-2 7 -9 10 v6" fill="none" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/><circle cx="242" cy="98" r="3.4" fill="#E01A3C"/>`) },
  { scene: 'Женщина показывает своего чёрного кота', pup: { mood: 'think', pose: 'rest', left: 4, bottom: 8, h: 60 },
    art: S(street), fg: S(`${at(228, 210, 1.3, fig('gm', { arms: [[-30, -50, -36, -40], [23, -46, 20, -34]] }))}<g class="rs-bob"><g transform="translate(164 208) scale(1.9)"><path d="M13 -5 q14 0 11 -16" fill="none" stroke="#2A1F18" stroke-width="6" stroke-linecap="round"/><path d="M-14 0 q-2 -16 14 -16 q17 0 15 16z M-19 -24 l2 -10 7 5 h6 l7 -5 1 10 q1 11 -11 11 q-13 0 -12 -11z" fill="#3A3A44" ${s(1.6)}/><circle cx="-12" cy="-22" r="1.7" fill="#FFD23F"/><circle cx="-2" cy="-22" r="1.7" fill="#FFD23F"/></g></g>`) },
  { scene: 'Навстречу бежит мужчина без шапки и хватается за голову', pup: { mood: 'happy', pose: 'point', left: 4, bottom: 8, h: 60 },
    art: S(street), fg: S(`${at(222, 210, 1.35, fig('m', { c: 1, sad: 1, arms: [[-30, -76, -15, -94], [30, -76, 15, -94]] }), 'rs-hop')}<g opacity=".5">${hat(286, 66, 0.9)}</g><path d="M268 44 l38 30" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/>`) },
  { scene: 'Хозяин тянется за шляпой, но собака радостно не отдаёт её', pup: { mood: 'cheer', pose: 'jump', left: 2, bottom: 8, h: 58 },
    art: S(street), fg: S(`${at(252, 210, 1.3, fig('m', { c: 1, laugh: 1, arms: [[-32, -52, -50, -56], [23, -46, 20, -34]] }))}${dog(162, 212, 1.55, { c: '#3A3A44', hatOn: true, f: 1, cls: 'rs-hop' })}`) },
]
/* ═════ Г «Ключ» (урок 12): звонит Нино ═════ */
const KEY: StoryFrame[] = [
  { scene: 'Нино у закрытой двери вытряхивает сумку: всё падает, ключа нет', pup: { mood: 'think', pose: 'rest', left: 80, bottom: 2, h: 38 },
    art: S(`${wall('#EDB98E')}<rect x="28" y="50" width="70" height="124" fill="#9A6434" ${s(3)}/><circle cx="86" cy="116" r="4" fill="#FFD23F" ${s(1.6)}/>${ground()}${nino(148, 208, 1.25, { sad: 1, arms: [[-23, -46, -20, -34], [30, -60, 42, -62]] })}`),
    fg: S(`<g class="rs-shake"><g transform="translate(206 118) rotate(160)"><path d="M-20 0 h40 l4 34 h-48z" fill="#C9703A" ${s()}/><path d="M-12 0 q0 -16 12 -16 q12 0 12 16" fill="none" ${s(3)}/></g></g><g fill="#fff" ${s(2)}><rect x="186" y="158" width="16" height="11" rx="2" transform="rotate(14 194 163)"/><circle cx="222" cy="176" r="6" fill="#F76C8A"/><rect x="206" y="194" width="22" height="8" rx="3" fill="#8FE0FF"/></g>`) },
  { scene: 'На столе стоит ваза с цветами; Нино ищет вокруг, а ключа нет', pup: { mood: 'think', pose: 'rest', left: 80, bottom: 2, h: 38 },
    art: S(`<rect width="320" height="220" fill="#F3E3FB"/>${ground('#C99A6A')}${nino(76, 208, 1.25, { seek: 1 })}`), fg: S(`${table(186, 156, 110)}${vase(186, 156, 1.7)}`) },
  { scene: 'На красной крыше сидит кот, под лапой что-то блестит', pup: { mood: 'happy', pose: 'point', left: 80, bottom: 2, h: 38 },
    art: S(`${day}${roof(150, 104)}<rect x="74" y="150" width="152" height="50" fill="#F7D9A0" ${s()}/>${ground('#A9D98F')}<g class="rs-bob">${catG(140, 112, 0.46)}</g><g class="rs-tw">${key(172, 108, 0.9)}${spark(200, 92, 1.4)}</g>`), fg: S(nino(36, 210, 0.95, { arms: [[-23, -46, -20, -34], [28, -70, 36, -86]] })) },
  { scene: 'Женщина открыла дверь и смеётся', pup: { mood: 'happy', pose: 'rest', left: 80, bottom: 2, h: 38 },
    art: S(`${wall()}<rect x="110" y="44" width="78" height="130" fill="#FFF3B0" ${s(3)}/><path d="M188 44 L228 30 V192 L188 174z" fill="#9A6434" ${s(3)}/>${ground()}${at(150, 190, 1.25, fig('w', { c: 1, laugh: 1, arms: [[-23, -46, -20, -34], [28, -52, 40, -50]] }), 'rs-hop')}`), fg: S(nino(44, 212, 1.05)) },
  { scene: 'Нино дома в кресле, кот рядом играет ключом', pup: { mood: 'cheer', pose: 'rest', left: 80, bottom: 2, h: 38 },
    art: S(`<rect width="320" height="220" fill="#FFE9C4"/>${ground('#D9A66A')}<rect x="60" y="86" width="104" height="96" rx="18" fill="#D9737F" ${s(3)}/>${nino(112, 196, 1.15, { laugh: 1 })}<path d="M52 140 h22 v50 h-22z M150 140 h22 v50 h-22z" fill="#C05A68" ${s(3)}/>`), fg: S(`${catG(218, 212, 0.52, 'cheer')}<g class="rs-shake">${key(238, 186, 1)}</g>`) },
]
/* ═════ Д «Зонт из автобуса» (урок 15) ═════ */
const UMB: StoryFrame[] = [
  { scene: 'Дождь; в окне автобуса женщина в красном платье с синим зонтом', pup: { mood: 'think', pose: 'point', left: 2, bottom: 6, h: 54 },
    art: S(`<rect width="320" height="220" fill="#8FA3BF"/>${ground('#7D8794')}<g class="rs-shake">${at(196, 196, 2.6, bus(0, 0))}<rect x="166" y="104" width="60" height="50" fill="#EAF6FF" ${s()}/><svg x="166" y="104" width="60" height="50" viewBox="0 0 60 50">${at(26, 74, 0.72, fig('w', { has: 'dress' }))}${umbShut(50, 46, 0.9)}</svg></g>${rain()}`) },
  { scene: 'Бомбора стоит под ливнем без зонта', pup: { mood: 'think', pose: 'rest', left: 34, bottom: 8, h: 72 },
    art: S(`<rect width="320" height="220" fill="#8FA3BF"/>${at(50, 172, 1.2, house(0, 0))}${at(280, 172, 1.1, house(0, 0, 1, { c: '#F2B8A0' }))}${ground('#7D8794')}`), fg: S(`${rain(34)}<ellipse cx="160" cy="210" rx="60" ry="6" fill="#A9D3F5" ${s(1.6)}/>`) },
  { scene: 'Нино вспоминает: в облачке мысли соседка в красном платье', pup: { mood: 'happy', pose: 'point', left: 2, bottom: 6, h: 58 },
    art: S(`<rect width="320" height="220" fill="#9FB2CC"/>${ground('#7D8794')}${rain(16)}<ellipse cx="236" cy="66" rx="66" ry="54" fill="#fff" ${s()}/><circle cx="182" cy="118" r="7" fill="#fff" ${s(2)}/><circle cx="170" cy="132" r="4" fill="#fff" ${s(2)}/>${at(236, 112, 0.92, fig('w', { has: 'dress' }), 'rs-bob')}${nino(150, 210, 1.05, { arms: [[-23, -46, -20, -34], [28, -70, 26, -92]] })}`) },
  { scene: 'Дом у парка: дверь открыта, на пороге мальчик', pup: { mood: 'happy', pose: 'wave', left: 2, bottom: 6, h: 56 },
    art: S(`${day}${tree(286, 172)}${tree(92, 172)}${ground('#A9D98F')}${at(188, 176, 2.3, house(0, 0, 1, { door: 'open' }))}`), fg: S(at(216, 190, 0.68, fig('b', { up: 1 }), 'rs-hop')) },
  { scene: 'Женщина в красном возвращает синий зонт, над двором радуга', pup: { mood: 'cheer', pose: 'jump', left: 6, bottom: 6, h: 64 },
    art: S(`${day}<g fill="none" stroke-width="7" opacity=".8"><path d="M40 170 A122 122 0 0 1 284 170" stroke="#E01A3C"/><path d="M47 170 A115 115 0 0 1 277 170" stroke="#FFD23F"/><path d="M54 170 A108 108 0 0 1 270 170" stroke="#5AA7F0"/></g>${ground('#A9D98F')}${at(244, 208, 1.25, fig('w', { has: 'dress', arms: [[-32, -56, -48, -62], [23, -46, 20, -34]] }))}`), fg: S(`<g class="rs-bob">${umbrella(180, 140, 1.05)}</g>`) },
]
export const FRAMES: Record<string, StoryFrame[]> = { gift: GIFT, photo: PHOTO, hatdog: HATDOG, key: KEY, umb: UMB }

export const STORY_CSS = `
.ss.on .rs-bob { animation: rs-bob 1.8s ease-in-out infinite; }
@keyframes rs-bob { 50% { transform: translateY(-5px); } }
.ss.on .rs-hop { animation: rs-hop .9s ease-in-out infinite; }
@keyframes rs-hop { 50% { transform: translateY(-7px); } }
.ss.on .rs-shake { animation: rs-shake .5s ease-in-out infinite; }
@keyframes rs-shake { 25% { transform: translate(2px, -1px); } 75% { transform: translate(-2px, 1px); } }
.ss.on .rs-tw { animation: rs-tw 1.4s ease-in-out infinite; }
@keyframes rs-tw { 50% { opacity: .45; } }
.ss.on .rs-rain { animation: rs-rain .6s linear infinite; }
@keyframes rs-rain { to { transform: translate(-10px, 28px); } }
@media (prefers-reduced-motion: reduce) { .ss.on [class*='rs-'] { animation: none !important; } }
`
