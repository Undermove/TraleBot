// «Первая полоса» (frontPageLevel): тянешь заголовки к фотографиям, находишь выдумку кота по уликам, дёргаешь рычаг
// станка — и двор читает номер. Газете он верит: напечатал выдумку — получил очередь котов за бесплатной рыбой.
import type { Kit } from '../../lessonkit/types'
import { BUILD_TRAPS, FACTS, HOAXES, ITEMS, LEADS, OUTCOME, PHOTO, PRESS } from './cases'
import type { PressRound } from './cases'
import type { FrontPageOpts } from './mechanics'
import { itemSvg, svgOf } from './sprites'
import { DEFS, placeSvg } from './places'
import { createStudio } from './scene'
import type { Studio } from './scene'
import './real-news.css'

const up1 = (s: string) => s[0].toUpperCase() + s.slice(1)
const kaB = (s: string) => `<b lang="ka">${s}</b>`
// листок календаря висит справа: в узком месте кадр прижат вправо, чтобы «ещё будет» было видно
const photo = (place: string, half = false) => placeSvg(place, half ? '0 6 320 206' : '0 20 320 160').replace('<svg ', `<svg preserveAspectRatio="${/soon$|khachfest|^sun$/.test(place) ? 'xMaxYMid' : 'xMidYMid'} slice" `)
const iconOf = (k: string) => (k.startsWith('s_') ? 'ball' : /cheese|khach|bread|fest|sold|bakery/.test(k) ? 'cheese' : /conc/.test(k) ? 'note' : /rain/.test(k) ? 'umb' : 'paper')

