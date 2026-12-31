import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TROOP_LEGENDS, TROOP_LEGEND_COST, sanitizeTroopLegends, buyTroopLegend, legendarySkins, jacquerieTramples, chargedWaves, lancesRain, geantCrushes, jugementRises, legendAwake, fourthStar } from './legende-troupes.js'
import { TROOP_ORDER } from './content.js'
import { RANK_LEVELS } from './upgrades.js'

const trained = Object.fromEntries(TROOP_ORDER.map(id => [id, RANK_LEVELS.at(-1)]))

test('one upgrade per troop, a hundred points each', () => {
  assert.deepEqual(TROOP_LEGENDS.map(l => l.troop), TROOP_ORDER)
  assert.equal(TROOP_LEGEND_COST, 100)
  assert.ok(TROOP_LEGENDS.every(l => l.cost === TROOP_LEGEND_COST))
})

test('buying spends the cost and records the upgrade', () => {
  assert.deepEqual(buyTroopLegend([], 'jacquerie', 130, trained), { owned: ['jacquerie'], points: 30 })
  assert.deepEqual(buyTroopLegend(['jacquerie'], 'charge', 100, trained), { owned: ['jacquerie', 'charge'], points: 0 })
})

test('buying is refused short of points, twice or unknown', () => {
  assert.equal(buyTroopLegend([], 'jacquerie', 99, trained), null)
  assert.equal(buyTroopLegend(['jacquerie'], 'jacquerie', 500, trained), null)
  assert.equal(buyTroopLegend([], 'jacquerie', 500, {}), null)
})

test('the fourth star needs the three training stars of its troop', () => {
  const short = { paysan: RANK_LEVELS.at(-1) - 1 }
  assert.equal(buyTroopLegend([], 'jacquerie', 500, short), null)
  assert.equal(buyTroopLegend([], 'charge', 500, { paysan: RANK_LEVELS.at(-1) }), null)
})

test('the fourth star is offered once the legend is known, kept asleep under three stars and lit at three', () => {
  const short = { paysan: RANK_LEVELS.at(-1) - 1 }
  assert.equal(fourthStar('paysan', [], trained, false), null)
  assert.equal(fourthStar('paysan', [], trained, true), 'missing')
  assert.equal(fourthStar('paysan', ['jacquerie'], short, true), 'asleep')
  assert.equal(fourthStar('paysan', ['jacquerie'], {}, false), 'asleep')
  assert.equal(fourthStar('paysan', ['jacquerie'], trained, false), 'awake')
})

test('sanitizing keeps known ids once', () => {
  assert.deepEqual(sanitizeTroopLegends(['charge', 'x', 'charge']), ['charge'])
  assert.deepEqual(sanitizeTroopLegends(undefined), [])
})

test('an owned upgrade replaces the final rank look of its troop and nothing else', () => {
  const troops = { paysan: { spriteUrl: 'a', finalSpriteUrl: 'b' }, soldat: { spriteUrl: 'c', finalSpriteUrl: 'd' } }
  const out = legendarySkins(troops, ['jacquerie'], { paysan_legende: 'z', soldat_legende: 'y' })
  assert.deepEqual(out.paysan, { spriteUrl: 'a', finalSpriteUrl: 'z' })
  assert.deepEqual(out.soldat, troops.soldat)
  assert.equal(troops.paysan.finalSpriteUrl, 'b')
})

test('the jacquerie tramples every fifth wave, never the boss', () => {
  const base = { owned: ['jacquerie'], fighting: { paysan: 1 }, trained, waves: 10 }
  assert.deepEqual([4, 5, 6, 10].map(wave => jacquerieTramples({ ...base, wave })), [false, true, false, false])
  assert.equal(jacquerieTramples({ ...base, wave: 5, owned: [] }), false)
  assert.equal(jacquerieTramples({ ...base, wave: 5, fighting: { paysan: 0 } }), false)
})

test('the great charge fells five waves at the gate of a zone and leaves the boss', () => {
  const base = { owned: ['charge'], fighting: { chevalier: 1 }, trained, wave: 1, waves: 10 }
  assert.equal(chargedWaves(base), 5)
  assert.equal(chargedWaves({ ...base, waves: 4 }), 3)
  assert.equal(chargedWaves({ ...base, wave: 2 }), 0)
  assert.equal(chargedWaves({ ...base, owned: [] }), 0)
  assert.equal(chargedWaves({ ...base, fighting: { chevalier: 0 } }), 0)
})

test('the rain of spears tears eight percent off an announcing boss and never finishes it', () => {
  const base = { owned: ['lances'], fighting: { soldat: 1 }, trained, hp: 750, hpMax: 1000 }
  assert.equal(lancesRain(base), 670)
  assert.equal(lancesRain({ ...base, hp: 50 }), 1)
  assert.equal(lancesRain({ ...base, hp: 0 }), null)
  assert.equal(lancesRain({ ...base, owned: [] }), null)
  assert.equal(lancesRain({ ...base, fighting: { soldat: 0 } }), null)
})

test('the giant tears a quarter off a boss at sixty percent, once, and never finishes it', () => {
  const base = { owned: ['geant'], fighting: { champion: 1 }, trained, hp: 600, hpMax: 1000, crushed: false }
  assert.equal(geantCrushes(base), 350)
  assert.equal(geantCrushes({ ...base, hp: 601 }), null)
  assert.equal(geantCrushes({ ...base, hp: 100 }), 1)
  assert.equal(geantCrushes({ ...base, crushed: true }), null)
  assert.equal(geantCrushes({ ...base, owned: [] }), null)
  assert.equal(geantCrushes({ ...base, fighting: { champion: 0 } }), null)
})

test('the judgment rises once per boss and needs a paladin fighting', () => {
  const base = { owned: ['jugement'], fighting: { paladin: 1 }, trained, judged: false }
  assert.equal(jugementRises(base), true)
  assert.equal(jugementRises({ ...base, judged: true }), false)
  assert.equal(jugementRises({ ...base, owned: [] }), false)
  assert.equal(jugementRises({ ...base, fighting: { paladin: 0 } }), false)
})

test('no power wakes before the final rank of its troop', () => {
  const short = Object.fromEntries(TROOP_ORDER.map(id => [id, RANK_LEVELS.at(-1) - 1]))
  const owned = TROOP_LEGENDS.map(l => l.id)
  const fighting = Object.fromEntries(TROOP_ORDER.map(id => [id, 1]))
  const asleep = { owned, fighting, trained: short }
  assert.equal(jacquerieTramples({ ...asleep, wave: 5, waves: 10 }), false)
  assert.equal(chargedWaves({ ...asleep, wave: 1, waves: 10 }), 0)
  assert.equal(lancesRain({ ...asleep, hp: 750, hpMax: 1000 }), null)
  assert.equal(geantCrushes({ ...asleep, hp: 600, hpMax: 1000, crushed: false }), null)
  assert.equal(jugementRises({ ...asleep, judged: false }), false)
  for (const id of owned) assert.deepEqual([legendAwake(id, short), legendAwake(id, trained)], [false, true])
})
