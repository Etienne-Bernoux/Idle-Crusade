import { test } from 'node:test'
import assert from 'node:assert/strict'
import { STALL_SECONDS, secondsToKill, stallSeconds, croisadeBuys, nextHerald } from './depart.js'
import { ROOT_ID, ECHO_BASE_COST, nodeById, branchNodes, buyAllAffordable, TREE } from './tree.js'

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

test('no Légende herald while banked Gloire can still buy something', () => {
  const bankedCount = croisadeBuys(0, nodeById(ROOT_ID).cost).length
  assert.equal(nextHerald({ seconds: stalled, legendePoints: 15, bankedCount }), null)
  assert.equal(nextHerald({ current: 'legende', seconds: stalled, legendePoints: 15, bankedCount }), null)
})

const army = {
  heroDps: 0,
  troopDps: { paysan: 100 },
  enemyType: null,
  armorPct: 50,
  critChancePct: 10,
  critMult: 3,
  ignoreArmor: false,
  globalMult: 1,
}
const measure = (o = {}) => stallSeconds({ hpLeft: 100000, args: army, fx: null, hasArmy: true, tickMs: 800, ...o })

test('the stall ignores the temporary skill effects', () => {
  const fx = { dmgMult: 2, critBonus: 40, ignoreArmor: true }
  const boosted = { ...army, globalMult: 2, critChancePct: 50, ignoreArmor: true }
  assert.equal(measure({ args: boosted, fx }), measure())
  assert.ok(measure({ args: boosted }) < measure() / 2)
})

test('the stall follows the HP left to remove', () => {
  assert.equal(measure({ hpLeft: 50000 }), measure() / 2)
  assert.equal(measure({ hasArmy: false }), 0)
})

test('a Croisade lists exactly what buying everything would take', () => {
  for (const owned of [[], [ROOT_ID], [ROOT_ID, ...branchNodes('guerre').map(n => n.id)]]) {
    for (const [gloire, pending] of [[0, 4], [0, 100], [12, 40], [300, 2500], [0, 100000]]) {
      const nodes = croisadeBuys(gloire, pending, owned).filter(a => !a.echo)
      assert.deepEqual(nodes.map(a => a.id), buyAllAffordable(owned, gloire + pending).bought)
    }
  }
})

test('a node the banked Gloire already pays for is listed but not new', () => {
  const [first] = croisadeBuys(nodeById(ROOT_ID).cost, 1)
  assert.equal(first.id, ROOT_ID)
  assert.equal(first.nouveau, false)
  assert.equal(croisadeBuys(0, nodeById(ROOT_ID).cost)[0].nouveau, true)
})

test('every listed node has a picture, a name and an effect', () => {
  const buys = croisadeBuys(0, 100000, [ROOT_ID])
  assert.ok(buys.length > 1)
  assert.ok(buys.every(a => a.sprite && a.name && a.color && a.desc))
})

test('a Croisade buys an Écho only with the Gloire the nodes leave over', () => {
  const last = branchNodes('guerre').at(-1)
  const owned = TREE.map(n => n.id).filter(id => id !== last.id)
  const echoes = (pending) => croisadeBuys(0, pending, owned).filter(a => a.echo).map(a => a.id)
  assert.deepEqual(echoes(last.cost + ECHO_BASE_COST), ['echo-guerre'])
  assert.deepEqual(echoes(last.cost + ECHO_BASE_COST - 1), [])
})

test('a fully owned tree sells only the Échos the Gloire can pay together', () => {
  const owned = TREE.map(n => n.id)
  assert.equal(croisadeBuys(0, ECHO_BASE_COST, owned).length, 1)
  assert.equal(croisadeBuys(0, ECHO_BASE_COST * 4, owned).length, 4)
  assert.deepEqual(croisadeBuys(0, ECHO_BASE_COST, owned, { guerre: 1 }).map(a => a.id), ['echo-fortune'])
})
