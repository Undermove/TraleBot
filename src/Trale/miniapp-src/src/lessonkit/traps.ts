// Разговор с Нино: ответ верный, кроме одной плитки-ловушки. Без этой проверки разбор пишет «Всё верно» и на ловушку:
// сам он ловит только то, что описано в fix и checks модуля. Как подключить — README.md, «Ловушки в разговоре».
import type { ReviewRules, TalkQ } from './types'
import type { QuestionData } from './data'
import { FITS } from './talkFits'

/** also — другие верные ответы из этих же плиток, фразой целиком: за них не поправляем, их же показываем образцом.
 *  fits — тоже подходит, но образцом не берём (общие для модулей — talkFits.ts). */
export type TrapQuestion = Pick<QuestionData, 'answer' | 'traps'> & { ka?: string; also?: string[]; fits?: string[] }
type Check = NonNullable<ReviewRules['checks']>[number]
type Ask = Parameters<Check>[4]

/** Слова так, как их видит разбор: без знаков, «არ მესმის» — два слова. */
export const plain = (...parts: string[]): string[] => parts.join(' ').split(/[\s,.!?]+/).filter(Boolean)
const same = (a: string[], b: string[]) => [...a].sort().join(' ') === [...b].sort().join(' ')
const tilesOf = (q: TrapQuestion) => plain(...q.answer, ...(q.traps ?? []))
const rightOf = (q: TrapQuestion) => [plain(...q.answer), ...(q.also ?? []).map((a) => plain(a))]
/** Ответы с ловушкой, которые всё равно подходят: за них не поправляем. */
export const fitsOf = (q: TrapQuestion) => [...(q.fits ?? []), ...(FITS[plain(...q.answer).join(' ')] ?? [])].map((a) => plain(a))
/** Без этого слова ответ говорит обратное: «ещё пробовал» вместо «ещё не пробовал». */
const NOT = ['არ', 'ვერ', 'ნუ', 'აღარ', 'არასდროს']
/** Плитки b, которых не хватает в a (с учётом повторов). */
const minus = (b: string[], a: string[]) => { const left = [...a]; return b.filter((w) => { const i = left.indexOf(w); if (i >= 0) left.splice(i, 1); return i < 0 }) }
/** Вопрос, на который отвечали; если разбору его не сказали — все вопросы разговора. */
function asked(questions: TrapQuestion[], ask: Ask): TrapQuestion[] {
  const own = ownOf(questions, ask)
  return own.length ? own : questions
}
function ownOf(questions: TrapQuestion[], ask: Ask): TrapQuestion[] {
  return ask ? questions.filter((q) => (q.ka || '') === (ask.ka || '') && same(tilesOf(q), plain(...ask.words))) : []
}

/** Проверка для rules.checks (ставь последней). fine — ловушки, с которыми ответ тоже верный, где бы они ни стояли.
 *  ru — перевод слов: с ним поправка говорит, что значит поставленное слово и что нужно. */
