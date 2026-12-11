import { describe, it, expect, beforeEach } from 'vitest'
import { makeTaxiScene, leg, plan, stopPos, HV, B } from './diorama'

// Такси в диораме «По городу»: «налево» — четверть оборота влево и квартал вперёд; ошибка (гудок) машину не двигает.
const norm = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const PLACES = ['cafe', 'pharmacy', 'bank', 'hotel', 'museum', 'station', 'park', 'bazaar', 'square']

function scene(reduced = true) {
  const host = document.createElement('div')
  document.body.append(host)
  const car: any = { x: 1, y: 3, h: 0 }
  const sc = makeTaxiScene(host, { places: PLACES, icons: PLACES.map(() => '<svg viewBox="0 0 64 64"></svg>'), names: PLACES, car, reduced } as any)
  return { host, car, sc }
}

describe('city taxi diorama', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    // jsdom не рисует canvas: сцена считает движение и без картинки
    HTMLCanvasElement.prototype.getContext = (() => null) as never
  })

  it('a left turn turns the taxi a quarter to the left and moves it one block on', async () => {
    const { sc, car } = scene()
    const before = sc.pose()
    expect(before.node).toEqual([1, 3])
    await sc.drive(-1)
    const after = sc.pose()
    expect(norm(after.ang - before.ang)).toBeCloseTo(-Math.PI / 2, 3)
    expect(after.h).toBe(3)
    expect(after.node).toEqual([0, 3])
    // стоит у стоп-линии следующего перекрёстка, в своей полосе
    const [sx, sy] = stopPos([0, 3 * B], HV[3])
    expect(after.x).toBeCloseTo(sx, 3)
    expect(after.y).toBeCloseTo(sy, 3)
    // поза запоминается для следующей поездки урока
    expect(car.pose.ang).toBeCloseTo(after.ang, 6)
  })

  it('right and straight turn the other way and not at all', async () => {
    const { sc } = scene()
    const a0 = sc.pose().ang
    await sc.drive(1)
    expect(norm(sc.pose().ang - a0)).toBeCloseTo(Math.PI / 2, 3)
    const a1 = sc.pose().ang
    await sc.drive(0)
    expect(norm(sc.pose().ang - a1)).toBeCloseTo(0, 3)
  })

  it('a wrong answer (honk) leaves the taxi where it stands', async () => {
    const { sc } = scene()
    const before = sc.pose()
    sc.honk()
    await new Promise(r => setTimeout(r, 50))
    expect(sc.pose()).toEqual(before)
  })

  it('the turn is a curve: the heading swings gradually to the left, not in one jump', () => {
    const from = stopPos([B, 3 * B], HV[0])
    const p = plan(leg(from, [B, 3 * B], HV[0], -1).segs)
    const a0 = p.at(0).ang
    const steps = Array.from({ length: 21 }, (_, k) => norm(p.at((p.T * k) / 20).ang - a0))
    expect(steps[20]).toBeCloseTo(-Math.PI / 2, 2)
    // по дороге есть промежуточные углы, и курс не поворачивает вправо
    expect(steps.some(a => a < -0.3 && a > -1.2)).toBe(true)
    for (let k = 1; k < steps.length; k++) expect(steps[k]).toBeLessThanOrEqual(steps[k - 1] + 1e-6)
  })

  it('every place is a button with its name', () => {
    const { host } = scene()
    const blks = [...host.querySelectorAll('.blk')]
    expect(blks).toHaveLength(9)
    expect(blks.map(b => b.getAttribute('aria-label'))).toEqual(PLACES)
  })
})
