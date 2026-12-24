// @ts-nocheck — финал-разговор перенесён из city/engine.ts; правила разбора передаёт модуль. Подписи — в types.ts.
import { kbd as makeKbd } from './keyboard'
/* Финал модуля (урок 15): Нино спрашивает, ученик отвечает плитками (с ловушками) или пишет сам; в конце —
   разбор по одной фразе и диплом «Теперь умею». Без «жизней»: ошибки видны только в разборе. */

/** Верных ответов нет: ни «0 из 5», ни похвалы. */
const ZERO = 'Посмотри, как ответить, и попробуй ещё раз.'

export function installTalk(k) {
  const { $, shuffle, cyr, fx, haptic, later, tip, untip, unghost, ghost, draggable, liveChat, fill, tone, runGame, bankEl, countUp, confetti } = k
  const say = key => k.say(key)

  /** Каркас разбора: исправления по словарю FIX модуля + его тематические проверки. */
  // soft (B1): незнакомое слово (нет ни в ru, ни в fix) не ругаем — пишем «это слово я не знаю — проверь сам», балл не снимаем
  function review(text, { fix = {}, ru: RU = {}, verbs = [], topics: TOPIC = {}, checks = [], praise = 'Всё получилось.', verbsHint, soft = false, whole } = {}, qs = []) {
    const sentences = text.split(/[.!?\n]+/).map(s => s.trim()).filter(Boolean)
    if (!sentences.length) return [$(`<div class="coach">Ответов нет — вернись и собери хотя бы одну фразу.</div>`)]
    const cards = [], topics = new Set(); let good = 0
    for (const [n, s] of sentences.entries()) {
      const words = s.split(/[\s,]+/).filter(Boolean), fixes = [], out = [], ru = []
      // на какой вопрос отвечали: знаем, если фраз столько же, сколько вопросов
      const ask = qs.length === sentences.length ? qs[n] : undefined, full = !!whole?.(words, ask)
      const verb = words.find(w => verbs.includes(w))
      for (const w of words) {
        if (fix[w] && !full) { const [to, why, t] = fix[w]; out.push(`<s>${w}</s> <ins>${to}</ins>`); fixes.push(why); topics.add(t); ru.push(RU[to] ?? '…'); continue }
        out.push(w); ru.push(RU[w] ?? '…')
      }
      // проверки модуля видят слова фразы и могут заменить слово в out и дописать объяснение
      if (!full) checks.forEach(c => c(words, out, fixes, topics, ask))
      // одно слово — ещё не ответ: нужна целая фраза
      const unknown = soft ? words.filter(w => !(w in RU) && !fix[w]) : []
      const kind = fixes.length ? 'fix' : full || words.length > 1 && (verb || !verbs.length || unknown.length) ? 'ok' : 'unk'
      if (kind === 'ok') good++
      const unkNote = unknown.length ? `<span class="unk">${unknown.length > 1 ? 'Эти слова я не знаю' : 'Это слово я не знаю'} — проверь сам: <b lang="ka">${unknown.join(', ')}</b></span>` : ''
      cards.push($(`<div class="rv ${kind}"><div class="src" lang="ka">${out.join(' ')}.</div><div class="ru">${ru.join(' ')}</div>
        <div class="note">${kind === 'ok' ? (unkNote ? `Ошибок по правилам нет. ${unkNote}` : 'Всё верно.') : kind === 'unk' ? (words.length < 2 ? 'Ответь целой фразой: что и что делаешь.' : (verbsHint ?? 'Не хватает слова-действия.')) : fixes.join('<br>')}</div></div>`))
    }
    const again = [...topics].map(t => TOPIC[t]).filter(Boolean)
    cards.unshift($(`<div class="coach"><b>Разбор</b><span>${good ? `${good} из ${sentences.length} без ошибок.` : ZERO}${again.length ? ` Стоит повторить: ${again.join(', ')}.` : good ? ` ${praise}` : ''}</span></div>`))
    return cards
  }

  // kbd: 'ka' — «Написать самому» открывает грузинскую клавиатуру набора (keyboard.ts) вместо системной
  function talkGame({ title, sub, who, qs, ka, again, bank, final, pre = [], can = [], review: own, rules, placeholder = '', kbd = null }) {
    const chat = $(`<div class="chat"><div class="chat-top"><div class="ava" lang="ka">ნ</div><div class="who">Нино<small>${who}</small></div></div></div>`)
    const answers = []
    const reviewOf = own ?? ((text, asked) => review(text, rules, asked))
    runGame({
      title, sub,
      levels: [...pre, ...qs.map((q, i) => ({ name: ka ? `Вопрос ${i + 1} из ${qs.length}` : q.q, mech: 'talk', run: (stage, done) => {
        stage.append(chat)
        // в финале вопрос звучит и написан по-грузински; перевод — по нажатию, если не понял
        const m = q.ru ? $(`<div class="msg her"><b class="ru-q">${q.ru}</b></div>`) : ka ? $(`<div class="msg her"><b lang="ka">${q.ka}</b><span class="tr">${cyr(q.ka)}</span><button class="peek">перевести</button></div>`) : $(`<div class="msg her"><b class="ru-q">${q.q}</b></div>`)
        if (ka && !q.ru) { m.querySelector('.peek').onclick = e => { fx.pick(); e.currentTarget.outerHTML = `<span class="tr">— ${q.q}</span>` }; say(q.audio) }
        if (q.note) m.insertAdjacentHTML('beforeend', `<span class="qnote">${q.note}</span>`)
        chat.append(m); haptic('soft')
        const ans = $(`<div class="answer"><span class="ph">Собери ответ из слов или напиши сам</span></div>`)
        const tray = $(`<div class="tray">${(ka ? shuffle(q.words) : q.words).map(w => `<button class="chip" data-w="${w}"><b lang="ka">${w}</b><span class="tr">${cyr(w)}</span></button>`).join('')}</div>`)
        const ta = $(`<textarea lang="ka" hidden aria-label="Ответ" placeholder="${placeholder}"></textarea>`)
        const row = $(`<div class="qrow"><button class="cta ghost type">Написать самому</button><button class="cta send" disabled>Отправить</button></div>`)
        stage.append(ans, tray, ta, row)
        const fit = liveChat(chat)
        const words = []
        let sent = false
        const draw = () => {
          ans.innerHTML = words.length ? words.map((w, j) => `<span class="w" data-j="${j}" lang="ka">${w}</span>`).join('') : '<span class="ph">Собери ответ из слов или напиши сам</span>'
          ans.querySelectorAll('.w').forEach(x => x.onclick = () => { words.splice(+x.dataset.j, 1); fx.pick(); draw() })
          row.querySelector('.send').disabled = sent || !words.length
        }
        tray.querySelectorAll('.chip').forEach(c => draggable(c, { targets: () => [ans], drop: () => { if (sent) return; words.push(c.dataset.w); fx.drop(); draw() }, tap: () => { if (sent) return; words.push(c.dataset.w); draw() } }))
        let pad = null
        row.querySelector('.type').onclick = () => {
          fx.pick(); ta.hidden = false; ans.hidden = true; tray.hidden = true
          if (kbd === 'ka') {
            // своя клавиатура: системная не выезжает, поле только показывает набранное
            ta.readOnly = true; ta.classList.add('kbd-on')
            pad = makeKbd(stage, { tick: () => fx.tick(), onChange: v => { ta.value = v; row.querySelector('.send').disabled = !v.trim() } })
            k.onReset(() => pad?.destroy())
            fit(); return
          }
          fit(); ta.focus(); ta.oninput = () => row.querySelector('.send').disabled = !ta.value.trim()
        }
        // ответ уходит один раз: до следующего вопроса «Отправить», плитки и поле не работают —
        // иначе второе нажатие за полсекунды перехода дублировало ответ в переписке
        const send = text => {
          if (sent || !text) return
          sent = true
          const b = row.querySelector('.send'); b.disabled = true; b.onclick = null
          row.querySelector('.type').disabled = true; ta.disabled = true
          tray.querySelectorAll('.chip').forEach(c => { c.disabled = true }); ans.style.pointerEvents = 'none'
          pad?.destroy(); pad = null
          answers[i] = text; chat.append($(`<div class="msg me"><b lang="ka">${text}.</b></div>`)); tone(880, 0.06, 'sine', 0.06); haptic('pop'); done()
        }
        row.querySelector('.send').onclick = () => send(ta.hidden ? words.join(' ') : ta.value.trim().replace(/[.!?]+$/, ''))
        if (i === 0) later(() => { ghost(tray.firstElementChild, ans); tip(ka ? m : ans, ka ? 'Слова перемешаны, есть ловушки. Не понял вопрос — нажми «перевести»' : 'Тапни или перетащи слова сюда. Ошибок не бойся — разбор будет в конце', ka ? 'below' : 'above') }, ka ? 1400 : 500)
      } }))],
      end: stage => talkReview(stage, answers, chat, { again, bank, final, can, reviewOf, qs }),
    })
  }

  function talkReview(stage, answers, chat, { again, bank, final, can, reviewOf, qs }) {
    untip(); unghost(); k._setFit(null); chat._ro?.disconnect(); chat._obs?.disconnect()
    // переписка остаётся окошком сверху, под ней — разбор по одной фразе
    // разбор листается внутри своего окошка, кнопки всегда внизу экрана
    const list = $(`<div class="rvlist"></div>`)
    stage.replaceChildren(chat, list); fill(stage)
    chat.classList.add('live'); chat.style.maxHeight = '22dvh'; chat.scrollTop = chat.scrollHeight
    const typing = $(`<div class="msg her typing"><i></i><i></i><i></i></div>`); chat.append(typing)
    const cards = reviewOf(answers.join('. '), qs)
    later(() => { typing.remove(); list.append(cards[0]); haptic('pop') }, 1200)
    // Разбор приходит по одному предложению — не стеной текста
    cards.slice(1).forEach((c, i) => later(() => { list.append(c); fx.pick(); if (c.classList.contains('fix')) haptic('soft'); list.scrollTo?.({ top: list.scrollHeight, behavior: 'smooth' }) }, 1900 + i * 900))
    later(() => {
      const good = cards.slice(1).filter(c => c.classList.contains('ok')).length
      // В финале — итог модуля: сколько всего знаешь и сколько ответов Нино без ошибок
      const fin = final ? $(`<div class="card end diploma"><span class="eyebrow">модуль «${k.name}» пройден</span>
        <p class="soft">Ты ответил Нино на ${answers.length} вопросов${good ? `, ${good} — без единой ошибки` : ''}.</p>${bank ? bankEl(bank) : ''}
        <div class="can"><b>Теперь умею</b>${can.map(c => `<span>${c}</span>`).join('')}</div></div>`) : bank ? $(bankEl(bank)) : null
      const row = $(`<div class="cta-row pin"><button class="cta ghost again">Ещё раз</button><button class="cta nx" id="level-next">Дальше</button></div>`)
      row.querySelector('.again').onclick = () => { fx.pick(); again() }
      row.querySelector('.nx').onclick = () => { fx.pick(); k._done() }
      if (fin) list.append(fin)
      stage.append(row); fx.win(); confetti(); if (final) later(confetti, 900)
      if (fin) later(() => list.scrollTo?.({ top: fin.offsetTop - list.offsetTop - 8, behavior: 'smooth' }), 100)
      if (bank) countUp(stage.querySelector('.bank b'), final ? [0, bank[1]] : bank)
    }, 2000 + cards.length * 900)
  }

  return { talkGame, review }
}