export const frontPageLevel = (kit: Kit) => (stage: HTMLElement, o: FrontPageOpts, done: () => void) => {
  const { $, fx, later, tip, untip, shake, haptic } = kit
  let alive = true
  const all = o.any ? kit.shuffle(PRESS[o.set]) : PRESS[o.set], rounds = all.slice(0, o.rounds ?? all.length)
  kit.fill(stage)
  const root = $(`<div class="rn-press${o.lbl ? ' part' : ''}">
    <svg class="rn-defs" width="0" height="0" aria-hidden="true">${DEFS}</svg><div class="rn-phead"><div class="round rn-head"></div><div class="rn-fuse" hidden><i></i></div></div>
    <div class="rn-desk"><div class="rn-page"><div class="rn-mast"><b lang="ka">ახალი ამბები</b><span></span></div><div class="rn-slots"></div></div>
      <button class="rn-lever" aria-label="Рычаг станка: потяни вниз, чтобы напечатать" disabled><i class="rn-slit"></i><i class="rn-stick"></i><small>Печать</small></button></div>
    <div class="rn-tools" hidden><button class="rn-clip">${kit.IC('clip')}<span>Улики</span></button><button class="rn-stamp">${itemSvg('stamp')}<b lang="ka">ტყუილი</b></button></div>
    <div class="rn-tray"></div>
    <div class="rn-peek" aria-hidden="true"></div>
    <div class="rn-sheet" hidden></div>
    <div class="rn-over" hidden><div class="rn-scene"></div><div class="rn-cap"></div><div class="rn-pack"></div></div></div>`)
  stage.replaceChildren(root)
  const q = (s: string) => root.querySelector<HTMLElement>(s)!
  const head = q('.rn-head'), fuse = q('.rn-fuse'), wick = q('.rn-fuse i'), slotsEl = q('.rn-slots'), lever = q('.rn-lever') as HTMLButtonElement, tools = q('.rn-tools'), clip = q('.rn-clip'), stamp = q('.rn-stamp'), tray = q('.rn-tray'), peek = q('.rn-peek'), sheet = q('.rn-sheet'), over = q('.rn-over'), cap = q('.rn-over .rn-cap'), foot = q('.rn-over .rn-pack')
  let studio: Studio | null = null
  const told = new Set<string>()
  kit.onReset(() => { alive = false; studio?.destroy() })

  let r = 0, n = 0, clean = 0, cur: PressRound = rounds[0], news: string[] = [], put: (string | null)[] = [], leads: (string | null)[] = [], cards: string[] = [], sel: string | null = null, armed = false, stamped = false, busy = true, phase: 'heads' | 'build' | 'leads' | 'ready' = 'heads', built: string[] = [], flashed = false, miss = false, left = 0, stale: string | null = null, seenProof = false, first = o.hint !== false && !o.lbl, tiles: string[] = []
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Номер вышел: <b>${n}</b> из ${rounds.length}${clean ? ` <span class="streak">без уток ×${clean}</span>` : ''}` }
  const wantLead = (i: number) => (cur.lead ? LEADS[news[i]] ?? null : null)
  const text = (k: string) => `${kaB(kit.W(k).ka)}${o.ru ? `<small>${up1(kit.W(k).ru)}</small>` : ''}`
  const cardEl = (k: string) => tray.querySelector<HTMLElement>(`.rn-card[data-k="${k}"]`)

  /* ── полоса ── */
  function page() {
    slotsEl.className = `rn-slots n${news.length}${cur.lead ? ' lead' : ''}`
    slotsEl.innerHTML = news.map((k, i) => `<button class="rn-slot" data-i="${i}" aria-label="Место ${i + 1} на полосе"><span class="rn-ph">${photo(PHOTO[k], news.length === 4 || (news.length === 3 && i > 0))}</span><span class="rn-hl"></span>${wantLead(i) ? '<span class="rn-ld"></span>' : ''}</button>`).join('')
    slotsEl.querySelectorAll<HTMLElement>('.rn-slot').forEach((e, i) => { e.onclick = () => onSlot(i) })
    fillSlots()
  }
  function fillSlots() {
    slotsEl.querySelectorAll<HTMLElement>('.rn-slot').forEach((e, i) => {
      const h = e.querySelector<HTMLElement>('.rn-hl')!, l = e.querySelector<HTMLElement>('.rn-ld'), b = news[i] === cur.build && !put[i]
      h.innerHTML = put[i] ? kaB(kit.W(put[i]!).ka) : b && built.length ? kaB(built.join(' ') + ' …') : ''; h.className = `rn-hl${put[i] ? ' got' : ''}${b && phase === 'build' ? ' build' : ''}${(put[i] ? kit.W(put[i]!).ka.length : 0) > 32 ? ' long' : ''}`
      if (l) { l.innerHTML = leads[i] ? kaB(kit.W(leads[i]!).ka) : ''; l.className = `rn-ld${leads[i] ? ' got' : ''}${phase === 'leads' ? ' open' : ''}` }
    })
  }
  function trayFor() {
    if (phase === 'build') {
      tray.innerHTML = `<div class="rn-say">Собери заголовок к пустому фото</div><div class="rn-tiles">${tiles.map((w, i) => `<button class="rn-tile" data-i="${i}" lang="ka">${w}</button>`).join('')}</div>`
      tray.querySelectorAll<HTMLElement>('.rn-tile').forEach((b) => { b.onclick = () => onTile(b) }); return
    }
    tray.innerHTML = cards.map((k) => `<button class="rn-card${sel === k ? ' sel' : ''}${k === stale ? ' stale' : ''}${kit.W(k).ka.length > 34 ? ' long' : ''}" data-k="${k}">${text(k)}</button>`).join('') || `<div class="rn-say">${phase === 'ready' ? 'Полоса готова: тяни рычаг!' : ''}</div>`
    tray.querySelectorAll<HTMLElement>('.rn-card').forEach((b) => kit.draggable(b, {
      targets: () => [...slotsEl.querySelectorAll<HTMLElement>('.rn-slot'), ...(tools.hidden ? [] : [stamp])],
      drop: (t: Element) => { if (busy) return; if (t === stamp) { hit(b.dataset.k!); return } sel = b.dataset.k!; onSlot(Number((t as HTMLElement).dataset.i)) },
      tap: () => pick(b.dataset.k!),
    }))
  }
  const fullHeads = () => put.every(Boolean), fullLeads = () => news.every((_, i) => !wantLead(i) || leads[i])
  function pick(k: string) {
    if (busy) return
    kit.unghost(); untip()
    if (armed) { hit(k); return }
    sel = sel === k ? null : k; fx.pick(); if (sel) kit.say(k); trayFor(); aim()
  }
  function onSlot(i: number) {
    if (busy) return
    kit.unghost(); untip()
    if (armed && put[i]) { hit(put[i]!); return }
    if (phase === 'build' && news[i] !== cur.build) { if (put[i]) tip(tray, 'Сначала собери заголовок из слов', 'above'); return }
    const lead = phase === 'leads', row = lead ? leads : put
    if (!sel) { if (row[i]) { cards.push(row[i]!); row[i] = null; if (!lead && phase === 'ready') phase = 'heads'; fx.pick(); refresh() } else tip(slotsEl.children[i], 'Сначала возьми карточку внизу', 'below'); return }
    if (lead && !wantLead(i)) { shake(slotsEl.children[i]); return }
    if (!lead && news[i] === cur.build) { shake(slotsEl.children[i]); tip(slotsEl.children[i], 'Этот заголовок соберёшь сам', 'below'); return }
    if (row[i]) cards.push(row[i]!)
    row[i] = sel; cards = cards.filter((k) => k !== sel); sel = null; fx.drop(); haptic('snap'); refresh()
  }
  /** Что дальше: заголовки → из плиток → первые фразы → рычаг. */
  function refresh() {
    const bi = cur.build ? news.indexOf(cur.build) : -1
    if (phase === 'heads' && put.every((x, i) => x || i === bi)) {
      if (bi >= 0 && !put[bi]) { phase = 'build'; built = []; tiles = kit.shuffle([...kit.W(cur.build!).ka.split(' '), ...(BUILD_TRAPS[cur.build!] ?? [])]) }
      else afterHeads()
    } else if (phase === 'leads' && fullLeads()) phase = 'ready'
    else if (phase === 'ready' && !(fullHeads() && fullLeads())) phase = fullHeads() ? 'leads' : 'heads'
    fillSlots(); trayFor(); lever.disabled = !(phase === 'ready'); lever.classList.toggle('hot', phase === 'ready'); aim()
  }
  function afterHeads() {
    if (cur.flash && !flashed) { void breaking(); return }
    if (cur.lead && !fullLeads()) { phase = 'leads'; cards = [...cards, ...kit.shuffle(news.map((_, i) => wantLead(i)).filter((x): x is string => !!x && !leads.includes(x)))] } else phase = 'ready'
  }
  function onTile(b: HTMLElement) {
    if (busy || b.classList.contains('used')) return
    const ws = kit.W(cur.build!).ka.split(' '), w = b.textContent!
    if (w !== ws[built.length]) { fx.bad(); shake(b); tip(b, ws.includes(w) ? 'Это слово встанет дальше' : 'Это слово из другой новости', 'above'); return }
    untip(); built.push(w); b.classList.add('used'); fx.pick(); fillSlots(); aim()
    if (built.length === ws.length) { put[news.indexOf(cur.build!)] = cur.build!; kit.say(cur.build!); fx.ok(); phase = 'heads'; refresh() }
  }

  /* ── срочная новость ── */
  async function breaking() {
    flashed = true; busy = true; const [i, k] = cur.flash!
    for (let z = 0; z < 4; z++) later(() => kit.tone(z % 2 ? 880 : 660, 0.14, 'square', 0.04), z * 150)
    await kit.wait(500); if (!alive) return
    stale = put[i]; if (stale) cards.push(stale); put[i] = null; news = news.slice(); news[i] = k; cards.push(k); phase = 'heads'
    if (cur.fuse && left < 22) left = 22
    page(); slotsEl.children[i].classList.add('slam'); fx.drop(); haptic('bad'); tip(slotsEl.children[i], 'Срочно! Нино принесла новое фото', 'below'); later(untip, 2400)
    busy = false; refresh()
  }

  /* ── печать «ложь» ── */
  const pop = (c: string) => { peek.innerHTML = svgOf(`c:${c}`)!; peek.classList.remove('up'); void peek.offsetWidth; peek.classList.add('up') }
  function hit(k: string) {
    armed = false; stamp.classList.remove('on'); root.classList.remove('armed'); sel = null
    const where = put.indexOf(k), el = where >= 0 ? (slotsEl.children[where].querySelector('.rn-hl') as HTMLElement) : cardEl(k)
    if (!el) return
    if (k !== cur.hoax) {
      miss = true; fx.bad(); haptic('bad'); shake(el); pop('cry'); const i = news.indexOf(k)
      tip(el, i >= 0 ? 'Это правда: такое фото на полосе есть' : 'Это правда, только вчерашняя', where >= 0 ? 'below' : 'above'); aim(); return
    }
    busy = true; stamped = true; fx.drop(); haptic('bad'); el.classList.add('lied'); el.insertAdjacentHTML('beforeend', '<i class="rn-print" lang="ka">ტყუილი</i>'); kit.burst(el, 9); pop('grief')
    kit.say('lie_ex'); tip(el, `Верно! ${up1(HOAXES[k].why)}`, where >= 0 ? 'below' : 'above')
    later(() => { if (!alive) return; untip(); if (where >= 0) put[where] = null; cards = cards.filter((x) => x !== k); stamp.classList.add('done'); if (phase === 'ready' && where >= 0) phase = 'heads'; busy = false; refresh() }, 1700)
  }
  const arm = () => { if (busy || stamped) return; kit.unghost(); untip(); armed = !armed; sel = null; fx.pick(); stamp.classList.toggle('on', armed); root.classList.toggle('armed', armed); if (armed) { tip(tray, 'Прихлопни заголовок, который придумал кот', 'above'); later(() => { if (armed) untip() }, 2200) } trayFor(); aim() }
  kit.draggable(stamp, { targets: () => [...tray.querySelectorAll('.rn-card'), ...slotsEl.querySelectorAll('.rn-slot')], drop: (t: Element) => { if (busy || stamped) return; const e = t as HTMLElement, k = e.dataset.k ?? put[Number(e.dataset.i)]; if (k) hit(k) }, tap: arm })
  /* ── улики ── */
  clip.onclick = () => {
    if (busy) return
    seenProof = true; fx.pick(); untip(); const h = HOAXES[cur.hoax!], extra = news.find((k) => !h.proof.some((p) => p.say === k || p.place === PHOTO[k]))
    const row = (place: string, ru: string, say?: string) => `<div class="rn-proof"><span class="rn-ph">${photo(place)}</span><span><small>${up1(ru)}</small>${say ? kaB(kit.W(say).ka) : ''}</span></div>`
    sheet.hidden = false; sheet.innerHTML = `${kit.shuffle([...h.proof.map((p) => row(p.place, p.ru, p.say)), ...(extra ? [row(PHOTO[extra], 'из блокнота Нино', extra)] : [])]).join('')}<button class="cta rn-shut" data-go="1">Понятно</button>`
    sheet.querySelector<HTMLElement>('.rn-shut')!.onclick = () => { sheet.hidden = true; sheet.innerHTML = ''; fx.pick(); aim() }
    aim()
  }

  /* ── подсказка и автоигрок ── */
  function aim() {
    root.querySelectorAll<HTMLElement>('[data-go]').forEach((e) => { if (!e.closest('.rn-sheet, .rn-over')) delete e.dataset.go })
    ;(window as unknown as Record<string, unknown>).__press = { slots: put.slice(), hoax: cur.hoax ?? null, left }
    if (busy || !sheet.hidden) return
    const go = (e: Element | null | undefined) => { if (e) (e as HTMLElement).dataset.go = '1' }
    if (cur.hoax && !stamped) {
      if (!seenProof) { go(clip); return }
      if (!armed) { go(stamp); return }
      const i = put.indexOf(cur.hoax); go(i >= 0 ? slotsEl.children[i] : cardEl(cur.hoax)); return
    }
    if (phase === 'build') { const w = kit.W(cur.build!).ka.split(' ')[built.length]; go([...tray.querySelectorAll<HTMLElement>('.rn-tile:not(.used)')].find((b) => b.textContent === w)); return }
    if (phase === 'ready') { go(lever); return }
    const lead = phase === 'leads', row = lead ? leads : put, need = (i: number) => (lead ? wantLead(i) : news[i])
    const i = news.findIndex((_, j) => need(j) && row[j] !== need(j) && !(news[j] === cur.build && !lead)); if (i < 0) return
    if (sel === need(i)) go(slotsEl.children[i]); else go(cardEl(need(i)!))
  }

  /* ── рычаг ── */
  let dy = 0, y0 = 0, pull = false
  const stick = (y: number) => lever.style.setProperty('--y', String(Math.max(0, Math.min(1, y))))
  lever.addEventListener('pointerdown', (e) => { if (busy || lever.disabled) return; pull = true; y0 = e.clientY; dy = 0; try { lever.setPointerCapture(e.pointerId) } catch { /* старый браузер */ } })
  lever.addEventListener('pointermove', (e) => { if (!pull) return; dy = (e.clientY - y0) / Math.max(60, lever.clientHeight * 0.55); stick(dy); if (dy >= 1) { pull = false; void print() } })
  const drop = () => { if (pull && dy < 0.12) { pull = false; void print() } else if (pull) { pull = false; stick(0) } }
  lever.addEventListener('pointerup', drop); lever.addEventListener('pointercancel', () => { pull = false; stick(0) })
  lever.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !lever.disabled) { e.preventDefault(); void print() } })

  async function print(late = false) {
    if (busy) return
    if (!late && cur.hoax && !stamped && !put.includes(cur.hoax)) { stick(0); fx.bad(); pop('side'); tip(stamp, 'Кот подложил выдумку. Найди её и прихлопни печатью', 'above'); return }
    busy = true; aim(); untip(); kit.unghost(); stick(1); fx.drop(); haptic('bad'); sheet.hidden = true
    const bad = news.map((k, i) => (put[i] !== k || (wantLead(i) && leads[i] !== wantLead(i)) ? i : -1)).filter((i) => i >= 0), blank = late && news.some((_, i) => !put[i])
    if (blank) slotsEl.querySelectorAll<HTMLElement>('.rn-slot').forEach((e, i) => { if (!put[i]) { e.classList.add('catty'); e.querySelector('.rn-ph')!.innerHTML = svgOf('c:shades')! } })
    root.classList.add('rolling'); for (let z = 0; z < 7; z++) later(() => kit.tone(z % 2 ? 95 : 130, 0.11, 'square', 0.05), z * 130)
    await kit.wait(blank ? 1500 : 1000); if (!alive) return
    // занавес: редакция, станок, окно во двор
    over.hidden = false; cap.innerHTML = ''; foot.innerHTML = ''
    if (!studio) { studio = createStudio(q('.rn-over .rn-scene'), { lesson: kit.lessonNo(), reduced: kit.reduced(), fx, tone: kit.tone }); await kit.wait(120) }
    const st = studio; if (!st) return
    const w = bad[0], wrong = w == null ? null : put[w], hoaxed = cur.hoax && put.includes(cur.hoax) ? cur.hoax : null
    st.mood(bad.length ? 'think' : 'cheer'); await st.print(1100); if (!alive) return
    if (!bad.length) {
      n++; if (!miss) clean++; else clean = 0; score(); fx.level()
      // двор живёт по газете: пишут про концерт — идёт с билетами, про ветер — держится за гири
      const star = news.find((k) => FACTS[k] && !told.has(k)) ?? news.find((k) => !told.has(k)) ?? news[0], f = FACTS[star]; told.add(star); kit.say(star); cap.innerHTML = `${kaB(kit.W(star).ka)}<small>${up1(kit.W(star).ru)}</small>`
      await (f ? st.tomorrow(OUTCOME[f.kind].ok, { place: f.place, items: ITEMS[f.need].on, icon: f.icon, stage: f.stage }) : st.tomorrow('pOk', { place: PHOTO[star], icons: news.map(iconOf) })); if (!alive) return
      await kit.wait(o.lbl ? 400 : 700); if (!alive) return
      r++; if (r >= rounds.length) { done(); return }
      over.hidden = true; await st.back(); if (alive) start(); return
    }
    miss = true; clean = 0; score(); later(() => { if (alive) { kit.tone(330, 0.2, 'triangle', 0.09, 300); later(() => kit.tone(196, 0.5, 'triangle', 0.1, 140), 260) } }, 700)
    const h = hoaxed ? HOAXES[hoaxed] : null
    const act = blank ? 'pBlank' : h ? h.act : wrong && /^n_(rain|gale)/.test(wrong) ? 'pSun' : 'pMix'
    await st.tomorrow(act, { place: blank ? 'street' : h ? h.place : act === 'pSun' ? 'sun' : PHOTO[news[w]] }); if (!alive) return
    const mark = (k: string, hi?: string) => `<b lang="ka">${kit.W(k).ka.split(' ').map((x) => (x === hi ? `<mark>${x}</mark>` : x)).join(' ')}</b>`
    if (blank) cap.innerHTML = '<em>Не успели! В пустые места кот вклеил себя</em>'
    else if (h) cap.innerHTML = `${mark(hoaxed!, h.hi)}<small>${up1(kit.W(hoaxed!).ru)}</small><em>Двор поверил! А ${h.why}</em>`
    else if (wrong && wrong !== news[w]) { const good = kit.W(news[w]).ka.split(' '); cap.innerHTML = `${mark(wrong, kit.W(wrong).ka.split(' ').find((x) => !good.includes(x)))}<small>${up1(kit.W(wrong).ru)}</small><em>А на фото другое</em>` }
    else { const l = leads[w]; cap.innerHTML = l ? `${mark(l)}<small>${up1(kit.W(l).ru)}</small><em>Эта фраза из другой заметки</em>` : '<em>На полосе дыра</em>' }
    foot.innerHTML = `<button class="cta rn-next" data-go="1">${blank ? 'Допечатать' : 'Перепечатать тираж'}</button>`
    foot.querySelector<HTMLElement>('.rn-next')!.onclick = async () => {
      foot.innerHTML = ''; fx.pick(); over.hidden = true; root.classList.remove('rolling'); void st.back()
      news.forEach((k, i) => { if (put[i] && put[i] !== k) { cards.push(put[i]!); put[i] = null } if (leads[i] && leads[i] !== wantLead(i)) { cards.push(leads[i]!); leads[i] = null } })
      if (!fullHeads()) { const L = new Set(Object.values(LEADS)); const back = cards.filter((k) => L.has(k) && !news.includes(k)); cards = cards.filter((k) => !back.includes(k)) }
      cards = kit.shuffle(cards); stick(0); fuse.hidden = true; left = 0; phase = fullHeads() ? 'leads' : 'heads'; busy = false; page(); refresh()
    }
  }

  /* ── фитиль ── */
  let was = 0
  const burn = () => {
    if (!alive || !cur.fuse || fuse.hidden) { was = 0; return }
    const now = performance.now(), dt = was ? (now - was) / 1000 : 0; was = now
    if (busy || !sheet.hidden) return
    left = Math.max(0, left - dt); wick.style.width = `${(left / cur.fuse) * 100}%`; fuse.classList.toggle('low', left < 10); root.classList.toggle('shaky', left < 10 && left > 0 && !kit.reduced())
    if (left <= 0) { fuse.hidden = true; root.classList.remove('shaky'); void print(true) }
  }
  kit.every(burn, 200)

  function start() {
    cur = rounds[r]; news = cur.news.slice(); put = news.map(() => null); leads = news.map(() => null); sel = null; armed = false; stamped = false; flashed = false; miss = false; seenProof = false; stale = null; built = []; phase = 'heads'; busy = false
    cards = kit.shuffle([...news.filter((k) => k !== cur.build), ...(cur.hoax ? [cur.hoax] : [])])
    root.classList.remove('rolling', 'shaky', 'armed'); stick(0); q('.rn-mast span').textContent = `№ ${kit.lessonNo() + 1}`
    tools.hidden = !cur.hoax; stamp.classList.remove('done', 'on'); fuse.hidden = !cur.fuse; left = cur.fuse ?? 0; was = 0; wick.style.width = '100%'
    score(); page(); refresh()
    const pageEl = q('.rn-page'); pageEl.classList.remove('in'); void pageEl.offsetWidth; pageEl.classList.add('in')
    if (first) {
      first = false
      later(() => {
        if (!alive || sel || put.some(Boolean) || busy) return
        if (cur.hoax) { tip(tools, 'Один заголовок придумал кот. Загляни в улики', 'above'); return }
        kit.ghost(cardEl(news[0]), slotsEl.children[0]); tip(tray, 'Прочти заголовок и тяни его к фотографии', 'above')
      }, 1000)
    }
  }
  start()
}
