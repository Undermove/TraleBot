// Соседи старого двора: один рисовальщик на всех — балконы игры «Крикни с улицы», подозреваемые «Этот или тот»,
// кадры историй и иконки слов. bust(кто, настроение) — SVG-строка 100×120, по пояс. Без эмодзи и надписей.
export type Who = 'friend' | 'neighbor' | 'doctor' | 'teacher' | 'kids' | 'boy' | 'girl' | 'grandma' | 'man' | 'giorgi' | 'elene' | 'cook' | 'driver'
export type Mood = 'calm' | 'happy' | 'grump' | 'shock' | 'silly'

const INK = '#2A1F18'
const LW = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const L = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`
const L1 = `stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`

interface Look { skin: string; hair: string; cloth: string; dark: string; back?: string; front: string; body?: string; face?: string; tool?: string; toolAt?: string }
const LOOK: Record<Exclude<Who, 'kids'>, Look> = {
  // друг: зелёная толстовка, большие наушники
  friend: { skin: '#F3C9A2', hair: '#5A3418', cloth: '#3E9B62', dark: '#23683D',
    front: `<path d="M27 44Q24 18 50 18Q76 18 73 44Q66 31 54 33Q38 34 27 44Z" fill="#5A3418" ${L}/><path d="M25 48Q22 12 50 12Q78 12 75 48" fill="none" stroke="${INK}" stroke-width="7"/><path d="M25 48Q22 12 50 12Q78 12 75 48" fill="none" stroke="#F5B820" stroke-width="3"/><rect x="18" y="42" width="12" height="18" rx="6" fill="#F5B820" ${L}/><rect x="70" y="42" width="12" height="18" rx="6" fill="#F5B820" ${L}/>`,
    body: `<path d="M40 82v14M60 82v14" ${L1}/><path d="M36 104h28v14H36z" fill="#2F7F4E" ${L1}/>` },
  // сосед: клетчатая рубашка, соломенная шляпа, лейка
  neighbor: { skin: '#EDBE92', hair: '#6E4A2A', cloth: '#E8B25A', dark: '#A86E1C',
    front: `<path d="M29 42Q29 20 50 20Q71 20 71 42" fill="#6E4A2A" ${L}/><ellipse cx="50" cy="33" rx="36" ry="7" fill="#F1D592" ${L}/><path d="M31 32Q32 10 50 10Q68 10 69 32Q50 37 31 32Z" fill="#F1D592" ${L}/><path d="M31 29Q50 34 69 29" fill="none" stroke="#B4632E" stroke-width="4"/>`,
    body: `<path d="M30 86v34M50 80v40M70 86v34M18 98h64M20 111h60" stroke="#B4632E" stroke-width="3" opacity=".65"/>` },
  // врач: белый халат, круглое зеркальце, стетоскоп
  doctor: { skin: '#F6D0AE', hair: '#2F2723', cloth: '#FFFFFF', dark: '#C8D6DE',
    front: `<path d="M28 44Q25 19 50 19Q75 19 72 44Q66 32 50 32Q34 32 28 44Z" fill="#2F2723" ${L}/><path d="M27 36Q50 27 73 36" fill="none" stroke="#7C8C96" stroke-width="4"/><circle cx="50" cy="29" r="8" fill="#DDF1FA" ${L}/><path d="M46 28q3-4 7-3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
    body: `<path d="M50 84v36" ${L1}/><path d="M36 78Q36 100 50 101Q64 100 64 78" fill="none" stroke="#1B5FB0" stroke-width="3.6" stroke-linecap="round"/><circle cx="50" cy="103" r="5" fill="#9FB4C0" ${L1}/>` },
  // учитель: пучок, круглые очки, синяя кофта, указка
  teacher: { skin: '#F2C6A0', hair: '#8A3F22', cloth: '#3C7CC4', dark: '#1C4B86',
    back: `<circle cx="50" cy="13" r="11" fill="#8A3F22" ${L}/>`,
    front: `<path d="M27 48Q22 18 50 18Q78 18 73 48Q70 34 50 30Q34 32 27 48Z" fill="#8A3F22" ${L}/>`,
    face: `<circle cx="41" cy="49" r="8.6" fill="#fff" fill-opacity=".35" ${L1}/><circle cx="60" cy="49" r="8.6" fill="#fff" fill-opacity=".35" ${L1}/><path d="M49.5 48h2" ${L1}/>`,
    body: `<path d="M38 80l12 13 12-13" fill="#fff" ${L1}/><path d="M50 93v27" ${L1}/>`,
    tool: `<path d="M88 112L70 62" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/><path d="M88 112L70 62" stroke="#D9A35A" stroke-width="2.6" stroke-linecap="round"/>` },
  boy: { skin: '#F8D3B0', hair: '#C27A32', cloth: '#E8792B', dark: '#A84C10',
    front: `<path d="M28 46Q28 30 34 28L68 28Q73 32 72 46Q66 37 58 38Q40 40 28 46Z" fill="#C27A32" ${L}/><path d="M27 32Q27 12 50 12Q73 12 73 32Q50 26 27 32Z" fill="#E01A3C" ${L}/><path d="M66 29Q82 26 92 34Q80 37 70 34Z" fill="#B01030" ${L}/>`,
    body: `<path d="M24 96h52M21 108h58" stroke="#FFE3B8" stroke-width="5"/>`, face: `<path d="M37 59l3 1M63 59l-3 1M39 62l2 0M61 62l-2 0" stroke="#B9683A" stroke-width="1.8" stroke-linecap="round"/>` },
  girl: { skin: '#F8D3B0', hair: '#4A2A18', cloth: '#F0CE4A', dark: '#B88A10',
    back: `<path d="M26 40Q6 38 10 66Q22 62 28 50ZM74 40Q94 38 90 66Q78 62 72 50Z" fill="#4A2A18" ${L}/>`,
    front: `<path d="M27 48Q23 18 50 18Q77 18 73 48Q68 34 50 34Q32 34 27 48Z" fill="#4A2A18" ${L}/><circle cx="24" cy="42" r="5" fill="#E01A3C" ${L1}/><circle cx="76" cy="42" r="5" fill="#E01A3C" ${L1}/>`,
    body: `<circle cx="36" cy="100" r="3.5" fill="#E01A3C"/><circle cx="52" cy="108" r="3.5" fill="#E01A3C"/><circle cx="66" cy="98" r="3.5" fill="#E01A3C"/>` },
  // бабушка: седой пучок, платок на плечах
  grandma: { skin: '#F0C8A6', hair: '#E4E0DA', cloth: '#7E4A9A', dark: '#54296E',
    back: `<circle cx="50" cy="15" r="10" fill="#E4E0DA" ${L}/>`,
    front: `<path d="M27 47Q24 19 50 19Q76 19 73 47Q66 31 50 31Q34 31 27 47Z" fill="#E4E0DA" ${L}/>`,
    face: `<path d="M34 60q3 2 6 1M60 61q3 1 6-1" fill="none" stroke="#C48A68" stroke-width="1.6"/>`,
    body: `<path d="M20 90Q50 72 80 90L62 104L50 119L38 104Z" fill="#F2A7B0" ${L}/><path d="M30 92l6 4M44 92l6 5M58 92l5 5M48 106l4 3" stroke="#C8425A" stroke-width="2.6" stroke-linecap="round"/>` },
  // приятель «дружище»: борода, красная футболка
  man: { skin: '#E9B78A', hair: '#2B211C', cloth: '#D8304A', dark: '#8E1128',
    back: `<path d="M28 50Q27 82 50 82Q73 82 72 50Z" fill="#2B211C" ${L}/>`,
    front: `<path d="M27 44Q26 18 50 18Q74 18 73 44Q68 30 50 31Q32 30 27 44Z" fill="#2B211C" ${L}/>`,
    face: `<path d="M31 54Q34 72 50 73Q66 72 69 54Q62 60 50 58Q38 60 31 54Z" fill="#2B211C"/>`, body: `<path d="M38 80Q50 92 62 80" fill="none" ${L1}/>` },
  // уважаемый Гиорги: седая борода, шляпа, галстук
  giorgi: { skin: '#EFC49C', hair: '#B9B4AC', cloth: '#5A6B7E', dark: '#33414F',
    back: `<path d="M30 52Q30 84 50 86Q70 84 70 52Z" fill="#D8D4CC" ${L}/>`,
    front: `<path d="M28 42Q30 24 50 24Q70 24 72 42" fill="#B9B4AC" ${L}/><ellipse cx="50" cy="33" rx="34" ry="6.5" fill="#4A3426" ${L}/><path d="M31 32Q30 9 42 10Q50 14 58 10Q70 9 69 32Q50 37 31 32Z" fill="#4A3426" ${L}/><path d="M31 28Q50 33 69 28" fill="none" stroke="#D9A35A" stroke-width="4"/>`,
    face: `<path d="M34 57Q42 52 50 57Q58 52 66 57Q63 74 50 76Q37 74 34 57Z" fill="#D8D4CC"/>`,
    body: `<path d="M38 82l12 10 12-10" fill="#fff" ${L1}/><path d="M50 90l-6 8 6 20 6-20z" fill="#B01030" ${L1}/>` },
  // уважаемая Элене: широкая шляпа с цветком, бусы
  elene: { skin: '#F6D2B2', hair: '#7A4B2C', cloth: '#C46A9A', dark: '#8A3A66',
    back: `<path d="M26 40Q18 74 32 78L68 78Q82 74 74 40Z" fill="#7A4B2C" ${L}/>`,
    front: `<path d="M29 46Q32 30 50 30Q68 30 71 46Q60 37 50 38Q38 38 29 46Z" fill="#7A4B2C" ${L}/><ellipse cx="50" cy="30" rx="42" ry="9" fill="#F7EBD6" ${L}/><path d="M32 28Q32 9 50 9Q68 9 68 28Q50 33 32 28Z" fill="#F7EBD6" ${L}/><circle cx="66" cy="24" r="7" fill="#E01A3C" ${L1}/><circle cx="66" cy="24" r="2.5" fill="#F5B820"/>`,
    body: `${[34, 40, 46, 54, 60, 66].map((x, i) => `<circle cx="${x}" cy="${[86, 91, 94, 94, 91, 86][i]}" r="3.2" fill="#fff" ${L1}/>`).join('')}` },
  // повар: высокий колпак, половник
  cook: { skin: '#F1C39A', hair: '#3A2A20', cloth: '#FDFDFB', dark: '#D6D0C4',
    front: `<path d="M29 40Q31 28 50 28Q69 28 71 40" fill="#3A2A20" ${L}/><path d="M32 33L30 18Q20 15 25 6Q32-2 41 4Q50-4 59 4Q68-2 75 6Q80 15 70 18L68 33Q50 38 32 33Z" fill="#fff" ${L}/><path d="M42 30V20M50 31V19M58 30V20" stroke="#C9C2B4" stroke-width="2"/>`,
    face: `<path d="M37 60Q44 54 50 58Q56 54 63 60Q56 64 50 61Q44 64 37 60Z" fill="#3A2A20"/>`,
    body: `<path d="M38 80l12 9 12-9" fill="#E01A3C" ${L1}/><circle cx="42" cy="101" r="2.6" fill="${INK}"/><circle cx="58" cy="101" r="2.6" fill="${INK}"/><circle cx="42" cy="112" r="2.6" fill="${INK}"/><circle cx="58" cy="112" r="2.6" fill="${INK}"/>`,
    tool: `<path d="M86 114L80 70" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M86 114L80 70" stroke="#AEB8C0" stroke-width="3" stroke-linecap="round"/><path d="M68 62a11 9 0 0 0 22 0z" fill="#C6CFD6" ${L}/>` },
  // водитель: кепка, куртка, руль
  driver: { skin: '#E7B488', hair: '#4A3020', cloth: '#6E4A2E', dark: '#432A17',
    front: `<path d="M29 44Q30 28 50 28Q70 28 71 44Q62 36 50 37Q38 36 29 44Z" fill="#4A3020" ${L}/><path d="M27 32Q24 12 50 12Q76 12 73 32Q50 25 27 32Z" fill="#3E5F86" ${L}/><path d="M28 32Q50 23 72 32Q66 40 50 37Q34 40 28 32Z" fill="#24405F" ${L}/>`,
    body: `<path d="M38 80l12 16 12-16" fill="#F5E8CC" ${L1}/>`,
    tool: `<g transform="translate(50 108)"><circle r="17" fill="none" stroke="${INK}" stroke-width="8.5"/><circle r="17" fill="none" stroke="#7B8793" stroke-width="4"/><path d="M-14 0H14M0 0V14" stroke="${INK}" stroke-width="6"/><circle r="5" fill="#F5B820" ${L1}/></g>` },
}

