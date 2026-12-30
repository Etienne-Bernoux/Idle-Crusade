import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  TIR_ZONE, MANCHE_MS, DECOMPTE_MS, ENCOCHE_MS, BONUS_MS, RECHARGE_MS, MULT_MIN, MULT_MAX, SCORE_PLEIN, POINTS, MARGE,
  tirNeuf, tirDebloque, multDuScore, etoilesDuTir, tirGagne, tirMult, tirSuivant, tirSansBonus, tirRecharge, tirPret, tirRepris,
  planDeTir, placeCible, mancheNeuve, mancheAvance, mancheReprise, ciblesVisibles, multDeSerie, zoneTouchee, decocher,
} from './tir.js'

const TICK = 800
const MOBILE = { w: 375, h: 540 }
const BUREAU = { w: 760, h: 620 }
const GRAINES = Array.from({ length: 200 }, (_, i) => i * 7919)

function enJeu(graine, t = 0) {
  return { ...mancheNeuve(graine), decompte: 0, t }
}

test('the range opens for good once the zone 2 boss has fallen', () => {
  assert.equal(TIR_ZONE, 2)
  assert.equal(tirDebloque(0), false)
  assert.equal(tirDebloque(1), false)
  assert.equal(tirDebloque(2), true)
  assert.equal(tirDebloque(40), true)
})

test('any hit pays the floor, a full score pays the ceiling, nothing pays nothing', () => {
  assert.equal(multDuScore(0), 1)
  assert.equal(multDuScore(POINTS.bord), MULT_MIN)
  assert.equal(multDuScore(SCORE_PLEIN / 2), 1.6)
  assert.equal(multDuScore(SCORE_PLEIN), MULT_MAX)
  assert.equal(multDuScore(SCORE_PLEIN * 10), MULT_MAX)
  assert.equal(multDuScore(NaN), 1)
})

test('a better score never pays less', () => {
  for (let s = 0; s < SCORE_PLEIN + 200; s += 5) assert.ok(multDuScore(s + 5) >= multDuScore(s))
})

test('stars follow the bonus', () => {
  assert.deepEqual([1, 1.2, 1.4, 1.5, 1.7, 1.8, 2].map(etoilesDuTir), [0, 1, 1, 2, 2, 3, 3])
})

test('a won round starts the bonus and the cooldown together', () => {
  const tir = tirGagne(tirNeuf(), 1000, TICK)
  assert.deepEqual(tir, { mult: 1.6, ticks: Math.round(BONUS_MS / TICK), recharge: RECHARGE_MS / TICK, record: 1000 })
  assert.equal(tirMult(tir), 1.6)
  assert.equal(tirPret(tir), false)
})

test('a round without a hit costs nothing', () => {
  const avant = tirNeuf()
  assert.equal(tirGagne(avant, 0, TICK), avant)
  assert.equal(tirPret(avant), true)
})

test('the best score is kept, never lowered', () => {
  const fort = tirGagne(tirNeuf(), 900, TICK)
  assert.equal(tirGagne(fort, 200, TICK).record, 900)
  assert.equal(tirGagne(fort, 1200, TICK).record, 1200)
})

test('the bonus dies on its last tick and is never extended by time', () => {
  let tir = tirGagne(tirNeuf(), 1000, TICK)
  const total = tir.ticks
  for (let i = 1; i < total; i++) {
    tir = tirSuivant(tir)
    assert.equal(tir.ticks, total - i)
    assert.equal(tirMult(tir), 1.6)
  }
  tir = tirSuivant(tir)
  assert.equal(tirMult(tir), 1)
  assert.deepEqual([tir.mult, tir.ticks], [1, 0])
  assert.equal(tirSuivant(tir), tir)
})

