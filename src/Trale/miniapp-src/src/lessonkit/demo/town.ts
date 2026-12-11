// Демонстрационная механика на общей сцене города: слышишь место — нажми его квартал, Бомбора дойдёт туда пешком
// и оставит следы. Образец для сцен модулей: один холст (makeTownScene), невидимые кнопки кварталов, награды
// (makeRewards), верный квартал помечен data-go для автоигрока, уборка через kit.onReset.
import type { Kit, Mechanic } from '..'
import { makeTownScene } from '../scene/town'
import { makeRewards } from '../scene/reward'

// Девять мест «По городу» — тот же город, что у такси
const TOWN = ['cafe', 'pharmacy', 'bank', 'hotel', 'museum', 'station', 'park', 'bazaar', 'square']

export const walkLevel: Mechanic<{ goals: string[] }> = (kit: Kit) => (stage, { goals }, done) => {
  kit.fill(stage)
  const card = kit.$(`<div class="lk-goal"></div>`)
  const host = kit.$(`<div class="mapwrap"></div>`)
  stage.replaceChildren(card, host)
  const town = makeTownScene(host, {
    places: TOWN, icons: TOWN.map((k) => kit.IC('city:' + k)), names: TOWN.map((k) => kit.W('city:' + k).ru),
    actor: 'walker', start: 4, reduced: kit.reduced(),
  })
  const rewards = makeRewards(town.scene!, { fx: kit.fx })
  kit.onReset(() => town.destroy())
  let r = 0, busy = false
  const want = () => TOWN.indexOf(goals[r])
  function round() {
    const key = 'city:' + goals[r], w = kit.W(key)
    card.innerHTML = `<b lang="ka">${w.ka}</b><small>${kit.cyr(w.ka)}</small>`
    card.dataset.cur = goals[r]
    town.blks.forEach((b) => { delete b.dataset.go })
    town.blks[want()].dataset.go = '1'
    kit.say(key)
    if (r === 0) kit.later(() => kit.tip(card, 'Нажми это место в городе — Бомбора туда дойдёт', 'below'), 400)
  }
  town.blks.forEach((b, n) => {
    b.onclick = async () => {
      if (busy) return
      if (n !== want()) { kit.fx.bad(); town.mark(n, 'bad'); kit.tip(card, `Это <b>${kit.W('city:' + TOWN[n]).ru}</b>. Ищи: ${kit.W('city:' + goals[r]).ru}`, 'below'); return }
      busy = true; kit.untip(); delete b.dataset.go
      town.mark(n, 'ok')
      await town.walkTo(n)
      rewards.bloom(...town.pinAt(n))
      r++
      if (r < goals.length) { busy = false; round(); return }
      // финал: вечер, гирлянда между первым и последним местом, салют
      rewards.dusk(true)
      rewards.garland(town.pinAt(TOWN.indexOf(goals[0])), town.pinAt(n))
      rewards.fireworks(...town.pinAt(n))
      kit.later(() => { kit.unfill(stage); done() }, 2200)
    }
  })
  round()
}
