// @vitest-environment jsdom
// Поправка за ловушку в разговоре с Нино: про тот вопрос, на который отвечали, и про ту ошибку, которую сделали.
import { describe, expect, it } from 'vitest'
import { createKit, talkQs, talkRules } from '.'

const QS = talkQs([
  { ka: 'რა გიყვარდა?', ru: 'что ты любил?', answer: ['ზღვა', 'მიყვარდა'], traps: ['უყვარდა'] },
  { ka: 'როგორ ხარ?', ru: 'как ты?', answer: ['კარგად', 'ვარ'], traps: ['ცუდად', 'ხარ'] },
  { ka: '', ru: 'Пригласи войти', answer: ['მობრძანდით'], traps: ['ამოდი'] },
], { 'კარგად ვარ': ['ცუდად ვარ'] })
const RULES = talkRules({
  verbs: ['მიყვარდა'], ru: { 'ზღვა': 'море', 'მიყვარდა': 'я любил', 'უყვარდა': 'он любил', 'კარგად': 'хорошо', 'ვარ': 'я есть', 'ცუდად': 'плохо', 'ხარ': 'ты есть' },
  fix: { 'ხარ': ['ვარ', 'Про себя — ვარ', 'me'] },
}, QS)
const see = (text: string, qs = QS) => createKit({ module: 'traps-test', words: {} }).review(text, RULES, qs).slice(1).map((c) => ({ cls: c.className, text: c.textContent ?? '' }))

describe('ловушки в разговоре', () => {
  it('поправка называет вопрос и перевод обоих слов', () => {
    const [a] = see('ზღვა უყვარდა. კარგად ვარ. მობრძანდით')
    expect(a.cls).toContain('fix')
    for (const x of ['რა გიყვარდა?', '«он любил»', '«я любил»']) expect(a.text).toContain(x)
  })
  it('верный ответ из одного слова и без слова-действия принят, другой верный — тоже', () => {
    expect(see('ზღვა მიყვარდა. ცუდად ვარ. მობრძანდით').map((c) => c.cls)).toEqual(['rv ok', 'rv ok', 'rv ok'])
  })
  it('проверка модуля говорит сама, если её поправка верна; иначе — не хватает другого слова', () => {
    expect(see('კარგად ხარ', [QS[1]])[0].text).toContain('Про себя')
    const [c] = see('ხარ ვარ', [QS[1]])
    expect(c.text).not.toContain('Про себя'); expect(c.text).toContain('«хорошо»')
  })
  it('ловушка чужого вопроса здесь не ловушка', () => {
    expect(see('ცუდად ვარ', [QS[0]])[0].text).not.toContain('კარგად')
  })
})
