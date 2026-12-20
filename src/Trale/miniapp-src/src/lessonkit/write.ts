// @ts-nocheck — «Пишу сам» (writeLevel, план B1, раздел 4.2). Подписи — в types.ts.
// Ученик пишет 2–5 своих предложений по теме урока на грузинской клавиатуре (keyboard.ts); каждое разбирают
// правила review() из talk.ts (без ИИ), а чек-лист «что обязано быть» загорается по ходу.
// Экран: сверху вопрос Нино (звук, перевод по нажатию) и картинки темы; посередине — листок с написанным
// (листается внутри и не выталкивает клавиатуру); внизу — строка набора, банк слов (по желанию) и клавиатура.
// Меньше min предложений или незакрытый чек-лист — урок предлагает «ещё одно предложение?», но не держит.
// Для автоигрока: data-want на корне — JSON готовых предложений из rules.sample (они закрывают чек-лист).
import { kbd } from './keyboard'
import './write.css'

/** Строка чек-листа: проверка по словам всех предложений вместе. Условия внутри строки — все сразу. */
export interface CheckDef {
  label: string
  /** Есть хотя бы одно из слов. */
  hasAny?: string[]
  /** Есть слово с таким концом (хвост длиннее самого слова не считается). */
  endsWith?: string[]
  /** Есть одна из этих форм (выписаны из verbs.json в данные модуля). */
  forms?: string[]
  /** Сколько разных слов должно подойти (по умолчанию 1): «две формы с хвостом დი». */
  count?: number
}

