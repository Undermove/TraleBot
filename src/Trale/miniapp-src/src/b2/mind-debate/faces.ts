// Портреты героев суда 64×64: судья-дедушка, гусь-прокурор в парике, собака-свидетель, голубь, Нино, мама, кот и Бомбора.
import { INK, RAW, art, s } from './things'
import { bomboraHead } from '../../lessonkit/puppets'

const girl = (hair: string, bun = '') => `<path d="M10 56Q4 22 16 12 22 4 32 4t16 8q12 10 6 44H42L40 44H24l-2 12z" fill="${hair}" ${s()}/>${bun}<path d="M18 62q0-14 14-14t14 14z" fill="url(#db-red)" ${s()}/><path d="M17 30Q17 12 32 12t15 18q0 18-15 18T17 30z" fill="#F6CBA8" ${s()}/><path d="M16 28Q18 10 32 10t16 18Q40 18 32 19 24 18 16 28z" fill="${hair}"/><circle cx="26" cy="32" r="2.200" fill="${INK}"/><circle cx="38" cy="32" r="2.200" fill="${INK}"/><path d="M26 40q6 5 12 0" ${s(2)}/>`
const WIG = `<path d="M10 20q-3-12 9-14 13-6 26 0 12 2 9 14 4 5 0 9 3 6-3 8-7 2-7-5-3-10-12-10t-12 10q0 7-7 5-6-2-3-8-4-4 0-9z" fill="#F4F0E4" ${s()}/><path d="M14 20q4 4 8 0M42 20q4 4 8 0M22 12q5 4 10 0 5 4 10 0" ${s(1.4)}/>`
export const FACE = {
  judge: art('judge', `<path d="M10 62q2-14 22-14t22 14z" fill="#4A3A60" ${s()}/><path d="M12 32Q10 8 32 8t20 24q0 20-20 20T12 32z" fill="#F0C39C" ${s()}/><path d="M9 26q-4-6 3-11 3-9 12-7-9 5-9 20zM55 26q4-6-3-11-3-9-12-7 9 5 9 20z" fill="#EDEFF2" ${s(1.5)}/><path d="M32 40q-8-5-15 3-3 5-8 4 5 8 14 6 6-1 9-6 3 5 9 6 9 2 14-6-5 1-8-4-7-8-15-3z" fill="#EDEFF2" ${s(1.5)}/><path d="M18 24q5-4 9 0M37 24q4-4 9 0" ${s(3.4)} /><circle cx="23" cy="30" r="2.600" fill="${INK}"/><circle cx="41" cy="30" r="2.600" fill="${INK}"/><path d="M29 32q-3 6 3 6t3-6" fill="#E9A87C" ${s(1.3)}/>`),
  goose: art('goose', `<path d="M20 62q0-22 5-26h16q6 6 5 26z" fill="#FFFDF6" ${s()}/><ellipse cx="33" cy="29" rx="16" ry="15" fill="#FFFDF6" ${s()}/><path d="M22 34Q4 32 2 40q10 6 24 2z" fill="#F28A1E" ${s()}/><path d="M4 39q10 1 19-1" ${s(1.4)}/><circle cx="27" cy="26" r="2.600" fill="${INK}"/><path d="M22 20l8 3" ${s(2.4)}/><g transform="translate(2 -4) scale(.92)">${WIG}</g>`),
  dog: art('dogface', RAW.dog), cat: art('catface', RAW.cat),
  pigeon: art('pigeon', `<path d="M16 34Q8 48 24 54h18q16-2 19-20-14 2-22-6z" fill="#8E9AC0" ${s()}/><path d="M30 40q14 8 26-2-4 14-20 13z" fill="#6A78A8" ${s(1.4)}/><circle cx="24" cy="20" r="13" fill="#A9B4D4" ${s()}/><path d="M14 30q8 6 20 0l3 8H14z" fill="#7CCB9F"/><path d="M12 19L2 23l10 4z" fill="#F5B820" ${s(1.5)}/><circle cx="20" cy="17" r="3" fill="#fff" ${s(1.3)}/><circle cx="19.500" cy="17" r="1.200" fill="${INK}"/><path d="M28 54v7M38 54v7" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>`),
  nino: art('nino', girl('#3A2412')), mama: art('mama', girl('#8A4A20', `<circle cx="32" cy="6" r="8" fill="#8A4A20" ${s()}/>`)),
  bomb: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" data-art="db-bomb"><g transform="translate(1 0) scale(.31)">${bomboraHead('happy')}</g></svg>`,
}
export { WIG }
