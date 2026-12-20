// @ts-nocheck — мультик перенесён из city/engine.ts; новые ходы A2: prefix, split, cutAt, dropLast, rewind;
// ходы B1: sepia, stretch, flash, swapAt, join. Подписи — в types.ts.
/* Мультик с Бомборой: короткая сценка, в которой ученик сам двигает сюжет.
   Серия — сценарий из шагов (async run(a)): Бомбора ходит по сцене, говорит, засыпает; на шагах-ходах сюжет ждёт
   ученика. Внизу — субтитр: грузинское слово, которое прямо в кадре меняется.
   Для автоигрока: элемент, который сейчас надо нажать, помечен атрибутом data-go. */
import { bomboraBody, bomboraHead, bomboraRig, catBody } from './puppets'

const DAY = { '-1': 'вчера', '0': 'сегодня', '1': 'завтра' }

export function installEpisode(k) {
  const { $, cyr, fx, haptic, burst, later, untip, unghost, ghost, draggable, shake, tip, reduced } = k
  const IC = key => k.IC(key), say = key => k.say(key)

  function episode(stage, ep, done) {
    stage.replaceChildren(); untip(); unghost()
    let day = typeof ep.calendar === 'number' ? ep.calendar : 0
    const reel = $(`<div class="reel ${ep.scene ?? ''}"><div class="win"><i class="sun"></i><i class="moon"></i></div><div class="night"></div><div class="zzz" hidden><i>z</i><i>z</i><i>z</i></div>
      ${ep.calendar !== undefined && ep.calendar !== false ? `<div class="lk-cal" data-day="${day}"><i></i><b>${DAY[day]}</b></div>` : ''}
      ${ep.props.map(p => `<div class="prop p-${p.id}${p.off ? ' off' : ''}" style="left:${p.x}%;bottom:${p.y}%;width:${p.w}px">${IC(p.ic)}${p.label ? `<span class="plabel" lang="ka">${p.label}</span>` : ''}</div>`).join('')}
      ${ep.cat ? `<div class="kitty" style="left:${ep.cat.x}%;bottom:${ep.cat.y ?? 4}%"><div class="bub" hidden></div><div class="face">${catBody()}</div></div>` : ''}
      <div class="pup" style="left:-35%;bottom:3%"><div class="bub" hidden></div><div class="face">${bomboraBody()}</div></div></div>`)
    const sub = $(`<div class="sub"><button class="tword" lang="ka" disabled></button><p class="tru"></p>
      <div class="ttiles"><button class="ttile" lang="ka"></button></div><p class="tnote" hidden></p></div>`)
    // подсказка хода — строкой под сценой, чтобы не закрывать кадр
    const cue = $(`<p class="cue" hidden></p>`)
    stage.append($(`<p class="round">Мультик · ${ep.title}</p>`), reel, cue, sub)
    const ask = html => { cue.innerHTML = html; cue.hidden = false }, unask = () => { cue.hidden = true }
    const pup = reel.querySelector('.pup'), face = pup.querySelector('.face'), bub = pup.querySelector('.bub')
    const kitty = reel.querySelector('.kitty'), rig = bomboraRig(face.querySelector('svg'))
    // облачко Бомборы не вылезает за край сцены: длинную фразу у края сдвигаем внутрь
    const fitBub = () => {
      if (bub.hidden) return
      bub.style.transform = ''
      const r = bub.getBoundingClientRect(), R = reel.getBoundingClientRect()
      const dx = Math.min(0, R.right - 6 - r.right) + Math.max(0, R.left + 6 - r.left)
      if (dx) bub.style.transform = `translateX(calc(-30% + ${dx}px))`
    }
    const word = sub.querySelector('.tword'), tru = sub.querySelector('.tru'), tiles = sub.querySelector('.ttiles'), note = sub.querySelector('.tnote')
    let tile = tiles.firstElementChild
    // B1: фраза из двух-трёх слов («ძაღლი მყავს») по буквам не переносится — длинную уменьшаем, чтобы не вылезала за экран
    const fitWord = () => { const n = word.textContent.length; word.style.fontSize = n > 14 ? '23px' : n > 10 ? '28px' : '' }
    new MutationObserver(fitWord).observe(word, { childList: true, characterData: true, subtree: true })
    const P = id => id === 'pup' ? pup : id === 'cat' ? kitty : reel.querySelector(`.p-${id}`)
    const go = el => { el.dataset.go = '1' }, ungo = el => { delete el.dataset.go }
    const letters = ka => [...ka].map(c => c === ' ' ? '<b class="sp">&nbsp;</b>' : `<b>${c}</b>`).join('')
    // слово в субтитре готово: кусочек — цветом, звучит, вспыхивает
    const settle = (html, to, toRu, toA) => { word.innerHTML = html; word.classList.remove('split'); word.classList.add('got'); tru.textContent = `${cyr(to)} — ${toRu}`; say(toA); fx.ok(); burst(word, 10) }
    // ход ученика по самому слову: нажать букву или слово
    const onWord = (hint, target) => new Promise(r => {
      word.disabled = false; word.classList.add('ask'); ask(hint); ghost(target ?? word); go(word)
      word.onclick = () => { word.onclick = null; word.disabled = true; word.classList.remove('ask'); ungo(word); unask(); unghost(); fx.pick(); r() }
    })
    const wait = ms => new Promise(r => later(r, ms))
    // одна плитка под словом (как в «Городе») — или несколько на выбор
    const setTiles = list => {
      tiles.replaceChildren(...list.map(t => $(`<button class="ttile" lang="ka" data-w="${t}">${t}</button>`)))
      tile = tiles.firstElementChild; tiles.classList.remove('gone'); tiles.classList.add('on')
      return [...tiles.children]
    }
    // плитку прилепляет ученик (тащит или тапает) — или она прилетает сама
    const stick = (el, hint, flyCls) => hint
      ? new Promise(r => {
        let ok = false; const fin = () => { if (!ok) { ok = true; ungo(el); unask(); unghost(); r() } }
        draggable(el, { targets: () => [word], drop: fin, tap: fin })
        ask(hint); ghost(el, word); go(el)
      })
      : (async () => { await wait(500); el.classList.add(flyCls); await wait(450) })()

    const a = {
      wait,
      // настроение меняет только мордочку — руки и ноги не сбрасываются посреди движения
      mood: m => { face.querySelector('.pb-headart').innerHTML = bomboraHead(m) },
      // поза: wave, point, stretch, sleep, jump или покой (движения — bomboraRig в puppets.ts)
      pose: p => rig.pose(p),
      // Бомбора идёт в точку сцены (в процентах)
      move: async (x, y = 3) => { rig.walk(true); pup.style.left = `${x}%`; pup.style.bottom = `${y}%`; fx.pick(); await wait(900); rig.walk(false); fitBub() },
      cat: (mood, pose) => { if (!kitty) return; kitty.querySelector('.face').innerHTML = catBody(mood); kitty.className = `kitty ${pose ?? ''}` },
      catSay: (ka, audio) => { const b = kitty?.querySelector('.bub'); if (!b) return; b.innerHTML = ka; b.hidden = false; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (audio) say(audio) },
      catHush: () => { const b = kitty?.querySelector('.bub'); if (b) b.hidden = true },
      say: (ka, audio) => { bub.innerHTML = `<b lang="ka">${ka}</b>`; bub.hidden = false; bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); fitBub(); if (audio) say(audio) },
      hush: () => { bub.hidden = true },
      word: (ka, ru, audio, drop) => {
        word.classList.remove('got', 'split'); word.innerHTML = [...ka].map((c, i, all) => c === ' ' ? '<b class="sp">&nbsp;</b>' : `<b class="${drop && i === all.length - 1 ? 'drop' : ''}">${c}</b>`).join('')
        tru.textContent = `${cyr(ka)} — ${ru}`; if (audio) say(audio)
      },
      // кусочек сам прилетает к КОНЦУ слова (если ученик уже сделал ход в кадре) — или его прилепляет ученик
      morph: async ({ add, to, toRu, toA, drag }) => {
        const [el] = setTiles([add])
        await stick(el, drag, 'fly')
        tiles.classList.add('gone'); el.classList.remove('fly'); fx.drop(); haptic('pop')
        const last = word.querySelector('.drop')
        if (last) { last.classList.add('glow'); await wait(450); last.classList.add('off'); haptic('soft'); await wait(600) }
        settle(`${to.slice(0, -add.length)}<i>${add}</i>`, to, toRu, toA); await wait(1300)
      },
      // кусочек прилипает к НАЧАЛУ слова. choice — несколько плиток: ученик сам выбирает приставку;
      // space — плитка отдельным словом встаёт перед фразой (გუშინ …, არ …)
      prefix: async ({ add, to, toRu, toA, drag, choice, why, space }) => {
        const els = setTiles(choice ?? [add])
        tiles.dataset.need = add
        if (choice) {
          await new Promise(r => {
            let ok = false
            els.forEach(el => {
              const pick = () => {
                if (ok) return
                if (el.dataset.w !== add) { fx.bad(); shake(el); tip(el, why?.[el.dataset.w] ?? 'Не эта', 'above'); return }
                ok = true; untip(); unask(); unghost(); r()
              }
              draggable(el, { targets: () => [word], drop: pick, tap: pick })
            })
            const right = els.find(el => el.dataset.w === add)
            go(right); ask(drag ?? 'Выбери приставку и прилепи к началу слова')
          })
        } else await stick(els[0], drag, 'fly-pre')
        tiles.classList.add('gone'); delete tiles.dataset.need; fx.drop(); haptic('pop')
        settle(`<i class="pre">${add}</i>${space ? '<b class="sp">&nbsp;</b>' : ''}${to.slice(add.length + (space ? 1 : 0))}`, to, toRu, toA); await wait(1300)
      },
      // слово кусочками разного цвета: приставка / середина / конец. Несколько слов — массив массивов, встают рядом
      split: (parts, ru) => {
        const rows = Array.isArray(parts[0]) ? parts : [parts]
        word.classList.remove('got'); word.classList.add('split')
        word.innerHTML = rows.map(row => `<span class="pcw">${row.map(p => `<span class="pc ${p.kind ?? 'mid'}">${p.t}${p.ru ? `<small>${p.ru}</small>` : ''}</span>`).join('<span class="pcd">·</span>')}</span>`).join('')
        const text = rows.map(row => row.map(p => p.t).join('')).join(', ')
        tru.textContent = ru ? `${cyr(text)} — ${ru}` : cyr(text)
        fx.tick(); haptic('soft')
      },
      // ученик нажимает букву ch — над ней появляется «я»
      mark: async (ch, hint, ru) => {
        const v = [...word.querySelectorAll('b')].find(b => b.textContent === ch); v.classList.add('glow')
        await onWord(hint, v); v.classList.remove('glow'); v.classList.add('me'); haptic('pop'); if (ru) tru.textContent = `${cyr(word.textContent)} — ${ru}`; await wait(800)
      },
      // ученик смахивает первую букву; потом, если надо, прилепляет кусочек на конец
      cut: async ({ hint, add, to, toRu, toA }) => {
        const v = word.querySelector('b'); v.classList.add('cut', 'glow')
        await onWord(hint, v); v.classList.add('off'); haptic('soft'); await wait(650)
        if (add) await a.morph({ add, to, toRu, toA, drag: `А на конце — <b lang="ka">${add}</b>: прилепи к слову` })
        else { settle(to, to, toRu, toA); await wait(1300) }
      },
      // ученик убирает букву номер i (с нуля) из середины слова — она улетает вверх
      cutAt: async (i, hint, { to, toRu, toA } = {}) => {
        if (!word.querySelector('b')) word.innerHTML = letters(word.textContent)
        const v = word.querySelectorAll('b')[i]; v.classList.add('cut', 'glow')
        await onWord(hint, v); v.classList.add('off'); haptic('soft'); await wait(650)
        const rest = to ?? [...word.querySelectorAll('b')].filter(b => b !== v).map(b => b.classList.contains('sp') ? ' ' : b.textContent).join('')
        if (toRu) { settle(rest, rest, toRu, toA); await wait(1300) } else { word.innerHTML = letters(rest); tru.textContent = cyr(rest) }
      },
      // ученик смахивает последнюю букву слова (в субтитре из двух слов — слова номер o.word, по умолчанию первого);
      // с o.into буква не улетает, а превращается в другую (ხაჭაპურს → ხაჭაპური)
      dropLast: async (hint, { word: n = 0, to, toRu, toA, into } = {}) => {
        if (!word.querySelector('b')) word.innerHTML = letters(word.textContent)
        const bs = [...word.querySelectorAll('b')]; let w = 0, v = null
        bs.forEach((b, j) => { if (b.classList.contains('sp')) { w++; return } if (w === n && (j === bs.length - 1 || bs[j + 1].classList.contains('sp'))) v = b })
        v.classList.add('drop', 'glow')
        await onWord(hint, v); v.classList.remove('glow')
        if (into) { v.classList.remove('drop'); v.textContent = into; v.classList.add('glow'); fx.tick() } else v.classList.add('off')
        haptic('soft'); await wait(650)
        const rest = to ?? bs.filter(b => b !== v).map(b => b.classList.contains('sp') ? ' ' : b.textContent).join('')
        if (toRu) { settle(rest, rest, toRu, toA); await wait(1300) } else { word.innerHTML = letters(rest); tru.textContent = cyr(rest) }
      },
      // ученик тянет солнце: назад — сцена становится «вчера», вперёд (dir: 1) — «завтра»; лист календаря перелистывается
      rewind: async (hint, { dir = -1, label } = {}) => {
        let cal = reel.querySelector('.lk-cal')
        if (!cal) { cal = $(`<div class="lk-cal" data-day="${day}"><i></i><b>${DAY[day]}</b></div>`); reel.append(cal) }
        const sun = $(`<button class="lk-sun ${dir < 0 ? 'back' : 'fwd'}" aria-label="${dir < 0 ? 'Назад, во вчера' : 'Вперёд, в завтра'}"></button>`)
        reel.append(sun)
        await new Promise(r => {
          let ok = false; const fin = () => { if (!ok) { ok = true; ungo(sun); unask(); unghost(); r() } }
          draggable(sun, { targets: () => [reel], drop: fin, tap: fin })
          ask(hint); go(sun)
          later(() => { if (!ok) ghost(sun, cal) }, 300)
        })
        fx.drop(); haptic('pop')
        sun.classList.add('gone'); reel.classList.add('dark'); await wait(700)
        day = Math.max(-1, Math.min(1, day + dir)); cal.dataset.day = String(day)
        cal.classList.remove('flip'); void cal.offsetWidth; cal.classList.add('flip'); cal.querySelector('b').textContent = label ?? DAY[day]; fx.tick()
        reel.classList.remove('dark'); reel.classList.toggle('past', day < 0); reel.classList.toggle('future', day > 0)
        sun.remove(); await wait(600)
      },
      // слово меняется целиком
      swap: async ({ hint, to, toRu, toA }) => { await onWord(hint); word.classList.add('flip'); await wait(350); word.classList.remove('flip'); settle(to, to, toRu, toA); await wait(1300) },
      note: html => { note.innerHTML = html; note.hidden = false },
      unnote: () => { note.hidden = true },
      tap: (id, hint) => new Promise(r => { const el = P(id); el.classList.add('live'); ask(hint); ghost(el); go(el); el.onclick = () => { el.onclick = null; el.classList.remove('live'); ungo(el); unask(); unghost(); fx.pick(); r() } }),
      drag: (id, to, hint) => new Promise(r => {
        const el = P(id); let ok = false; el.classList.add('live')
        const fin = () => { if (ok) return; ok = true; el.classList.remove('live'); ungo(el); unask(); unghost(); r() }
        el.dataset.to = to; draggable(el, { targets: () => [P(to)], drop: fin, tap: fin }); ask(hint); ghost(el, P(to)); go(el)
      }),
      // предмет съели, выпили или спрятали — и показали снова
      gone: id => P(id).classList.add('off'), show: id => P(id).classList.remove('off'),
      // Бомбора сразу на месте (без похода) и Бомбора зашёл внутрь (в дом, в магазин)
      at: (x, y = 3) => { pup.style.transition = 'none'; pup.style.left = `${x}%`; pup.style.bottom = `${y}%`; void pup.offsetWidth; pup.style.transition = '' },
      away: on => pup.classList.toggle('away', on),
      catMove: x => { if (kitty) kitty.style.left = `${x}%` },
      place: (id, x, y) => { const el = P(id); el.style.transition = 'left .35s ease, bottom .35s cubic-bezier(.3, 1.6, .5, 1)'; el.style.left = `${x}%`; el.style.bottom = `${y}%` },
      fx: (id, cls) => P(id).classList.add(cls),
      night: on => { reel.classList.toggle('dark', on); reel.querySelector('.zzz').hidden = !on },

      /* ───────── ходы B1 (план B1, раздел 4.1) ───────── */
      // сцена уходит в сепию («тогда») или возвращает цвет («сейчас»); с подсказкой — по нажатию ученика на кадр
      sepia: async (on, hint) => {
        if (hint) {
          const tapEl = $(`<button class="lk-sep-tap" aria-label="${on ? 'В прошлое' : 'В сейчас'}"></button>`); reel.append(tapEl)
          await new Promise(r => { ask(hint); ghost(tapEl); go(tapEl); tapEl.onclick = () => { tapEl.onclick = null; ungo(tapEl); unask(); unghost(); fx.pick(); r() } })
          tapEl.remove()
        }
        reel.classList.toggle('lk-sepia', on); haptic('soft'); if (on) fx.tick(); await wait(900)
      },
      // ученик тянет слово пальцем — оно растягивается в полосу: «длилось» (тап — тоже ход)
      stretch: async hint => {
        word.classList.add('lk-str-wait')
        const grip = $(`<button class="lk-grip" aria-label="Растянуть"><i></i><i></i><i></i></button>`); sub.querySelector('.tword').after(grip)
        await new Promise(r => {
          let ok = false; const fin = () => { if (ok) return; ok = true; ungo(grip); unask(); unghost(); r() }
          draggable(grip, { targets: () => [reel, sub], drop: fin, tap: fin }); ask(hint); go(grip)
          later(() => { if (!ok) ghost(grip, reel) }, 300)
        })
        grip.remove(); word.classList.remove('lk-str-wait'); word.classList.add('lk-stretch'); fx.drop(); haptic('pop'); await wait(900)
      },
      // ученик жмёт — слово вспыхивает и встаёт булавкой: «случилось разом»
      flash: async hint => {
        await onWord(hint)
        word.classList.remove('lk-stretch'); word.classList.add('lk-flash'); burst(word, 16); fx.ok(); haptic('good')
        word.append($(`<span class="lk-pin" aria-hidden="true"></span>`)); await wait(900)
      },
      // ученик меняет букву (или кусочек длиной o.len) номер i на другой — выбирает из плиток o.choice и прилепляет;
      // третьим параметром можно дать просто подсказку строкой (как в плане модуля): a.swapAt(2, 'და', 'Поменяй хвост')
      swapAt: async (i, piece, o = {}) => {
        if (typeof o === 'string') o = { hint: o }
        const { to, toRu, toA, hint = 'Поменяй букву', choice, why, len = 1 } = o
        if (!word.querySelector('b')) word.innerHTML = letters(word.textContent)
        const bs = [...word.querySelectorAll('b')].filter(b => !b.classList.contains('off'))
        const hit = bs.slice(i, i + len); hit.forEach(b => b.classList.add('glow', 'lk-swap'))
        const els = setTiles(choice ?? [piece])
        await new Promise(r => {
          let ok = false
          els.forEach(el => {
            const pick = () => {
              if (ok) return
              if (el.dataset.w !== piece) { fx.bad(); shake(el); tip(el, why?.[el.dataset.w] ?? 'Не эта', 'above'); return }
              ok = true; untip(); unask(); unghost(); ungo(el); r()
            }
            draggable(el, { targets: () => [word], drop: pick, tap: pick })
          })
          const right = els.find(el => el.dataset.w === piece); go(right); ask(hint)
          later(() => { if (!ok && right.isConnected) ghost(right, hit[0] ?? word) }, 300)
        })
        tiles.classList.add('gone'); fx.drop(); haptic('pop')
        hit.forEach((b, j) => { if (j) b.classList.add('off'); else { b.classList.remove('glow'); b.classList.add('lk-in'); b.textContent = piece } })
        await wait(500)
        const rest = to ?? [...word.querySelectorAll('b')].filter(b => !b.classList.contains('off')).map(b => b.classList.contains('sp') ? ' ' : b.textContent).join('')
        if (toRu) { const at = rest.indexOf(piece, Math.max(0, i - 1)); settle(at >= 0 ? `${rest.slice(0, at)}<i>${piece}</i>${rest.slice(at + piece.length)}` : rest, rest, toRu, toA); await wait(1300) }
        else { word.innerHTML = letters(rest); tru.textContent = cyr(rest) }
      },
      // склейка. Две половинки фразы и кусочек между ними: a.join({ left, right, glue, to, toRu, toA, hint }).
      // Хвост к концу слова (как в серии «Старое фото»): a.join('დი', 'Прилепи хвост', { to, toRu, toA })
      join: async (o, hint, more = {}) => {
        if (typeof o === 'string') {
          const cur = word.textContent.replace(/\s+$/, '')
          return a.morph({ add: o, to: more.to ?? cur + o, toRu: more.toRu ?? '', toA: more.toA, drag: hint ?? `Прилепи <b lang="ka">${o}</b> к концу` })
        }
        const { left, right, glue, to, toRu, toA } = o
        word.classList.remove('got', 'split')
        word.innerHTML = `<span class="lk-half" lang="ka">${left}</span><span class="lk-gap"></span><span class="lk-half" lang="ka">${right}</span>`
        const [el] = setTiles([glue])
        await stick(el, o.hint ?? hint ?? 'Склей половинки', 'fly')
        tiles.classList.add('gone'); el.classList.remove('fly'); fx.drop(); haptic('pop')
        const full = to ?? `${left} ${glue} ${right}`
        const at = full.indexOf(glue)
        settle(at >= 0 ? `${full.slice(0, at)}<i class="lk-glue">${glue}</i>${full.slice(at + glue.length)}` : full, full, toRu ?? '', toA); await wait(1300)
      },
    }
    ep.run(a).then(() => {
      const nx = $(`<button class="cta" data-go="1">Понятно</button>`); nx.onclick = () => { fx.pick(); done() }
      sub.append(nx); nx.scrollIntoView?.({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' })
    })
  }

  return { episode }
}