test('the cooldown empties by any number of ticks without going under zero', () => {
  const tir = tirGagne(tirNeuf(), 1000, TICK)
  assert.equal(tirRecharge(tir, 1).recharge, tir.recharge - 1)
  assert.equal(tirRecharge(tir, 100000).recharge, 0)
  assert.equal(tirRecharge(tir, 100000).ticks, tir.ticks)
  assert.equal(tirPret(tirRecharge(tir, tir.recharge - 1)), false)
  assert.equal(tirPret(tirRecharge(tir, tir.recharge)), true)
})

test('the bonus is over long before the next round', () => {
  assert.ok(BONUS_MS * 3 <= RECHARGE_MS)
})

test('a new run drops the bonus but keeps cooldown and record', () => {
  const tir = tirGagne(tirNeuf(), 1000, TICK)
  assert.deepEqual(tirSansBonus(tir), { mult: 1, ticks: 0, recharge: tir.recharge, record: 1000 })
})

test('a saved bonus comes back as it was', () => {
  const tir = tirSuivant(tirGagne(tirNeuf(), 1000, TICK))
  assert.deepEqual(tirRepris(JSON.parse(JSON.stringify(tir)), TICK), tir)
})

test('an old, absent or tampered save never grants a bonus or a lock', () => {
  assert.deepEqual(tirRepris(undefined, TICK), tirNeuf())
  assert.deepEqual(tirRepris(null, TICK), tirNeuf())
  assert.deepEqual(tirRepris('x', TICK), tirNeuf())
  assert.deepEqual(tirRepris({ mult: 'a', ticks: NaN, recharge: {}, record: null }, TICK), tirNeuf())
  assert.deepEqual(tirRepris({ mult: 900, ticks: 1e9, recharge: 1e9, record: 5 }, TICK),
    { mult: MULT_MAX, ticks: Math.round(BONUS_MS / TICK), recharge: RECHARGE_MS / TICK, record: 5 })
  assert.deepEqual(tirRepris({ mult: 1, ticks: 20, recharge: -4, record: -1 }, TICK), tirNeuf())
})

test('the golden target drawn on top of another takes the arrow', () => {
  const place = { taille: 'large', mode: 'surgit', x: 0.5, y: 0.4, ne: 0, duree: 5000 }
  const manche = { ...enJeu(1, 1000), plan: [{ ...place, id: 0 }, { ...place, id: 1, taille: 'doree', x: 0.55 }] }
  const { x, y } = placeCible(manche.plan[0], 1000, BUREAU)
  const { tir } = decocher(manche, { x, y }, BUREAU)
  assert.equal(tir.cible.id, 1)
  assert.equal(tir.points, POINTS.doree)
})

test('time spent away shortens the cooldown but never the bonus nor below zero', () => {
  const tir = { mult: 1.6, ticks: 20, recharge: 100, record: 900 }
  assert.deepEqual(tirRepris(tir, TICK, 40 * TICK), { ...tir, recharge: 60 })
  assert.deepEqual(tirRepris(tir, TICK, 3600000), { ...tir, recharge: 0 })
  assert.deepEqual(tirRepris(tir, TICK, -5000), tir)
  assert.deepEqual(tirRepris(tir, TICK, NaN), tir)
})

test('the same seed draws the same targets, another seed draws others', () => {
  assert.deepEqual(planDeTir(12), planDeTir(12))
  assert.notDeepEqual(planDeTir(12), planDeTir(13))
})

test('each round has one golden target, gone before the end', () => {
  for (const g of GRAINES) {
    const dorees = planDeTir(g).filter(c => c.taille === 'doree')
    assert.equal(dorees.length, 1)
    assert.ok(dorees[0].ne >= 4000 && dorees[0].ne + dorees[0].duree <= MANCHE_MS)
  }
})

test('there is always something to shoot at, and more and more of it', () => {
  for (const g of GRAINES) {
    for (let t = 200; t < MANCHE_MS; t += 100) assert.ok(ciblesVisibles(enJeu(g, t), MOBILE).length >= 1, `${g} at ${t}`)
    const nees = (de, a) => planDeTir(g).filter(c => c.ne >= de && c.ne < a).length
    assert.ok(nees(0, 4000) < nees(4000, 8000))
    assert.ok(nees(4000, 8000) / 4 < nees(8600, 11600) / 3)
  }
})