function faceOf(m: Mood): string {
  const eye = (x: number) => m === 'shock' ? `<circle cx="${x}" cy="49" r="5.5" fill="#fff" ${L1}/><circle cx="${x}" cy="49" r="2.2" fill="${INK}"/>`
    : m === 'happy' ? `<path d="M${x - 4} 50q4-6 8 0" fill="none" ${L}/>` : `<ellipse class="yd-blink" cx="${x}" cy="49" rx="2.6" ry="3.3" fill="${INK}"/>`
  const mouth = { calm: `<path d="M44 63q6 4 12 0" fill="none" ${L}/>`, happy: `<path d="M41 60q9 14 18 0z" fill="#8E1128" ${L1}/>`, grump: `<path d="M43 66q7-6 14 0" fill="none" ${L}/>`,
    shock: `<ellipse cx="50" cy="66" rx="4" ry="5.5" fill="#8E1128" ${L1}/>`, silly: `<path d="M42 61q8 7 16 0z" fill="#8E1128" ${L1}/><path d="M46 64q0 11 5 11 5 0 4-11z" fill="#F2788C" ${L1}/>` }[m]
  const brow = m === 'grump' ? `<path d="M34 40l11 4M66 40l-11 4" ${L}/>` : m === 'shock' ? `<path d="M36 39q5-4 9 0M55 39q5-4 9 0" fill="none" ${L1}/>` : ''
  return `${eye(41)}${eye(59)}${brow}<ellipse cx="34" cy="58" rx="4" ry="2.6" fill="#E8737F" opacity=".45"/><ellipse cx="66" cy="58" rx="4" ry="2.6" fill="#E8737F" opacity=".45"/>${mouth}`
}
/** Внутренность бюста без обёртки svg (100×120). */
export function bustInner(who: Who, mood: Mood = 'calm', tool = true): string {
  if (who === 'kids') return `<g transform="translate(-5 32) scale(.68)">${bustInner('boy', mood)}</g><g transform="translate(37 32) scale(.68)">${bustInner('girl', mood)}</g>`
  const k = LOOK[who]
  return `${k.back ?? ''}<path d="M12 122Q12 88 36 80H64Q88 88 88 122Z" fill="${k.cloth}" ${L}/><path d="M74 88Q84 100 85 121H76Q76 100 70 85Z" fill="${k.dark}" opacity=".45"/>
    <path d="M42 68V80Q50 88 58 80V68Z" fill="${k.skin}" ${L1}/>${k.body ?? ''}
    <ellipse cx="50" cy="49" rx="23" ry="26" fill="${k.skin}" ${L}/>${who === 'man' || who === 'giorgi' || who === 'cook' ? k.face ?? '' : ''}${faceOf(mood)}${who === 'man' || who === 'giorgi' || who === 'cook' ? '' : k.face ?? ''}${k.front}${tool ? k.tool ?? '' : ''}`
}
export const bust = (who: Who, mood: Mood = 'calm', cls = '') => `<svg class="yd-bust ${cls}" viewBox="0 -4 100 124" aria-hidden="true">${bustInner(who, mood)}</svg>`

