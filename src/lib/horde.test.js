import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hordeSize, hordeHolds, hordeFoes, drawHordeGolden, hordeEnemy, sanitizeHorde, HORDE_SPRITES } from './horde.js'
import { serialize } from './save.js'

const coup = { legendeCount: 1, damage: 100, hpMax: 100, wave: 2, waves: 10 }
const mobs = [{ name: 'a', hpMax: 10, gold: 1 }, { name: 'b', hpMax: 20, gold: 2 }, { name: 'c', hpMax: 30, gold: 3 }]

test('a one-hit kill after the first legend merges every remaining normal wave', () => {
  assert.equal(hordeSize(coup), 8)
})

test('no horde before the first legend, below full life damage or with one wave left', () => {
  assert.equal(hordeSize({ ...coup, legendeCount: 0 }), 0)
  assert.equal(hordeSize({ ...coup, damage: 99 }), 0)
  assert.equal(hordeSize({ ...coup, wave: 9 }), 0)
  assert.equal(hordeSize({ ...coup, wave: 8 }), 2)
})

test('a horde only holds where it ends right before the boss', () => {
  const horde = { vagues: 8, dorees: [] }
  assert.equal(hordeHolds(horde, { legendeCount: 1, wave: 2, waves: 10 }), true)
  assert.equal(hordeHolds(horde, { legendeCount: 0, wave: 2, waves: 10 }), false)
  assert.equal(hordeHolds(horde, { legendeCount: 1, wave: 3, waves: 10 }), false)
  assert.equal(hordeHolds({ vagues: 9 }, { legendeCount: 1, wave: 1, waves: 10 }), false)
  assert.equal(hordeHolds(null, { legendeCount: 1, wave: 2, waves: 10 }), false)
})

test('the horde takes the waves that would have come, in rotation', () => {
  assert.deepEqual(hordeFoes(mobs, 1, 4).map(m => m.name), ['c', 'a', 'b', 'c'])
  assert.deepEqual(hordeFoes(mobs, -4, 2).map(m => m.name), ['a', 'b'])
})

test('life and gold add up, golden waves pay their multiplier', () => {
  const foe = hordeEnemy(hordeFoes(mobs, -1, 4), [1], 10)
  assert.equal(foe.hpMax, 70)
  assert.equal(foe.gold, 25)
  assert.equal(foe.goldUnite, 1)
  assert.equal(foe.horde, 4)
  assert.equal(foe.name, 'a')
  assert.equal(hordeEnemy(hordeFoes(mobs, -1, 17)).pack.length, HORDE_SPRITES)
})

test('the horde keeps which waves were rolled golden, not how many', () => {
  const foe = { hpMax: 10, gold: 2 }
  assert.deepEqual(hordeEnemy([foe, foe, foe], [0, 2], 3).dorees, [0, 2])
  assert.deepEqual(hordeEnemy([foe, foe, foe]).dorees, [])
})

test('each merged wave gets its own golden draw and keeps the vein going', () => {
  const meta = { goldenMult: 10, goldenVein: 2 }
  const rolls = [0.99, 0, 0.99]
  assert.deepEqual(drawHordeGolden(meta, 0, 5, () => rolls.shift() ?? 0.99), { dorees: [1, 2, 3], vein: 0 })
  assert.deepEqual(drawHordeGolden({ goldenMult: 1 }, 0, 3), { dorees: [], vein: 0 })
})

test('a saved horde is kept, a broken one is dropped', () => {
  assert.deepEqual(sanitizeHorde(serialize({ horde: { vagues: 5, dorees: [0, 9, 'x'] } }).horde), { vagues: 5, dorees: [0] })
  assert.deepEqual(sanitizeHorde({ vagues: 5 }), { vagues: 5, dorees: null })
  assert.equal(sanitizeHorde({ vagues: 1 }), null)
  assert.equal(sanitizeHorde(serialize({}).horde), null)
})
