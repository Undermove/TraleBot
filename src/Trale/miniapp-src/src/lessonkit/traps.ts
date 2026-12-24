// Разговор с Нино: ответ верный, кроме одной плитки-ловушки. Без этой проверки разбор пишет «Всё верно» и на ловушку:
// сам он ловит только то, что описано в fix и checks модуля. Как подключить — README.md, «Ловушки в разговоре».
import type { ReviewRules } from './types'
import type { QuestionData } from './data'

export type TrapQuestion = Pick<QuestionData, 'answer' | 'traps'> & { ka?: string }
type Check = NonNullable<ReviewRules['checks']>[number]

/** Проверка для rules.checks (ставь последней). fine — ловушки, с которыми ответ тоже верный: за них не поправляем. */
export function trapCheck(questions: TrapQuestion[], { fine = [] }: { fine?: string[] } = {}): Check {
  return (words, out, fixes) => {
    // свои проверки модуля объясняют лучше — если они уже поправили фразу, молчим
    if (fixes.length) return
    for (const q of questions) {
      const extra = words.filter((w) => !q.answer.includes(w)), lost = q.answer.filter((w) => !words.includes(w))
      if (words.length !== q.answer.length || extra.length !== 1 || lost.length !== 1) continue
      const [bad] = extra, [good] = lost
      if (!(q.traps ?? []).includes(bad) || fine.includes(bad)) continue
      out[words.indexOf(bad)] = `<s>${bad}</s> <ins>${good}</ins>`
      fixes.push(q.ka ? `На вопрос <b lang="ka">${q.ka}</b> здесь ответь <b lang="ka">${good}</b>` : `Здесь нужно <b lang="ka">${good}</b>`)
      return
    }
  }
}

/** Перевод слов чужих вопросов для rules.ru. table: ключ записи вопроса → переводы по порядку: слова ответа, потом ловушки. */
export function questionRu(questions: QuestionData[], table: Record<string, string[]>): Record<string, string> {
  return Object.fromEntries(questions.flatMap((q) => [...q.answer, ...(q.traps ?? [])]
    .map((w, i) => [w, table[q.audio ?? '']?.[i]] as [string, string | undefined])).filter((x): x is [string, string] => !!x[1]))
}
