import { test } from 'node:test'
import assert from 'node:assert/strict'
import { STALL_SECONDS, secondsToKill, croisadeBuys, nextHerald } from './depart.js'
import { ROOT_ID, ECHO_BASE_COST, nodeById, branchNodes, TREE } from './tree.js'

const stalled = STALL_SECONDS + 1

test('time to kill follows the damage dealt per tick', () => {
  assert.equal(secondsToKill(1000, 10, 800), 80)
})

test('an empty army is the player clicking, not a stall', () => {
  assert.equal(secondsToKill(1000, 0, 800), 0)
})

test('no herald while the army is not stalling', () => {
  assert.equal(nextHerald({ seconds: STALL_SECONDS, croisadeCount: 3, legendePoints: 15 }), null)
})

test('no herald when stalling with nothing to buy', () => {
  assert.equal(nextHerald({ seconds: stalled }), null)
})

test('the Croisade wins over the Légende when both pay', () => {
  assert.equal(nextHerald({ seconds: stalled, croisadeCount: 1, legendePoints: 15 }), 'croisade')
})

test('the herald points to the Légende when the Croisade buys nothing', () => {
  assert.equal(nextHerald({ seconds: stalled, legendePoints: 1 }), 'legende')
})

test('a shown herald survives a small dip and leaves on a clear one', () => {
  const args = { current: 'croisade', croisadeCount: 1 }
  assert.equal(nextHerald({ ...args, seconds: STALL_SECONDS - 1 }), 'croisade')
  assert.equal(nextHerald({ ...args, seconds: STALL_SECONDS / 2 }), null)
})

test('a shown herald leaves once nothing is left to buy', () => {
  assert.equal(nextHerald({ current: 'croisade', seconds: stalled }), null)
})

test('a Croisade buys the unlockable nodes the pending Gloire newly affords', () => {
  const cost = nodeById(ROOT_ID).cost
  assert.deepEqual(croisadeBuys(0, cost).map(a => a.id), [ROOT_ID])
  assert.deepEqual(croisadeBuys(0, cost - 1), [])
})

test('a node already affordable with banked Gloire is not bought by the Croisade', () => {
  assert.deepEqual(croisadeBuys(nodeById(ROOT_ID).cost, 1), [])
})

test('a Croisade does not buy a node whose prerequisites are missing', () => {
  assert.deepEqual(croisadeBuys(0, 100000).map(a => a.id), [ROOT_ID])
})

test('every listed node has a picture and a name', () => {
  const buys = croisadeBuys(0, 100000, [ROOT_ID])
  assert.ok(buys.length > 1)
  assert.ok(buys.every(a => a.sprite && a.name && a.color))
})

test('a Croisade buys an Écho only on a complete branch', () => {
  const owned = [ROOT_ID, ...branchNodes('guerre').map(n => n.id)]
  const echoes = (o) => croisadeBuys(0, ECHO_BASE_COST, o).filter(a => a.echo).map(a => a.id)
  assert.deepEqual(echoes(owned), ['echo-guerre'])
  assert.deepEqual(echoes(owned.slice(0, -1)), [])
})

test('a fully owned tree still sells its next Écho', () => {
  const owned = TREE.map(n => n.id)
  assert.equal(croisadeBuys(0, ECHO_BASE_COST, owned).length, 4)
  assert.equal(croisadeBuys(0, ECHO_BASE_COST, owned, { guerre: 1 }).length, 3)
})