test('every target is a comfortable tap and stays inside the field in height', () => {
  for (const champ of [{ w: 320, h: 380 }, MOBILE, BUREAU]) {
    for (const g of GRAINES.slice(0, 40)) {
      for (const c of planDeTir(g)) {
        for (let t = c.ne; t <= c.ne + c.duree; t += 90) {
          const p = placeCible(c, t, champ)
          assert.ok(p.r * 2 >= 44)
          assert.ok(p.y - p.r >= 0 && p.y + p.r <= champ.h * 0.8, `${p.y} ${p.r} in ${champ.h}`)
        }
      }
    }
  }
})

test('the first target waits still in the middle, for a player who cannot read', () => {
  const [premiere] = planDeTir(5)
  const debut = placeCible(premiere, 400, MOBILE)
  assert.equal(debut.x, MOBILE.w / 2)
  assert.deepEqual(debut, placeCible(premiere, 2000, MOBILE))
})

test('a sliding target crosses the whole field', () => {
  const c = planDeTir(5).find(x => x.mode === 'glisse')
  const xs = [placeCible(c, c.ne, MOBILE).x, placeCible(c, c.ne + c.duree, MOBILE).x].sort((a, b) => a - b)
  assert.ok(xs[0] < 0 && xs[1] > MOBILE.w)
  assert.equal(placeCible(c, c.ne - 1, MOBILE), null)
  assert.equal(placeCible(c, c.ne + c.duree + 1, MOBILE), null)
})

test('the countdown holds the clock, then the round lasts its time and stops', () => {
  let m = mancheNeuve(1)
  m = mancheAvance(m, DECOMPTE_MS)
  assert.equal(m.t, 0)
  assert.equal(m.decompte, 0)
  m = mancheAvance(m, MANCHE_MS - 1)
  assert.equal(m.finie, false)
  m = mancheAvance(m, 50)
  assert.equal(m.finie, true)
  assert.equal(m.t, MANCHE_MS)
  assert.equal(mancheAvance(m, 50), m)
})

test('a resumed round keeps its score and its time, behind a new countdown', () => {
  const m = { ...enJeu(1, 5000), score: 300, serie: 4 }
  assert.deepEqual(mancheReprise(m), { ...m, decompte: DECOMPTE_MS })
  const finie = { ...m, finie: true }
  assert.equal(mancheReprise(finie), finie)
})

test('the centre pays more than the ring, the ring more than the edge', () => {
  assert.equal(zoneTouchee(0, 40), 'mouche')
  assert.equal(zoneTouchee(20, 40), 'anneau')
  assert.equal(zoneTouchee(38, 40), 'bord')
  assert.equal(zoneTouchee(40 + MARGE, 40), 'bord')
  assert.equal(zoneTouchee(41 + MARGE, 40), null)
  assert.ok(POINTS.mouche > POINTS.anneau && POINTS.anneau > POINTS.bord && POINTS.doree > POINTS.mouche)
})

test('a hit scores, removes the target and grows the streak', () => {
  const m = enJeu(1, 400)
  const { manche, tir } = decocher(m, { x: MOBILE.w / 2, y: 0.36 * MOBILE.h }, MOBILE)
  assert.equal(tir.zone, 'mouche')
  assert.equal(tir.cible.id, 0)
  assert.equal(manche.score, POINTS.mouche)
  assert.equal(manche.serie, 1)
  assert.ok(!ciblesVisibles(manche, MOBILE).some(c => c.id === 0))
})

test('three hits in a row double the points, six triple them', () => {
  assert.deepEqual([0, 1, 2, 3, 5, 6, 20].map(multDeSerie), [1, 1, 1, 2, 2, 3, 3])
  const { manche, tir } = decocher({ ...enJeu(1, 400), serie: 2 }, { x: MOBILE.w / 2, y: 0.36 * MOBILE.h }, MOBILE)
  assert.equal(tir.mult, 2)
  assert.equal(manche.score, POINTS.mouche * 2)
})

