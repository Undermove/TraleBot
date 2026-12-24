// Кадры «Историй на слух» модуля «Он сказал, что…»: 320×220, SVG. Кадр не повторяет реплику, а добавляет, что при этом видно.
// Бомбора — кукла истории (pup), остальные — те же куклы, что на холстах (sprites.ts). Движения — .ss.on .st-…
import type { StoryFrame } from '../../lessonkit/data'
import { COLORS, THINGS } from './art'
import { svgOf } from './sprites'

const { INK, RED, SUN, NAVY, GREEN } = COLORS
const Lw = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const L = Lw(2.4), L2 = Lw(1.8)
const S = (inner: string) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice">${inner}</svg>`
const nest = (svg: string, x: number, y: number, w: number, h: number) => svg.replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, vb) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}">`)
const RATIO: Record<string, number> = { cat: 0.8, par: 0.8, dog: 140 / 190 }
/** Кукла: ступни в (x, y), высота h; cls — движение. */
const who = (name: string, x: number, y: number, h: number, cls = '', extra = '') => { const w = h * (RATIO[name.split('_')[0]] ?? 120 / 210); return `<g class="${cls}">${nest(svgOf(name), x - w / 2, y - h, w, h)}${extra}</g>` }
/** Вещь: центр (x, y), размер w. */
const pic = (k: string, x: number, y: number, w: number, cls = '', rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="${cls}">${nest(THINGS[k], -w / 2, -w / 2, w, w)}</g></g>`
const sky = (id: string, a: string, b: string) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="320" height="220" fill="url(#${id})"/>`
const wall = (id: string, c = ['#F0D3A4', '#DFB37F']) => sky(id, c[0], c[1]) + [[20, 60], [250, 40], [130, 96], [286, 120], [44, 130], [196, 30]].map(([x, y]) => `<rect x="${x}" y="${y}" width="22" height="9" rx="3" fill="#784618" opacity=".14"/>`).join('')
const ground = (y = 184, c = '#C9AC82') => `<rect y="${y}" width="320" height="${220 - y}" fill="${c}"/><path d="M0 ${y}h320" ${L2}/>`
const win = (x: number, y: number, w: number, h: number, inner = '', sky2 = '#FFE9B8') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${sky2}"/><svg x="${x}" y="${y}" width="${w}" height="${h}">${inner}</svg><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="none" stroke="#7B4A21" stroke-width="7"/><rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="11" fill="none" ${L2}/><rect x="${x - 8}" y="${y + h}" width="${w + 16}" height="9" rx="4" fill="#B4713A" ${L2}/>`
/** Окно с куклой по пояс. */
const inWin = (name: string, x: number, y: number, w: number, h: number, cls = '', extra = '') => win(x, y, w, h, who(name, w / 2, h * (['cat', 'par', 'dog'].includes(name.split('_')[0]) ? 1.32 : 1.85), h * (['cat', 'par', 'dog'].includes(name.split('_')[0]) ? 1.25 : 1.75), cls) + extra)
const line = (y: number, wash = true) => `<path d="M-4 ${y}q164 34 328 0" fill="none" ${Lw(4.4)}/><path d="M-4 ${y}q164 34 328 0" fill="none" stroke="#F3E2BE" stroke-width="2"/>${wash ? [[60, RED], [104, '#fff'], [216, '#7DBBEA'], [258, SUN]].map(([x, c]) => { const yy = y + 34 * 2 * (+x / 320) * (1 - +x / 320); return `<g class="sd-wave" style="transform-origin:${x}px ${yy}px"><path d="M${+x - 13} ${yy}h26l-2 27q-11 5-22 0z" fill="${c}" ${L2}/></g>` }).join('') : ''}`
const table = (x: number, y: number, w: number) => `<path d="M${x - w * 0.42} ${y}v32M${x + w * 0.42} ${y}v32" ${Lw(8)}/><path d="M${x - w * 0.42} ${y}v32M${x + w * 0.42} ${y}v32" stroke="#C9803E" stroke-width="4"/><rect x="${x - w / 2}" y="${y - 6}" width="${w}" height="13" rx="6" fill="#C9803E" ${L}/>`
const thought = (x: number, y: number, w: number, h: number, inner: string) => `<g class="sd-bob"><ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}" fill="#fff" ${L}/>${inner}</g><circle cx="${x - w * 0.42}" cy="${y + h * 0.55}" r="7" fill="#fff" ${L2}/><circle cx="${x - w * 0.52}" cy="${y + h * 0.74}" r="4" fill="#fff" ${L2}/>`
const floor = (c = '#C9935E') => `<rect y="180" width="320" height="40" fill="${c}"/><path d="M0 180h320M0 200h320M70 180v20M190 180v20M130 200v20M260 200v20" ${Lw(1.4)} opacity=".6"/>`
const room = (id: string) => sky(id, '#FFF1DE', '#F6D9B0') + floor()
const waves = (x: number, y: number, dir = 1, c = RED) => `<g class="sd-ring" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round">${[12, 24, 36].map((r) => `<path d="M${x + dir * r} ${y - r * 0.7}q${dir * r * 0.5} ${r * 0.7} 0 ${r * 1.4}"/>`).join('')}</g>`
const quilt = `<path d="M196 214q4-62 52-62t54 62z" fill="${NAVY}" ${L}/><path d="M204 190q44-16 90 0M224 160l-6 54M270 158l8 56" stroke="${SUN}" stroke-width="4" fill="none"/>`
const zz = (x: number, y: number) => `<g class="sd-zz" fill="none" stroke="${NAVY}" stroke-width="4" stroke-linejoin="round"><path d="M${x} ${y}h13l-13 15h13M${x + 20} ${y - 22}h9l-9 11h9"/></g>`
const stars = `<g fill="#FFF3C4">${[[30, 26], [84, 50], [140, 22], [230, 56], [292, 30], [186, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.200"/>`).join('')}</g>`

/* ═════════ А «Кот говорит» (урок 2) ═════════ */
const CATSAYS: StoryFrame[] = [
  { scene: 'Кот на подоконнике держится за живот, рядом пустая миска', pup: { mood: 'think', pose: 'rest', left: 18, bottom: 6, h: 62 },
    art: S(`${wall('sd-a1')}${ground()}${win(150, 40, 128, 112)}${who('cat_happy', 206, 152, 92, 'sd-sway')}`), fg: S(`<path d="M244 142h34q-2 14-17 14t-17-14z" fill="#fff" ${L}/><g class="sd-zap" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"><path d="M158 118q-8 6 0 12M256 116q8 6 0 12"/></g>`) },
  { scene: 'Бомбора кричит через двор, бельё разлетается', pup: { mood: 'cheer', pose: 'point', left: 17, bottom: 6, h: 70 },
    art: S(`${wall('sd-a2')}${line(30)}${ground()}${inWin('nino_happy', 226, 56, 74, 80)}`), fg: S(waves(98, 112)) },
  { scene: 'Нино в окне держит рыбу за хвост', pup: { mood: 'happy', pose: 'rest', left: 15, bottom: 6, h: 58 },
    art: S(`${wall('sd-a3')}${ground()}${inWin('nino_happy', 130, 26, 116, 126)}`), fg: S(pic('fish', 256, 112, 84, 'sd-sway', -70)) },
  { scene: 'Кот отвернулся от рыбы и закрылся лапой', pup: { mood: 'think', pose: 'rest', left: 13, bottom: 6, h: 58 },
    art: S(`${wall('sd-a4', ['#FFD0B8', '#F0A98A'])}${ground()}`), fg: S(`${pic('fish', 148, 160, 78)}${who('cat_happy', 250, 212, 122, 'sd-shake')}<path d="M208 84l84 84M292 84l-84 84" stroke="${RED}" stroke-width="8" stroke-linecap="round" opacity=".85" transform="translate(23 97) scale(.5)"/>`) },
  { scene: 'Бомбора кричит Нино, кот поддакивает у него на голове', pup: { mood: 'cheer', pose: 'wave', left: 24, bottom: 6, h: 72 },
    art: S(`${wall('sd-a5')}${line(24)}${ground()}${inWin('nino_wow', 212, 60, 84, 92)}`), fg: S(`${who('cat_cheer', 78, 82, 56, 'sd-hop')}${waves(118, 112)}`) },
  { scene: 'Огромный хачапури на столе, все трое тянутся к нему', pup: { mood: 'cheer', pose: 'point', left: 14, bottom: 6, h: 62 },
    art: S(`${wall('sd-a6', ['#FFE9C9', '#FFC98A'])}${ground()}${who('nino_cheer', 268, 196, 128, 'sd-hop')}`), fg: S(`${table(172, 184, 150)}${pic('khach', 172, 150, 112, 'sd-bob')}${who('cat_cheer', 176, 124, 66, 'sd-hop')}`) },
]
/* ═════════ Б «Звонок бабушки» (урок 5) ═════════ */
const CALL: StoryFrame[] = [
  { scene: 'Кухня: Нино кладёт трубку, Бомбора навострил уши', pup: { mood: 'think', pose: 'rest', left: 18, bottom: 6, h: 66 },
    art: S(`${room('sd-b1')}${win(196, 20, 80, 62, '', '#BFE6FF')}${who('nino_happy', 190, 212, 140)}`), fg: S(`${table(262, 176, 84)}${pic('phone', 262, 146, 58, 'sd-shake')}`) },
  { scene: 'Бабушка в мыслях Нино: машет и спрашивает', pup: { mood: 'happy', pose: 'rest', left: 14, bottom: 6, h: 58 },
    art: S(`${room('sd-b2')}${who('nino_happy', 118, 212, 136)}${thought(230, 82, 150, 124, `<svg x="170" y="24" width="120" height="116">${who('gran_wow', 60, 158, 150, 'sd-sway')}</svg>`)}`) },
  { scene: 'Нино показывает на пустую хлебницу', pup: { mood: 'think', pose: 'rest', left: 16, bottom: 6, h: 60 },
    art: S(`${room('sd-b3')}${who('nino_wow', 128, 212, 138)}${thought(246, 66, 110, 82, pic('bread', 246, 66, 74))}`), fg: S(`${table(250, 178, 100)}<path d="M218 172v-26q32-16 64 0v26z" fill="#E8B04A" ${L}/><path d="M226 172v-18q24-10 48 0v18z" fill="#4A3B31" ${L2}/>`) },
  { scene: 'Вечер: у бабушки светится окно, стол уже накрыт', pup: { mood: 'happy', pose: 'rest', left: 17, bottom: 6, h: 58 },
    art: S(`${sky('sd-b4', '#2E3468', '#8A6AA8')}${stars}${pic('evening', 48, 44, 40)}<rect x="116" y="26" width="190" height="160" fill="#B98A6A" ${L}/>${inWin('gran_cheer', 160, 52, 104, 96)}${ground(184, '#6E6A86')}`), fg: S(`${pic('khach', 184, 138, 44)}${pic('cake', 238, 136, 44)}`) },
  { scene: 'Бомбора в мыслях уже за бабушкиным столом', pup: { mood: 'cheer', pose: 'wave', left: 22, bottom: 6, h: 76 },
    art: S(`${room('sd-b5')}${thought(230, 76, 156, 112, `${pic('khinkali', 192, 84, 54)}${pic('khach', 232, 60, 60)}${pic('cake', 270, 86, 54)}`)}${who('nino_happy', 176, 212, 96)}`) },
  { scene: 'Кот спрятался под одеяло, торчат только уши и хвост', pup: { mood: 'think', pose: 'rest', left: 17, bottom: 6, h: 62 },
    art: S(`${room('sd-b6')}${who('nino_wow', 134, 210, 128)}${who('cat_happy', 250, 200, 92, 'sd-hop')}`), fg: S(`<g class="sd-bob">${quilt}</g>`) },
]
/* ═════════ В «Испорченный телефон» (уроки 7 и 9) ═════════ */
const BROKEN: StoryFrame[] = [
  { scene: 'Нино машет с балкона, в руке чемоданчик', pup: { mood: 'happy', pose: 'wave', left: 17, bottom: 6, h: 62 },
    art: S(`${sky('sd-v1', '#9ED3FF', '#FFF1D6')}<rect x="150" y="0" width="170" height="190" fill="#E7B9A0" ${L}/>${win(186, 24, 100, 106, who('nino_cheer', 50, 178, 160, 'sd-sway'))}<path d="M170 132h132v30h-132z" fill="#8A5B34" ${L}/><path d="M184 134v26M202 134v26M220 134v26M238 134v26M256 134v26M274 134v26M290 134v26" stroke="#C9803E" stroke-width="4"/>${ground()}`), fg: S(pic('suitcase', 162, 122, 40)) },
  { scene: 'Бомбора шепчет коту на ухо, кот слушает вполуха', pup: { mood: 'happy', pose: 'point', left: 24, bottom: 6, h: 74 },
    art: S(`${wall('sd-v2')}${line(22)}${ground()}`), fg: S(`${who('cat_sleep', 196, 212, 124)}${waves(122, 96, 1, NAVY)}`) },
  { scene: 'Кот с хитрой мордой под окном бабушки, прижимает банку-телефон', pup: { mood: 'think', pose: 'rest', left: 10, bottom: 6, h: 42 },
    art: S(`${wall('sd-v3')}${ground()}${inWin('gran_wow', 206, 30, 92, 100)}<path d="M140 128Q178 150 208 104" fill="none" ${Lw(4)}/><path d="M140 128Q178 150 208 104" fill="none" stroke="#F3E2BE" stroke-width="2"/>`), fg: S(`${who('cat_cheer', 118, 212, 118, 'sd-sway')}${pic('can', 146, 130, 40, '', 60)}`) },
  { scene: 'Бабушка с горой хачапури, стол гнётся', pup: { mood: 'think', pose: 'rest', left: 10, bottom: 6, h: 46 },
    art: S(`${wall('sd-v4', ['#FFE9C9', '#FFC98A'])}${ground()}${who('gran_cheer', 96, 196, 142, 'sd-hop')}`), fg: S(`${table(214, 184, 186)}${[[154, 160], [200, 162], [246, 160], [286, 160], [176, 136], [222, 136], [264, 136], [200, 110], [244, 112], [222, 86]].map(([x, y]) => pic('khach', x, y, 54)).join('')}`) },
  { scene: 'Бабушка ищет Нино в бинокль, Нино спокойно пьёт чай у себя дома', pup: { mood: 'happy', pose: 'point', left: 37, bottom: 6, h: 60 },
    art: S(`${wall('sd-v5')}${ground()}${win(212, 34, 90, 98, `${who('nino_happy', 44, 178, 160)}${pic('tea', 64, 78, 34)}`)}`), fg: S(`${who('gran_happy', 56, 212, 138)}<g class="sd-sway"><circle cx="46" cy="106" r="11" fill="#7DBBEA" ${L}/><circle cx="68" cy="106" r="11" fill="#7DBBEA" ${L}/></g>`) },
  { scene: 'Кот один за полным столом, салфетка на шее, бабушка всплеснула руками', pup: { mood: 'hungry', pose: 'rest', left: 11, bottom: 6, h: 50 },
    art: S(`${wall('sd-v6', ['#FFE9C9', '#FFC98A'])}${ground()}${who('gran_wow', 278, 200, 134)}${who('cat_cheer', 166, 172, 116, 'sd-hop')}`), fg: S(`<path d="M148 122l18 26 18-26z" fill="#fff" ${L}/>${table(166, 184, 170)}${pic('khach', 110, 160, 50)}${pic('khach', 160, 162, 50)}${pic('khach', 212, 160, 50)}`) },
]
/* ═════════ Г «Передай Нино» (урок 12) ═════════ */
const COURIER: StoryFrame[] = [
  { scene: 'Остановка: Бомбора смотрит на часы, автобуса нет; кот рядом', pup: { mood: 'hungry', pose: 'point', left: 38, bottom: 6, h: 72 },
    art: S(`${sky('sd-g1', '#FFC38A', '#FFF1D6')}<path d="M34 30v156M26 30h70" ${Lw(9)}/><path d="M34 30v156M26 30h70" stroke="#5A86B5" stroke-width="5"/><rect x="24" y="22" width="86" height="24" rx="8" fill="${NAVY}" ${L}/><path d="M40 34h54" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${pic('clock8', 260, 52, 66, 'sd-shake')}${ground(184, '#8C8794')}`), fg: S(who('cat_happy', 232, 212, 86)) },
  { scene: 'Кот мчится по улице с банкой на верёвочке', pup: { mood: 'happy', pose: 'wave', left: 9, bottom: 8, h: 38 },
    art: S(`${sky('sd-g2', '#FFC38A', '#FFF1D6')}${[[20, 90], [96, 70], [250, 84]].map(([x, h]) => `<rect x="${x}" y="${184 - h}" width="62" height="${h}" fill="#E0A97C" ${L2}/><path d="M${x - 6} ${184 - h}l37-26 37 26z" fill="${RED}" ${L2}/>`).join('')}${ground(184, '#8C8794')}`), fg: S(`<g stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9" class="sd-zap"><path d="M96 130h34M84 156h40M100 182h28"/></g><g transform="rotate(8 190 150)">${who('cat_cheer', 190, 208, 116, 'sd-hop')}</g>${pic('can', 246, 188, 34, 'sd-shake', 70)}`) },
  { scene: 'Кот у двери Нино, лапа на сердце; Нино с тортом', pup: { mood: 'think', pose: 'rest', left: 9, bottom: 8, h: 32 },
    art: S(`${wall('sd-g3')}<rect x="180" y="36" width="104" height="150" fill="#FFE9B8" ${L}/><path d="M284 36l22 10v146l-22-6z" fill="#B4713A" ${L}/>${ground()}${who('nino_happy', 232, 188, 138)}`), fg: S(`${who('cat_cheer', 114, 212, 108, 'sd-sway')}${pic('cake', 222, 124, 50)}`) },
  { scene: 'Кот показывает на торт, глаза больше блюдца', pup: { mood: 'think', pose: 'rest', left: 9, bottom: 8, h: 32 },
    art: S(`${wall('sd-g4', ['#FFE9C9', '#FFC98A'])}${ground()}${who('nino_wow', 278, 206, 128)}`), fg: S(`${table(186, 184, 118)}${pic('cake', 192, 146, 84, 'sd-bob')}${who('cat_cheer', 98, 212, 122, 'sd-hop')}<path d="M126 148l28-6" ${Lw(11)}/><path d="M126 148l28-6" stroke="#9AA0A6" stroke-width="6" stroke-linecap="round"/>`) },
  { scene: 'Бомбора прибежал: глаза круглые, кот прячет усы в креме', pup: { mood: 'hungry', pose: 'wave', left: 24, bottom: 6, h: 76 },
    art: S(`${wall('sd-g5')}${ground()}${who('nino_wow', 280, 206, 128)}`), fg: S(`${table(192, 190, 76)}${pic('cake', 192, 158, 52)}${who('cat_happy', 206, 128, 70, 'sd-shake', `<ellipse cx="206" cy="106" rx="11" ry="5" fill="#F48FA4" ${L2}/>`)}<g class="sd-zap" stroke="${RED}" stroke-width="6" stroke-linecap="round"><path d="M122 24v24M122 60v1M142 30v20M142 62v1"/></g>`) },
]
/* ═════════ Д «Слухи во дворе» (урок 15) ═════════ */
const RUMOURS: StoryFrame[] = [
  { scene: 'Бабушка из окна машет платком, над ней море', pup: { mood: 'think', pose: 'rest', left: 18, bottom: 6, h: 62 },
    art: S(`${wall('sd-d1')}${ground()}${inWin('gran_wow', 126, 72, 84, 92)}${thought(258, 54, 104, 78, `<circle cx="282" cy="40" r="8" fill="${SUN}" ${L2}/><path d="M214 58q8-7 15 0t15 0 15 0 15 0 15 0 13 0v10q-44 40-88 0z" fill="#3FA7E0" ${L2}/>`)}`) },
  { scene: 'Кот шепчет из-за угла, в мыслях горы', pup: { mood: 'happy', pose: 'rest', left: 24, bottom: 6, h: 70 },
    art: S(`${wall('sd-d2')}${line(18, false)}${ground()}${thought(240, 62, 124, 88, `<path d="M190 92l28-50 16 24 14-20 32 46z" fill="#7F93A8" ${L2}/><path d="M218 42l-8 15 8-3 8 4z" fill="#fff"/>`)}`), fg: S(`${who('cat_happy', 166, 212, 104, 'sd-sway')}<path d="M134 150q-14 6-14 18" fill="none" ${Lw(9)}/><path d="M134 150q-14 6-14 18" fill="none" stroke="#9AA0A6" stroke-width="5" stroke-linecap="round"/>`) },
  { scene: 'Бабушка размахивает билетом, двор гудит', pup: { mood: 'hungry', pose: 'rest', left: 16, bottom: 6, h: 58 },
    art: S(`${wall('sd-d3', ['#FFD0B8', '#F0A98A'])}${line(16)}${ground()}${inWin('gran_cheer', 128, 58, 88, 98)}${inWin('par_wow', 246, 74, 58, 62)}`), fg: S(pic('ticket', 226, 48, 70, 'sd-shake')) },
  { scene: 'Бомбора бежит с огромным чемоданом провожать', pup: { mood: 'cheer', pose: 'wave', left: 30, bottom: 6, h: 74 },
    art: S(`${wall('sd-d4')}${ground()}${who('nino_wow', 262, 206, 140)}`), fg: S(`${pic('suitcase', 160, 168, 92, 'sd-hop', -8)}<g stroke="#fff" stroke-width="5" stroke-linecap="round" class="sd-zap"><path d="M10 120h32M4 150h30M12 180h28"/></g>`) },
  { scene: 'Нино с сумкой для продуктов, идёт в лавку за углом', pup: { mood: 'think', pose: 'rest', left: 17, bottom: 6, h: 62 },
    art: S(`${sky('sd-d5', '#9ED3FF', '#FFF1D6')}<rect x="196" y="58" width="116" height="128" fill="#F7E3C0" ${L}/><path d="M188 58h132v22q-11 12-22 0-11 12-22 0-11 12-22 0-11 12-22 0-11 12-22 0-11 12-22 0z" fill="${GREEN}" ${L}/>${pic('bread', 254, 122, 64)}${ground()}${who('nino_cheer', 142, 208, 142, 'sd-sway')}`), fg: S(pic('bag', 178, 176, 54)) },
  { scene: 'Кот старательно храпит на коврике, один глаз приоткрыт', pup: { mood: 'think', pose: 'rest', left: 15, bottom: 6, h: 60 },
    art: S(`${wall('sd-d6')}${ground()}${who('gran_happy', 284, 204, 122)}`), fg: S(`<ellipse cx="176" cy="206" rx="78" ry="12" fill="${NAVY}" ${L}/>${who('cat_sleep', 176, 210, 122, 'sd-breath')}${zz(222, 84)}`) },
]
export const FRAMES = { catsays: CATSAYS, call: CALL, broken: BROKEN, courier: COURIER, rumours: RUMOURS }
export const STORY_CSS = `
.ss.on .sd-bob { animation: sd-bob 1.4s ease-in-out infinite alternate; }
@keyframes sd-bob { to { transform: translateY(-5px) } }
.ss.on .sd-hop { animation: sd-hop .6s ease infinite alternate; }
@keyframes sd-hop { to { transform: translateY(-7px) } }
.ss.on .sd-sway { animation: sd-sway 1.8s ease-in-out infinite alternate; transform-origin: 50% 100%; transform-box: fill-box; }
@keyframes sd-sway { from { transform: rotate(-2.5deg) } to { transform: rotate(2.5deg) } }
.ss.on .sd-shake { animation: sd-shake .28s ease-in-out infinite alternate; transform-origin: 50% 50%; transform-box: fill-box; }
@keyframes sd-shake { from { transform: rotate(-4deg) } to { transform: rotate(4deg) } }
.ss.on .sd-wave { animation: sd-wave 1.3s ease-in-out infinite alternate; }
@keyframes sd-wave { from { transform: skewX(-5deg) } to { transform: skewX(8deg) } }
.ss.on .sd-zap { animation: sd-zap .5s steps(2) infinite; }
@keyframes sd-zap { 50% { opacity: .15 } }
.ss.on .sd-ring path { animation: sd-ringp 1s ease-out infinite; }
.ss.on .sd-ring path:nth-child(2) { animation-delay: .15s } .ss.on .sd-ring path:nth-child(3) { animation-delay: .3s }
@keyframes sd-ringp { 0% { opacity: 0 } 40% { opacity: 1 } 100% { opacity: .1 } }
.ss.on .sd-zz { animation: sd-zz 1.8s ease-out infinite; }
@keyframes sd-zz { from { transform: translate(-4px, 8px); opacity: 0 } 40% { opacity: 1 } to { transform: translate(8px, -10px); opacity: 0 } }
.ss.on .sd-breath { animation: sd-breath 1.6s ease-in-out infinite alternate; transform-origin: 50% 100%; transform-box: fill-box; }
@keyframes sd-breath { to { transform: scaleY(1.05) } }
@media (prefers-reduced-motion: reduce) { .ss.on [class^="st-"], .ss.on [class^="st-"] path { animation: none !important } }
`