/** Как соседа зовут: основа, конец обращения и ключ записи. pre — вежливое слово перед именем. */
export interface Neighbor { stem: string; end: string; pre?: string; key: string; ru: string; who: string; prop: Prop; gag: string }
export type Prop = 'slipper' | 'plane' | 'pancake' | 'water' | 'ball' | 'flower' | 'horn' | 'sock' | 'hat'
export const NEIGHBORS: Record<Exclude<Who, 'cook' | 'driver'>, Neighbor> = {
  friend: { stem: 'მეგობარ', end: 'ო', key: 'megobaro', ru: 'друга', who: 'друг', prop: 'sock', gag: 'снял наушники и уронил носок' },
  neighbor: { stem: 'მეზობელ', end: 'ო', key: 'mezobelo', ru: 'соседа', who: 'сосед', prop: 'water', gag: 'поливал цветы — и тебя заодно' },
  doctor: { stem: 'ექიმ', end: 'ო', key: 'ekimo', ru: 'врача', who: 'врач', prop: 'plane', gag: 'бросил рецепт самолётиком' },
  teacher: { stem: 'მასწავლებელ', end: 'ო', key: 'mastsavlebelo', ru: 'учителя', who: 'учитель', prop: 'plane', gag: 'вернула самолётик из тетрадки' },
  kids: { stem: 'ბავშვებ', end: 'ო', key: 'bavshvebo', ru: 'детей', who: 'дети', prop: 'ball', gag: 'прислали в ответ мяч' },
  boy: { stem: 'ბიჭ', end: 'ო', key: 'bicho', ru: 'мальчика', who: 'мальчик', prop: 'ball', gag: 'думает, что его зовут играть' },
  man: { stem: 'კაც', end: 'ო', key: 'katso', ru: 'приятеля', who: 'приятель', prop: 'pancake', gag: 'жарил блины, один улетел' },
  grandma: { stem: 'ბებია', end: '', key: 'bebiav', ru: 'бабушку', who: 'бабушка', prop: 'slipper', gag: 'метко бросает тапок' },
  girl: { stem: 'გოგო', end: '', key: 'gogov', ru: 'девочку', who: 'девочка', prop: 'flower', gag: 'кинула цветок и спряталась' },
  giorgi: { stem: 'გიორგი', end: '', pre: 'ბატონო', key: 'batonoGiorgi', ru: 'уважаемого Гиорги', who: 'Гиорги', prop: 'hat', gag: 'приподнял шляпу — и упустил её' },
  elene: { stem: 'ელენე', end: '', pre: 'ქალბატონო', key: 'kalbatonoElene', ru: 'уважаемую Элене', who: 'Элене', prop: 'flower', gag: 'уронила цветок со шляпы' },
}
export const PROPS: Record<Prop, string> = {
  slipper: `<path d="M6 30Q4 18 16 18L42 22Q58 24 58 34Q58 42 44 42H16Q8 42 6 30Z" fill="#7E4A9A" ${L}/><path d="M30 21Q46 12 56 28Q46 36 32 34Z" fill="#B77AD0" ${L}/><circle cx="46" cy="24" r="4" fill="#F5B820" ${L1}/>`,
  plane: `<path d="M4 34L60 10 40 52 30 38Z" fill="#fff" ${L}/><path d="M60 10L30 38 28 54 36 44" fill="#D5E4EE" ${L}/>`,
  pancake: `<ellipse cx="32" cy="34" rx="28" ry="15" fill="#C67A2A" ${L}/><ellipse cx="32" cy="30" rx="28" ry="15" fill="#F0B252" ${L}/><path d="M18 28q8-5 14 0M34 34q8 2 12-3" stroke="#C67A2A" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  water: `<path d="M20 8Q34 26 20 34Q6 26 20 8ZM46 16Q58 32 46 40Q34 32 46 16ZM28 36Q38 50 28 56Q18 50 28 36Z" fill="#58B4E8" ${L}/>`,
  ball: `<circle cx="32" cy="32" r="25" fill="#fff" ${L}/><path d="M32 20l11 8-4 13H25l-4-13z" fill="${INK}"/><path d="M32 7v13M56 26l-13 2M46 53l-7-12M18 53l7-12M8 26l13 2" ${L1}/>`,
  flower: `<path d="M32 34V60M32 50q10-8 14-2" fill="none" stroke="#2E8B57" stroke-width="4" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="32" cy="12" rx="8" ry="11" transform="rotate(${a} 32 24)" fill="#F0506C" ${L1}/>`).join('')}<circle cx="32" cy="24" r="7" fill="#F5B820" ${L1}/>`,
  horn: `<path d="M10 28h12L50 12v40L22 38H10z" fill="#F5B820" ${L}/>`,
  sock: `<path d="M20 6H40V34L56 46Q60 58 46 58L24 46Q18 42 20 34Z" fill="#E8792B" ${L}/><path d="M20 14h20M20 22h20" stroke="#fff" stroke-width="4"/>`,
  hat: `<ellipse cx="32" cy="46" rx="29" ry="8" fill="#4A3426" ${L}/><path d="M14 44Q12 14 26 16Q32 20 38 16Q52 14 50 44Q32 50 14 44Z" fill="#4A3426" ${L}/><path d="M14 38Q32 45 50 38" fill="none" stroke="#D9A35A" stroke-width="5"/>`,
}
export const propSvg = (p: Prop) => `<svg viewBox="0 0 64 64" aria-hidden="true">${PROPS[p]}</svg>`
