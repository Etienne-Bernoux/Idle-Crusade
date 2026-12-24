import test from 'node:test'
import assert from 'node:assert/strict'
import { ACHIEVEMENTS, achievementById } from './achievements.js'
import { pickQuests } from './quests.js'

const ids = quests => quests.map(q => q.id)

test('every threshold family exposes its progress, one-off achievements do not', () => {
  assert.deepEqual(achievementById('boss-20').progress({ bossKills: 7 }), { current: 7, target: 6 })
  assert.deepEqual(achievementById('troupe-paysan-50').progress({ counts: { paysan: 3 } }), { current: 3, target: 25 })
  assert.equal(achievementById('armee-complete').progress, undefined)
})

test('exactly the automatic total counters are passive', () => {
  const passive = [...new Set(ACHIEVEMENTS.filter(a => a.passive).map(a => a.family))].sort()
  assert.deepEqual(passive, ['boss', 'crit', 'legendaires', 'or', 'reliques', 'vagues'])
})

test('closest quests come first, one per family', () => {
  const quests = pickQuests({ forgeCount: 4, fuseCount: 3, activesCast: 1 }, ['forge-1', 'fusion-1', 'forge-5', 'fusion-5'])
  assert.deepEqual(ids(quests), ['forge-20', 'fusion-20', 'actifs-5'])
  assert.deepEqual(quests.map(q => q.ratio), [4 / 6, 0.5, 0.2])
})

test('at most one passive counter is shown', () => {
  const quests = pickQuests({ bossKills: 5, wavesTotal: 99, critCount: 45 },
    ['boss-1', 'boss-5', 'vagues-25', 'vagues-100', 'crit-10'])
  assert.equal(quests.filter(q => q.passive).length, 1)
  assert.equal(quests[0].id, 'vagues-400')
  assert.equal(quests.length, 3)
})

test('earned achievements are never offered', () => {
  const earned = ['troupe-paysan-10', 'troupe-paysan-50']
  const quests = pickQuests({ counts: { paysan: 149 } }, earned)
  assert.equal(quests[0].id, 'troupe-paysan-150')
  assert.ok(quests.every(q => !earned.includes(q.id)))
})

test('fewer than three quests when fewer families qualify', () => {
  const withProgress = ACHIEVEMENTS.filter(a => a.progress)
  const open = ['forge-3000', 'vagues-10000000', 'crit-20000000']
  const earned = withProgress.map(a => a.id).filter(id => !open.includes(id))
  assert.deepEqual(ids(pickQuests({}, earned)), ['vagues-10000000', 'forge-3000'])
  assert.deepEqual(pickQuests({}, withProgress.map(a => a.id)), [])
})

test('the ratio stays between 0 and 1 and the result is deterministic', () => {
  const snap = { counts: { soldat: 1e9 }, goldTotal: 5e8 }
  const quests = pickQuests(snap, [])
  assert.ok(quests.every(q => q.ratio >= 0 && q.ratio <= 1))
  assert.deepEqual(pickQuests(snap, []), quests)
  assert.equal(pickQuests(undefined).length, 3)
})

test('large targets get a short label', () => {
  const earned = ACHIEVEMENTS.filter(a => a.family === 'or' && a.id !== 'or-100000000000').map(a => a.id)
  const quest = pickQuests({ goldTotal: 1e11 - 1 }, earned).find(q => q.id === 'or-100000000000')
  assert.equal(quest.label, '100 Md or amassés')
})
