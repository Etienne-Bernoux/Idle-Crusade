import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DRAGON, buyDragon, dragonHit, dragonSize, dragonTick, feedPlan, nextDragonSize, sanitizeDragonLevel } from './dragon.js'
import { TROOPS } from './content.js'
import { bulkCost, maxAffordable } from './economy.js'
import { milestoneMult } from './upgrades.js'

test('the Dragon costs 100 legend points and is bought once', () => {
  assert.deepEqual(buyDragon(false, 130), { points: 30 })
  assert.equal(buyDragon(false, 99), null)
  assert.equal(buyDragon(true, 500), null)
})

test('a level without the unlock is dropped', () => {
  assert.equal(sanitizeDragonLevel(true, 12.7), 12)
  assert.equal(sanitizeDragonLevel(false, 12), 0)
  assert.equal(sanitizeDragonLevel(true, -3), 0)
  assert.equal(sanitizeDragonLevel(true, 'x'), 0)
})

test('the size grows at levels 1, 10 and 25', () => {
  assert.deepEqual([0, 1, 9, 10, 24, 25, 80].map(l => dragonSize(l)?.id ?? null),
    [null, 'dragonnet', 'dragonnet', 'drake', 'drake', 'grand', 'grand'])
  assert.equal(nextDragonSize(0).id, 'dragonnet')
  assert.equal(nextDragonSize(10).id, 'grand')
  assert.equal(nextDragonSize(25), null)
})

test('the hit grows with the level and doubles at troop milestones', () => {
  assert.equal(dragonHit(0), 0)
  assert.equal(dragonHit(1), 137500)
  assert.equal(dragonHit(24), 425000)
  assert.equal(dragonHit(25), 875000)
})

test('hit plus burn is worth about a Paladin line bought with the same gold', () => {
  for (const level of [1, 10, 25, 50, 100]) {
    const gold = bulkCost(DRAGON.baseCost, 0, level)
    const paladins = maxAffordable(TROOPS.paladin.baseCost, 0, gold).count
    const line = paladins * TROOPS.paladin.dps * milestoneMult(paladins)
    const ratio = 2 * dragonHit(level) / line
    assert.ok(ratio > 0.7 && ratio < 1.9, `level ${level}: ${ratio}`)
  }
})

test('feeding is priced like a troop, well above the Paladin', () => {
  assert.ok(DRAGON.baseCost >= 10 * TROOPS.paladin.baseCost)
  assert.deepEqual(feedPlan('x1', 0, 1000000), { count: 1, cost: 1000000, displayCost: 1000000, displayQty: 1 })
  assert.equal(feedPlan('x1', 0, 999999).count, 0)
  assert.equal(feedPlan('x10', 0, 30000000).count, 10)
  assert.equal(feedPlan('max', 0, 2150000).count, 2)
})

test('the tenth strike breathes, then the burn lasts five ticks', () => {
  let state = { strikes: 0, burn: null }
  const seen = []
  for (let tick = 1; tick <= 20; tick++) {
    state = dragonTick(state, 1000, () => 7)
    seen.push([state.breathes, state.damage])
  }
  assert.deepEqual(seen.map(([b]) => b).flatMap((b, i) => b ? [i + 1] : []), [10, 20])
  assert.deepEqual(seen.map(([, d]) => d), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0, 0])
})

test('a new breath refreshes the burn without stacking', () => {
  const state = dragonTick({ strikes: 9, burn: { damage: 3, left: 2 } }, 1000, () => 8)
  assert.equal(state.damage, 3)
  assert.deepEqual(state.burn, { damage: 8, left: 5 })
})

test('a dead enemy takes no burn and the breath waits for a living one', () => {
  const dead = dragonTick({ strikes: 9, burn: { damage: 3, left: 2 } }, 0, () => 8)
  assert.equal(dead.damage, 0)
  assert.equal(dead.breathes, false)
  assert.equal(dead.strikes, 10)
  assert.equal(dragonTick({ strikes: dead.strikes, burn: null }, 50, () => 8).breathes, true)
})
