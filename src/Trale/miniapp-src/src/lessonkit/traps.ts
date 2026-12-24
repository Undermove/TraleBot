// Разговор с Нино: ответ верный, кроме одной плитки-ловушки. Без этой проверки разбор пишет «Всё верно» и на ловушку:
// сам он ловит только то, что описано в fix и checks модуля. Как подключить — README.md, «Ловушки в разговоре».
import type { ReviewRules, TalkQ } from './types'
import type { QuestionData } from './data'

/** also — другие верные ответы из этих же плиток, фразой целиком: за них не поправляем. */
export type TrapQuestion = Pick<QuestionData, 'answer' | 'traps'> & { ka?: string; also?: string[] }
type Check = NonNullable<ReviewRules['checks']>[number]
type Ask = Parameters<Check>[4]

/** Слова так, как их видит разбор: без знаков, «არ მესმის» — два слова. */
export const plain = (...parts: string[]): string[] => parts.join(' ').split(/[\s,.!?]+/).filter(Boolean)
const same = (a: string[], b: string[]) => [...a].sort().join(' ') === [...b].sort().join(' ')
const tilesOf = (q: TrapQuestion) => plain(...q.answer, ...(q.traps ?? []))
const rightOf = (q: TrapQuestion) => [plain(...q.answer), ...(q.also ?? []).map((a) => plain(a))]
/** Вопрос, на который отвечали; если разбору его не сказали — все вопросы разговора. */
function asked(questions: TrapQuestion[], ask: Ask): TrapQuestion[] {
  const own = ask ? questions.filter((q) => (q.ka || '') === (ask.ka || '') && same(tilesOf(q), plain(...ask.words))) : []
  return own.length ? own : questions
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
    if (qs.some((q) => rightOf(q).some((r) => same(r, words)))) return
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
  }
}

/** Вопросы для talkGame и для trapCheck разом: плитки — слова ответа и ловушки. Без ka — просьба по-русски («Скажи: …»).
 *  also: верный ответ целиком → другие верные ответы из этих же плиток. */
export function talkQs(questions: QuestionData[], also: Record<string, string[]> = {}): (TalkQ & TrapQuestion)[] {
  return questions.map((q) => ({ q: q.ru, ...(q.ka ? { ka: q.ka, audio: q.audio } : { ru: q.ru }), answer: q.answer, traps: q.traps ?? [],
    also: also[q.answer.join(' ')] ?? [], words: [...q.answer, ...(q.traps ?? [])] }))
}

/** Правила разговора: правила модуля + ловушки + полные ответы («მობრძანდით» — уже ответ, хоть и одно слово). */
export function talkRules(rules: ReviewRules, questions: TrapQuestion[], { fine }: { fine?: string[] } = {}): ReviewRules {
  return { ...rules, checks: [...(rules.checks ?? []), trapCheck(questions, { fine, ru: rules.ru })],
    whole: (words, ask) => asked(questions, ask).some((q) => rightOf(q).some((r) => r.join(' ') === words.join(' '))) }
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