export function trapCheck(questions: TrapQuestion[], { fine = [], ru = {} }: { fine?: string[]; ru?: Record<string, string> } = {}): Check {
  const b = (w: string) => `<b lang="ka">${w}</b>`
  return (words, out, fixes, _topics, ask) => {
    const qs = asked(questions, ask)
    // свои проверки модуля объясняют лучше — если с их поправкой вышел верный ответ, молчим
    const fixed = plain(...out.map((o) => o.replace(/<s>.*?<\/s>/g, '').replace(/<[^>]+>/g, '')))
    if (fixes.length && !(out.join() !== words.join() && qs.every((q) => rightOf(q).every((r) => !same(r, fixed))))) return
    if (qs.some((q) => [...rightOf(q), ...fitsOf(q)].some((r) => same(r, words)))) return
    for (const q of qs) for (const right of rightOf(q)) {
      const extra = words.filter((w) => !right.includes(w)), lost = right.filter((w) => !words.includes(w))
      if (words.length !== right.length || extra.length !== 1 || lost.length !== 1) continue
      const [bad] = extra, [good] = lost
      if (!tilesOf(q).includes(bad) || fine.includes(bad)) continue
      words.forEach((w, i) => { out[i] = w }); fixes.length = 0
      out[words.indexOf(bad)] = `<s>${bad}</s> <ins>${good}</ins>`
      const on = !q.ka ? 'Здесь' : `${q.ka.endsWith('?') ? 'На вопрос' : 'После'} ${b(q.ka)}`, was = ru[bad]?.replace(/[?!.]+$/, ''), need = ru[good]?.replace(/[?!.]+$/, '')
      fixes.push(!was || !need ? (q.ka ? `${on} здесь ответь ${b(good)}` : `${on} нужно ${b(good)}`)
        : was === need ? `Слово то же, но форма другая: здесь ${b(good)}`
          : `${b(bad)} — «${was}». ${on} нужно ${b(good)} — «${need}»`)
      return
    }
    // дальше — лишняя ловушка, две сразу и потерянное «не»: только если знаем вопрос и ответ собран из его плиток
    const own = ownOf(questions, ask), q = own[0]
    if (!q || minus(words, own.flatMap(tilesOf)).length) return
    const rights = own.flatMap(rightOf), tiles = own.flatMap((x) => plain(...(x.traps ?? []))), traps = tiles.filter((w) => !fine.includes(w))
    const say = (w: string) => { const r = ru[w]?.replace(/[?!.]+$/, ''); return r ? `${b(w)} — «${r}»` : b(w) }
    const strike = (bad: string[]) => { const left = [...bad]; words.forEach((w, i) => { const k = left.indexOf(w); if (k >= 0) left.splice(k, 1); out[i] = k >= 0 ? `<s>${w}</s>` : w }) }
    // верный ответ целиком и ловушка в придачу
    const full = rights.find((r) => !minus(r, words).length && minus(words, r).every((w) => tiles.includes(w)))
    if (full) {
      const bad = minus(words, full).filter((w) => traps.includes(w))
      if (!bad.length) return
      strike(bad); fixes.length = 0; fixes.push(`${[...new Set(bad)].map(say).join(', ')}: здесь лишнее`)
      return
    }
    // ловушек несколько или не хватает чего-то ещё: зачёркиваем их и показываем верный ответ целиком
    const near = [...rights].sort((x, y) => minus(x, words).length - minus(y, words).length)[0]
    const bad = words.filter((w) => traps.includes(w) && !rights.some((r) => r.includes(w)))
    if (bad.length && words.length > 1) {
      strike(bad); fixes.length = 0; fixes.push(`${[...new Set(bad)].map(say).join(', ')}: здесь не подходит. Целиком: ${b(near.join(' '))}`)
      return
    }
    const lost = minus(near, words)
    if (words.length > 1 && lost.length === 1 && NOT.includes(lost[0]) && !minus(words, near).length) {
      fixes.push(`Потерялось ${say(lost[0])}, и вышло наоборот. Целиком: ${b(near.join(' '))}`)
    }
  }
}

/** Вопросы для talkGame и для trapCheck разом: плитки — слова ответа и ловушки. Без ka — просьба по-русски («Скажи: …»).
 *  also: верный ответ целиком → другие верные ответы из этих же плиток; fits: → что ещё подходит, но образцом не годится. */
export function talkQs(questions: QuestionData[], also: Record<string, string[]> = {}, fits: Record<string, string[]> = {}): (TalkQ & TrapQuestion)[] {
  return questions.map((q) => ({ q: q.ru, ...(q.ka ? { ka: q.ka, audio: q.audio } : { ru: q.ru }), answer: q.answer, traps: q.traps ?? [],
    also: also[q.answer.join(' ')] ?? [], fits: fits[q.answer.join(' ')] ?? [], words: [...q.answer, ...(q.traps ?? [])] }))
}

/** Правила разговора: правила модуля + ловушки + полные ответы («მობრძანდით» — уже ответ, хоть и одно слово). */
export function talkRules(rules: ReviewRules, questions: TrapQuestion[], { fine }: { fine?: string[] } = {}): ReviewRules {
  return { ...rules, checks: [...(rules.checks ?? []), trapCheck(questions, { fine, ru: rules.ru })],
    whole: (words, ask) => asked(questions, ask).some((q) => rightOf(q).some((r) => r.join(' ') === words.join(' ')) || fitsOf(q).some((r) => same(r, words))) }
}

/** Проверка «фраза целиком» — ставь после trapCheck: ответ не совпал ни с одним верным — показываем верный.
 *  hint — приписка к нему: получает слова ученика и верную фразу. */
export function wholePhrase(questions: TrapQuestion[], hint: (words: string[], right: string) => string = () => ''): Check {
  return (words, _out, fixes, _topics, ask) => {
    const expect = asked(questions, ask).map((q) => plain(...q.answer))
    if (fixes.length || expect.some((e) => e.join(' ') === words.join(' '))) return
    const near = (e: string[]) => e.filter((w) => words.includes(w)).length
    const best = [...expect].sort((x, y) => near(y) - near(x))[0].join(' ')
    fixes.push(`Целиком: <b lang="ka">${best}</b>${hint(words, best)}`)
  }
}

/** Перевод слов чужих вопросов для rules.ru. table: ключ записи вопроса → переводы по порядку: слова ответа, потом ловушки. */
export function questionRu(questions: QuestionData[], table: Record<string, string[]>): Record<string, string> {
  return Object.fromEntries(questions.flatMap((q) => [...q.answer, ...(q.traps ?? [])]
    .map((w, i) => [w, table[q.audio ?? '']?.[i]] as [string, string | undefined])).filter((x): x is [string, string] => !!x[1]))
}
