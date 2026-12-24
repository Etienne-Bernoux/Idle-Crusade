import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MAX_FIGURES, figureCount, bannerCount, armyRanks } from './army.js'
import { MILESTONES } from './upgrades.js'

test('one figurine per order of magnitude owned', () => {
  assert.equal(figureCount(1), 1)
  assert.equal(figureCount(9), 1)
  assert.equal(figureCount(10), 2)
  assert.equal(figureCount(99), 2)
  assert.equal(figureCount(100), 3)
  assert.equal(figureCount(999), 3)
  assert.equal(figureCount(1000), 4)
})

test('figurines are capped', () => {
  assert.equal(figureCount(10000), MAX_FIGURES)
  assert.equal(figureCount(1e30), MAX_FIGURES)
})

test('no figurine without a full unit', () => {
  assert.equal(figureCount(0), 0)
  assert.equal(figureCount(undefined), 0)
  assert.equal(figureCount(-3), 0)
})

test('one banner per damage milestone reached', () => {
  MILESTONES.forEach((m, i) => {
    assert.equal(bannerCount(m - 1), i)
    assert.equal(bannerCount(m), i + 1)
  })
})

test('one rank per owned tier, in the given order', () => {
  assert.deepEqual(
    armyRanks({ paysan: 12, soldat: 0, chevalier: 1 }, ['paysan', 'soldat', 'chevalier', 'champion']),
    [
      { id: 'paysan', figures: 2, banners: 0 },
      { id: 'chevalier', figures: 1, banners: 0 },
    ],
  )
})
