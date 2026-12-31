import test from 'node:test'
import assert from 'node:assert/strict'
import { RIDER, breathMarks, burnGold, burnTicks, pickRider, sanitizeRider, seatedRider, shavedCooldown } from './rider.js'
import { DRAGON, dragonTick } from './dragon.js'
import { TROOP_ORDER } from './content.js'

test('only a troop of an owned Dragon can be saved as rider', () => {
  for (const id of TROOP_ORDER) assert.equal(sanitizeRider(true, id), id)
  assert.equal(sanitizeRider(false, 'paysan'), null)
  for (const junk of [undefined, null, 'dragon', 3, {}]) assert.equal(sanitizeRider(true, junk), null)
})

test('picking the seated rider again unseats it', () => {
  assert.equal(pickRider(null, 'soldat'), 'soldat')
  assert.equal(pickRider('soldat', 'paladin'), 'paladin')
  assert.equal(pickRider('soldat', 'soldat'), null)
})

test('nobody rides an egg or a locked troop', () => {
  assert.equal(seatedRider(2, 'paysan', () => true), null)
  assert.equal(seatedRider(3, 'paysan', () => true), 'paysan')
  assert.equal(seatedRider(3, 'paladin', () => false), null)
  assert.equal(seatedRider(3, null, () => true), null)
})

test('only the soldier lengthens the burn', () => {
  assert.equal(burnTicks('soldat'), 8)
  for (const rider of [null, 'paysan', 'chevalier', 'champion', 'paladin']) assert.equal(burnTicks(rider), DRAGON.burnTicks)
})

test('a lengthened burn lasts eight ticks and keeps its marks', () => {
  let state = { strikes: DRAGON.breathEvery - 1, burn: null }
  state = dragonTick(state, 1000, () => 4, RIDER.burnTicks)
  state.burn.crit = true
  let ticks = 0
  while (state.burn) {
    assert.equal(state.burn.crit, true)
    state = dragonTick(state, 1000, () => 4)
    ticks += 1
  }
  assert.equal(ticks, 8)
})

test('only the peasant turns a burn tick into five percent of the reward', () => {
  assert.equal(burnGold('paysan', 1000), 50)
  assert.equal(burnGold('paysan', 3), 1)
  assert.equal(burnGold('paysan', 0), 0)
  assert.equal(burnGold('soldat', 1000), 0)
})

test('only the knight pierces, and only an armoured enemy', () => {
  const args = { critChance: 8, critMult: 3 }
  assert.deepEqual(breathMarks('chevalier', { ...args, armorPct: 40 }), { pierce: true, boost: 1 })
  assert.equal(breathMarks('chevalier', { ...args, armorPct: 0 }).pierce, false)
  assert.equal(breathMarks('soldat', { ...args, armorPct: 40 }).pierce, false)
})

test('the champion rolls the game critical chance, capped at the base multiplier', () => {
  assert.equal(breathMarks('champion', { critChance: 50, critMult: 8, rng: () => 0.49 }).boost, 3)
  assert.equal(breathMarks('champion', { critChance: 50, critMult: 8, rng: () => 0.5 }).boost, 1)
  assert.equal(breathMarks('champion', { critChance: 50, critMult: 2, rng: () => 0 }).boost, 2)
  assert.equal(breathMarks('champion', { critChance: 165, critMult: 3, critMultFactor: 0, rng: () => 0 }).boost, 1)
  assert.equal(breathMarks('paladin', { critChance: 100, critMult: 3, rng: () => 0 }).boost, 1)
})

test('a breath shaves two seconds off a cooldown, never under the running effect', () => {
  assert.equal(shavedCooldown(20000, 0), 2000)
  assert.equal(shavedCooldown(1500, 0), 1500)
  assert.equal(shavedCooldown(9000, 8000), 1000)
  assert.equal(shavedCooldown(8000, 8000), 0)
  assert.equal(shavedCooldown(-50, 0), 0)
})
