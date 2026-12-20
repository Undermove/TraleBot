// Грузинская клавиатура для уроков-игр (план B1, раздел 4.1): копия components/GeorgianKeyboard.tsx на DOM, без React.
// Те же ряды, редкие буквы отдельным рядом, стирание, пробел и «готово». Только грузинские буквы: латиница не набирается.
// Высота — 4 ряда по --lk-kh (до 44 px, на низком экране меньше): на 360×560 вся клавиатура около 170 px.
// Для автоигрока у каждой клавиши data-k (буква, ' ' — пробел, '⌫' — стереть, '⏎' — готово).

export const ROW1 = ['ქ', 'წ', 'ე', 'რ', 'ტ', 'ყ', 'უ', 'ი', 'ო', 'პ']
export const ROW2 = ['ა', 'ს', 'დ', 'ფ', 'გ', 'ჰ', 'ჯ', 'კ', 'ლ', 'ჩ']
export const ROW3 = ['ზ', 'შ', 'ხ', 'ც', 'ვ', 'ბ', 'ნ', 'მ']
export const ROW4_RARE = ['თ', 'ჟ', 'ღ', 'ძ', 'ჭ']
/** Все буквы клавиатуры: по ним проверяется, что ответ набран по-грузински. */
export const KA_LETTERS = new Set([...ROW1, ...ROW2, ...ROW3, ...ROW4_RARE])

export interface KbdOpts {
  value?: string
  onChange?: (value: string) => void
  /** «Готово» (⏎): отдаёт набранное. Без него клавиши «готово» нет. */
  onDone?: (value: string) => void
  /** Предел длины в символах. */
  max?: number
  /** Подпись клавиши «готово». */
  doneLabel?: string
  /** Щелчок клавиши (звук и отдача) — набор передаёт свой fx. */
  tick?: () => void
}
export interface KbdApi {
  el: HTMLElement
  value(): string
  set(v: string): void
  /** Вставить слово целиком (банк слов): пробел перед ним ставится сам. */
  insert(word: string): void
  disable(on: boolean): void
  destroy(): void
}

const BACKSPACE = `<svg width="20" height="15" viewBox="0 0 18 14" fill="none" aria-hidden="true"><path d="M7 1H16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7L1 7z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 5L14 9M14 5L10 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`
const ENTER = `<svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true"><path d="M17 2v6a3 3 0 0 1-3 3H4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M7.5 7L3.5 11l4 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`

/** Клавиатура в host. Ввод — касанием (pointerdown, без задержки и без системной клавиатуры). */
export function kbd(host: HTMLElement, o: KbdOpts = {}): KbdApi {
  let value = o.value ?? ''
  let off = false
  const el = document.createElement('div')
  el.className = 'lk-kbd'
  el.setAttribute('role', 'group')
  el.setAttribute('aria-label', 'Грузинская клавиатура')
  const key = (k: string, cls = '', html = k, label = '') => `<button type="button" class="lk-key ${cls}" data-k="${k}"${label ? ` aria-label="${label}"` : ''}${cls ? '' : ' lang="ka"'}>${html}</button>`
  el.innerHTML =
    `<div class="lk-krow">${ROW1.map((k) => key(k)).join('')}</div>` +
    `<div class="lk-krow">${ROW2.map((k) => key(k)).join('')}</div>` +
    `<div class="lk-krow">${ROW3.map((k) => key(k)).join('')}${key('⌫', 'lk-kfn lk-kback', BACKSPACE, 'Стереть')}</div>` +
    `<div class="lk-krow">${ROW4_RARE.map((k) => key(k)).join('').replace(/class="lk-key /g, 'class="lk-key lk-krare ')}${key(' ', 'lk-kfn lk-kspace', 'пробел', 'Пробел')}${o.onDone ? key('⏎', 'lk-kfn lk-kdone', `${ENTER}<span>${o.doneLabel ?? 'готово'}</span>`, o.doneLabel ?? 'Готово') : ''}</div>`
  const emit = () => o.onChange?.(value)
  const press = (k: string) => {
    if (off) return
    if (k === '⌫') value = [...value].slice(0, -1).join('')
    else if (k === '⏎') { o.onDone?.(value); return }
    else if (k === ' ') { if (value && !value.endsWith(' ')) value += ' ' }
    else if (!o.max || [...value].length < o.max) value += k
    o.tick?.()
    emit()
  }
  // стирание с удержанием: держишь — стирает дальше
  let hold: ReturnType<typeof setTimeout> | null = null
  const stopHold = () => { if (hold) { clearTimeout(hold); hold = null } }
  const onDown = (e: PointerEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.lk-key')
    if (!b) return
    e.preventDefault()
    b.classList.add('on')
    const k = b.dataset.k!
    press(k)
    if (k === '⌫') { const again = (ms: number) => { hold = setTimeout(() => { press('⌫'); again(70) }, ms) }; again(420) }
  }
  const onUp = () => { stopHold(); el.querySelectorAll('.lk-key.on').forEach((b) => b.classList.remove('on')) }
  // клик без указателя (клавиатура компьютера, Enter на кнопке, тесты через dispatchEvent) — тоже ввод
  const onClick = (e: MouseEvent) => {
    if ((e as PointerEvent).pointerType || e.detail > 0) return
    const b = (e.target as HTMLElement).closest<HTMLElement>('.lk-key'); if (b) press(b.dataset.k!)
  }
  el.addEventListener('pointerdown', onDown)
  el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp); el.addEventListener('pointerleave', onUp)
  el.addEventListener('click', onClick)
  // набор с физической клавиатуры: только грузинские буквы, пробел, стирание и Enter
  const onKey = (e: KeyboardEvent) => {
    if (off || !el.isConnected) return
    if (e.key === 'Backspace') press('⌫')
    else if (e.key === 'Enter' && o.onDone) press('⏎')
    else if (e.key === ' ') press(' ')
    else if (KA_LETTERS.has(e.key)) press(e.key)
    else return
    e.preventDefault()
  }
  document.addEventListener('keydown', onKey)
  host.append(el)
  return {
    el,
    value: () => value,
    set(v) { value = v; emit() },
    insert(word) { if (off) return; value = value && !value.endsWith(' ') ? `${value} ${word}` : value + word; o.tick?.(); emit() },
    disable(on) { off = on; el.classList.toggle('off', on) },
    destroy() { stopHold(); document.removeEventListener('keydown', onKey); el.remove() },
  }
}