const clean = (w: string) => w.replace(/[.,!?;:«»"“”—–()…]/g, '')
export const wordsOf = (text: string) => text.split(/\s+/).map(clean).filter(Boolean)
/** Сколько разных слов текста подходит под строку чек-листа. */
export function matchCount(words: string[], c: CheckDef): number {
  const hit = new Set<string>()
  for (const w of words) {
    const a = !c.hasAny || c.hasAny.includes(w)
    const b = !c.endsWith || c.endsWith.some(e => w.length > e.length && w.endsWith(e))
    const f = !c.forms || c.forms.includes(w)
    if (a && b && f && (c.hasAny || c.endsWith || c.forms)) hit.add(w)
  }
  return hit.size
}
/** Чек-лист по всем предложениям: для каждой строки — закрыта ли она. */
export function checkWrite(sentences: string[], need: CheckDef[]): boolean[] {
  const words = sentences.flatMap(wordsOf)
  return need.map(c => matchCount(words, c) >= (c.count ?? 1))
}

const KEY = (m: string) => `lk_written_${m}`
/** Что ученик написал в модуле (по урокам, до 5 предложений на урок) — хранится на устройстве. */
export function writtenOf(module: string): Record<string, string[]> { try { return JSON.parse(localStorage.getItem(KEY(module)) ?? '{}') } catch { return {} } }

export function installWrite(k) {
  const { $, fx, haptic, later, tip, untip, fill, shake, speaker, IC, review, cyr, confetti } = k

  function writeLevel(stage, o, done) {
    const { topic = '', ask, pics = [], min = 3, need = [], rules = {}, bank, fold = false, lbl, max = 5 } = o
    fill(stage)
    const sample = rules.sample ?? []
    const root = $(`<div class="lk-write"></div>`)
    root.dataset.want = JSON.stringify(sample)
    stage.replaceChildren(root)
    if (lbl) root.append($(`<div class="round">${lbl()}</div>`))
    // вопрос Нино: звучит, перевод — по нажатию на облачко
    const sp = speaker(0)
    // ask — ключ слова или фразы модуля (звук и перевод берутся из данных) либо { ka, ru, a }
    const w = typeof ask === 'string' ? (() => { try { return k.W(ask) } catch { return null } })() : null
    const askKa = w?.ka ?? (typeof ask === 'string' ? ask : ask.ka)
    const askRu = w?.ru ?? (typeof ask === 'string' ? topic : ask.ru ?? topic)
    const askA = w ? ask : typeof ask === 'string' ? null : ask.a ?? null
    sp.set(askKa, '', askA)
    sp.el.classList.add('lk-w-ask')
    const bub = sp.el.querySelector('.sbub')
    bub.insertAdjacentHTML('beforeend', `<button type="button" class="lk-w-peek">перевести</button>`)
    bub.querySelector('.lk-w-peek').onclick = e => { fx.pick(); sp.ru(askRu); e.currentTarget.remove() }
    const top = $(`<div class="lk-w-top"></div>`)
    top.append(sp.el)
    if (pics.length) top.append($(`<div class="lk-w-pics">${pics.map(p => `<span class="lk-w-pic">${p.startsWith('<') ? p : IC(p)}</span>`).join('')}</div>`))
    // чек-лист кружками
    const checks = $(`<div class="lk-w-checks">${need.map(c => `<span class="lk-w-chk"><i></i>${c.label}</span>`).join('')}</div>`)
    const sheet = $(`<div class="lk-w-sheet" aria-live="polite"><div class="lk-w-empty">Напиши ${min > 1 ? `${min} предложения` : 'предложение'}: ${topic || 'о себе'}</div></div>`)
    const line = $(`<div class="lk-w-line"><div class="lk-w-field" lang="ka" aria-label="Набранное предложение"><span class="lk-w-txt"></span><i class="lk-w-caret"></i></div><button type="button" class="lk-w-send" aria-label="Добавить предложение" disabled><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 12l15-7-6 15-2-6z" fill="currentColor"/></svg></button></div>`)
    const foot = $(`<div class="lk-w-foot"><span class="lk-w-count">0 из ${min}</span><button type="button" class="cta lk-w-done" disabled>Готово</button></div>`)
    root.append(top, checks, sheet, foot, line)
    let hinted = false
    if (bank?.length) {
      const b = $(`<div class="lk-w-bank${fold ? ' fold' : ''}">${fold ? '<button type="button" class="lk-w-open">Слова</button>' : ''}<div class="lk-w-tiles">${bank.map(w => `<button type="button" class="chip lk-w-tile" data-w="${w}"><b lang="ka">${w}</b><span class="tr">${cyr(w)}</span></button>`).join('')}</div></div>`)
      root.append(b)
      b.querySelector('.lk-w-open')?.addEventListener('click', () => { fx.pick(); hinted = true; b.classList.remove('fold'); b.querySelector('.lk-w-open').remove() })
      b.querySelectorAll('.lk-w-tile').forEach(t => t.onclick = () => { pad.insert(t.dataset.w); fx.drop() })
    }
    const txt = line.querySelector('.lk-w-txt'), send = line.querySelector('.lk-w-send')
    const pad = kbd(root, {
      max: 90, tick: () => fx.tick(), onDone: () => add(),
      onChange: v => { txt.textContent = v; send.disabled = wordsOf(v).length < 1; line.classList.remove('short') },
    })
    k.onReset(() => pad.destroy())
    const written: string[] = []
    const countEl = foot.querySelector('.lk-w-count'), doneBtn = foot.querySelector('.lk-w-done')
    const state = () => {
      const ok = checkWrite(written, need)
      checks.querySelectorAll('.lk-w-chk').forEach((c, j) => { if (ok[j] && !c.classList.contains('on')) { c.classList.add('on'); fx.ok(); k.burst?.(c, 8) } })
      countEl.textContent = `${written.length} из ${min}`
      doneBtn.disabled = !written.length
      doneBtn.classList.toggle('ready', written.length >= min && ok.every(Boolean))
      return ok
    }
    function add() {
      const v = pad.value().trim().replace(/[.!?]+$/, '')
      if (!v) return
      if (wordsOf(v).length < 2) { line.classList.add('short'); shake(line); tip(line, 'Предложение — хотя бы из двух слов', 'above'); return }
      if (written.length >= max) { tip(doneBtn, `Хватит и ${max} — жми «Готово»`, 'above'); return }
      untip()
      written.push(v); pad.set('')
      sheet.querySelector('.lk-w-empty')?.remove()
      // разбор этого предложения: первая карточка review — общий итог, вторая — само предложение
      const card = review(v, { ...rules, soft: rules.soft ?? true })[1]
      card.classList.add('lk-w-rv')
      sheet.append(card); sheet.scrollTo?.({ top: sheet.scrollHeight, behavior: 'smooth' })
      haptic(card.classList.contains('fix') ? 'soft' : 'pop')
      state()
    }
    send.onclick = () => { fx.pick(); add() }
    doneBtn.onclick = () => {
      fx.pick()
      const ok = state()
      if (written.length < min || !ok.every(Boolean)) {
        // не держим: предлагаем ещё одно предложение, но можно идти дальше
        if (root.querySelector('.lk-w-more')) return
        const m = $(`<div class="lk-w-more"><span>Ещё одно предложение? ${written.length < min ? `Задание — ${min}.` : 'Чек-лист закрыт не весь.'}</span><div><button type="button" class="cta ghost">Допишу</button><button type="button" class="cta lk-w-go">Дальше</button></div></div>`)
        root.append(m)
        m.querySelector('.ghost').onclick = () => { fx.pick(); m.remove() }
        m.querySelector('.lk-w-go').onclick = () => { fx.pick(); m.remove(); finish(ok) }
        return
      }
      finish(ok)
    }
    function finish(ok) {
      untip(); pad.disable(true)
      try { const all = writtenOf(k.id); all[String(k.lessonNo?.() ?? 0)] = written.slice(0, max); localStorage.setItem(KEY(k.id), JSON.stringify(all)) } catch { /* нет хранилища */ }
      const good = [...sheet.querySelectorAll('.rv.ok')].length
      // листок складывается в конверт и улетает Нино
      const env = $(`<div class="lk-w-env" aria-hidden="true"><svg viewBox="0 0 120 84"><rect x="4" y="10" width="112" height="70" rx="8" fill="#FFFDF4" stroke="#15100A" stroke-width="3"/><path d="M6 14l54 36 54-36" fill="none" stroke="#15100A" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="52" r="9" fill="#E01A3C" stroke="#15100A" stroke-width="2.5"/></svg></div>`)
      sheet.classList.add('fold'); root.append(env)
      fx.win(); confetti?.()
      const card = $(`<div class="card end lk-w-end"><b>${written.length} из ${Math.max(min, written.length)} предложений</b><span>без ошибок по правилам: ${good}${need.length ? ` · чек-лист ${ok.filter(Boolean).length} из ${need.length}` : ''}${hinted ? ' · со словами' : ''}</span><button type="button" class="cta" id="lk-w-next" data-go="1">Дальше</button></div>`)
      later(() => { root.append(card); card.querySelector('button').onclick = () => { fx.pick(); done() } }, 1100)
    }
    state()
    later(() => { if (!written.length && root.isConnected) tip(line, 'Набирай на грузинской клавиатуре. Разбор — сразу после каждого предложения', 'above') }, 700)
  }

  return { writeLevel }
}