test('a miss costs the streak, not the score', () => {
  const { manche, tir } = decocher({ ...enJeu(1, 400), serie: 5, meilleure: 5, score: 400 }, { x: 2, y: MOBILE.h - 2 }, MOBILE)
  assert.equal(tir.zone, null)
  assert.equal(manche.serie, 0)
  assert.equal(manche.meilleure, 5)
  assert.equal(manche.score, 400)
})

test('the golden target pays the same wherever it is hit', () => {
  const doree = planDeTir(3).find(c => c.taille === 'doree')
  const m = { ...enJeu(3, doree.ne + doree.duree / 2), plan: [doree] }
  const p = placeCible(doree, m.t, MOBILE)
  assert.equal(decocher(m, { x: p.x + p.r, y: p.y }, MOBILE).tir.points, POINTS.doree)
})

test('no arrow leaves during the countdown, while nocking or after the end', () => {
  const point = { x: MOBILE.w / 2, y: 0.36 * MOBILE.h }
  assert.equal(decocher(mancheNeuve(1), point, MOBILE).tir, null)
  const { manche } = decocher(enJeu(1, 400), { x: 1, y: 1 }, MOBILE)
  assert.equal(decocher(mancheAvance(manche, ENCOCHE_MS - 1), point, MOBILE).tir, null)
  assert.equal(decocher(mancheAvance(manche, ENCOCHE_MS), point, MOBILE).tir.zone, 'mouche')
  assert.equal(decocher({ ...enJeu(1, 400), finie: true }, point, MOBILE).tir, null)
})

const GRAINES_MEUTE = Array.from({ length: 200 }, (_, i) => i + 1)
const dorees = plan => plan.filter(c => c.taille === 'doree')

test('the pack adds golden targets on top of the same base plan, all gone before the end', () => {
  for (const graine of GRAINES_MEUTE) {
    const base = planDeTir(graine)
    assert.equal(dorees(base).length, 1)
    for (const nombre of [2, 3]) {
      const plan = planDeTir(graine, { dorees: nombre })
      assert.equal(dorees(plan).length, nombre)
      assert.deepEqual(plan.slice(0, base.length).map(({ lune, ...c }) => c), base)
      assert.ok(plan.every(c => c.ne + c.duree <= MANCHE_MS || c.taille !== 'doree'))
    }
  }
})

test('bigger targets are a quarter wider, stay in the narrowest field and still count at their edge', () => {
  const champ = { w: 320, h: 360 }
  for (const graine of GRAINES_MEUTE.slice(0, 20)) {
    const plan = planDeTir(graine, { dorees: 3, cibleMult: 1.25 })
    plan.forEach((cible) => {
      const t = cible.ne + cible.duree / 2
      const place = placeCible(cible, t, champ)
      const petite = placeCible({ ...cible, gros: 1 }, t, champ)
      assert.equal(place.r, petite.r * 1.25)
      assert.ok(place.y - place.r >= 0 && place.y <= champ.h, `${graine} ${cible.id}`)
      if (cible.mode === 'surgit') assert.ok(place.x - place.r >= 0 && place.x + place.r <= champ.w, `${graine} ${cible.id}`)
    })
  }
  const manche = { ...mancheNeuve(1, { cibleMult: 1.25 }), decompte: 0, t: 1000 }
  const [premiere] = ciblesVisibles(manche, champ)
  assert.equal(decocher(manche, { x: premiere.place.x + premiere.place.r, y: premiere.place.y }, champ).tir.zone, 'bord')
})

test('more golden targets never push the bonus past its cap', () => {
  assert.equal(multDuScore(POINTS.doree * 3 * 3 + SCORE_PLEIN), MULT_MAX)
})
