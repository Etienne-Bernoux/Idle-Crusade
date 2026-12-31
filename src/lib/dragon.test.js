import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DRAGON, appetiteMult, buyDragon, crackStage, dragonCanEat, dragonPart, dragonShare, dragonSize, dragonTick, eatBoss, feedRelic,
  nextDragonSize, nextScaleTier, sanitizeDragonBosses, sanitizeScales, scaleTier,
} from './dragon.js'

test('the Dragon costs 100 legend points and is bought once', () => {
  assert.deepEqual(buyDragon(false, 130), { points: 30 })
  assert.equal(buyDragon(false, 99), null)
  assert.equal(buyDragon(true, 500), null)
})

test('each beaten boss is one growth step, up to the cap, once unlocked', () => {
  assert.equal(eatBoss(true, 0), 1)
  assert.equal(eatBoss(true, 24), 25)
  assert.equal(eatBoss(true, DRAGON.cap), DRAGON.cap)
  assert.equal(eatBoss(false, 5), 0)
})

test('an egg cracks twice, hatches at 3, then grows at 10 and 25', () => {
  assert.deepEqual([0, 2, 3, 9, 10, 24, 25, 60].map(n => dragonSize(n)?.id ?? null),
    [null, null, 'dragonnet', 'dragonnet', 'drake', 'drake', 'grand', 'grand'])
  assert.deepEqual([0, 1, 2, 3].map(crackStage), [0, 1, 2, 2])
  assert.equal(nextDragonSize(0).bosses, 3)
  assert.equal(nextDragonSize(10).id, 'grand')
  assert.equal(nextDragonSize(25), null)
})

test('the share of the army hit rises with every stage and stays under 60 %', () => {
  assert.deepEqual([0, 2, 3, 6, 9, 10, 17, 24, 25, 40, 60].map(n => Math.round(100 * dragonShare(n, 0))),
    [0, 0, 10, 13, 16, 20, 23, 27, 30, 34, 40])
  assert.equal(dragonShare(60, 300), 0.6)
  assert.equal(dragonShare(60, 100000), 0.6)
  assert.equal(dragonShare(2, 300), 0)
  for (let n = 1; n <= DRAGON.cap; n++) assert.ok(dragonShare(n, 0) >= dragonShare(n - 1, 0), `boss ${n}`)
})

test('the Dragon part of a hit is its share of the army alone', () => {
  assert.equal(dragonPart(1300, 0.3), 300)
  assert.equal(dragonPart(1000, 0), 0)
})

test('scales make five tiers, each adding four points', () => {
  assert.deepEqual([0, 9, 10, 30, 75, 150, 300].map(scaleTier), [0, 0, 1, 2, 3, 4, 5])
  assert.equal(nextScaleTier(12).name, 'Jade')
  assert.equal(nextScaleTier(300), null)
  assert.equal(Math.round(100 * (dragonShare(3, 10) - dragonShare(3, 0))), 4)
})

test('each swallowed boss multiplies the army by the Pantheon rate, egg included, up to the cap', () => {
  assert.equal(appetiteMult(0, 1.2), 1)
  assert.equal(appetiteMult(1, 1.2), 1.2)
  assert.equal(appetiteMult(2, 1.3), 1.3 ** 2)
  assert.equal(appetiteMult(12, 1.2), 1.2 ** 12)
  assert.equal(appetiteMult(DRAGON.cap + 5, 1.2), 1.2 ** DRAGON.cap)
})

test('only a hatched Dragon eats, never a mythic, and not past the last tier', () => {
  assert.equal(dragonCanEat(2, 0, 'commun'), false)
  assert.equal(dragonCanEat(3, 0, 'commun'), true)
  assert.equal(dragonCanEat(3, 0, 'mythique'), false)
  assert.equal(dragonCanEat(3, 300, 'commun'), false)
})

test('a meal takes the least forged copy of the sort and fills the gauge by rarity', () => {
  const bag = [
    { uid: 1, defId: 'a', rarity: 'legendaire', level: 2 },
    { uid: 2, defId: 'a', rarity: 'legendaire' },
    { uid: 3, defId: 'a', rarity: 'commun' },
    { uid: 4, defId: 'b', rarity: 'mythique' },
  ]
  const meal = feedRelic(bag, 'a:legendaire', 3, 5)
  assert.equal(meal.relic.uid, 2)
  assert.equal(meal.scales, 15)
  assert.deepEqual(meal.inventory.map(r => r.uid), [1, 3, 4])
  assert.equal(feedRelic(bag, 'a:commun', 3, 0).scales, 1)
  assert.equal(feedRelic(bag, 'b:mythique', 3, 0), null)
  assert.equal(feedRelic(bag, 'a:commun', 2, 0), null)
  assert.equal(feedRelic(bag, 'z:commun', 3, 0), null)
  assert.equal(feedRelic(bag, 'a:legendaire', 3, 295).scales, 300)
})

test('a saved count is cleaned, and dropped without the unlock', () => {
  assert.equal(sanitizeDragonBosses(true, 12.7), 12)
  assert.equal(sanitizeDragonBosses(true, 999), DRAGON.cap)
  assert.equal(sanitizeDragonBosses(true, -3), 0)
  assert.equal(sanitizeDragonBosses(true, 'x'), 0)
  assert.equal(sanitizeDragonBosses(false, 12), 0)
  assert.equal(sanitizeScales(true, 41.9), 41)
  assert.equal(sanitizeScales(true, undefined), 0)
  assert.equal(sanitizeScales(false, 41), 0)
})

test('a Dragon fed with gold keeps the size it had', () => {
  assert.deepEqual([0, 1, 9, 10, 24, 25, 1000].map(l => sanitizeDragonBosses(true, undefined, l)),
    [0, 3, 3, 10, 10, 25, 25])
  assert.equal(sanitizeDragonBosses(true, 1, 1000), 1)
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
