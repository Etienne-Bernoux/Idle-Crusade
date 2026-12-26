import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compareRelic, upgradeSlots, rankCandidates, VERDICTS } from './relique-compare.js'

const dmg = (pct, contre) => (contre ? { type: 'dmg', pct, contre } : { type: 'dmg', pct })

test('an empty slot takes any relic', () => {
  assert.equal(compareRelic(dmg(1), null), 'libre')
})

test('the same effect is compared on its percentage', () => {
  assert.equal(compareRelic(dmg(20), dmg(10)), 'mieux')
  assert.equal(compareRelic(dmg(10), dmg(20)), 'moins')
  assert.equal(compareRelic(dmg(10), dmg(10)), 'egal')
})

test('another effect or another target is not ranked', () => {
  assert.equal(compareRelic({ type: 'gold', pct: 90 }, dmg(10)), 'autre')
  assert.equal(compareRelic(dmg(90, 'boss'), dmg(10)), 'autre')
  assert.equal(compareRelic(dmg(90), dmg(10, 'boss')), 'autre')
})

test('every verdict has a sign and a word', () => {
  assert.ok(Object.values(VERDICTS).every(v => v.signe && v.texte))
})

const porte = (slot, effect) => ({ slot, relic: {}, effect })
const vide = (slot) => ({ slot, relic: null })
const sac = (slot, effect, key) => ({ slot, effect, key })

test('a better relic in the bag invites for its slot only', () => {
  const rows = [porte('arme', dmg(10)), porte('armure', dmg(10))]
  assert.deepEqual(upgradeSlots(rows, [sac('armure', dmg(11))]), ['armure'])
})

test('a worse, equal or unrankable relic does not invite, however many there are', () => {
  const rows = [porte('arme', dmg(10))]
  const heap = Array.from({ length: 1000 }, () => sac('arme', dmg(10)))
  assert.deepEqual(upgradeSlots(rows, [...heap, sac('arme', dmg(5)), sac('arme', { type: 'crit', pct: 90 })]), [])
})

test('an empty slot with a relic waiting for it invites', () => {
  assert.deepEqual(upgradeSlots([vide('arme'), vide('armure')], [sac('arme', dmg(1))]), ['arme'])
})

test('a closed slot never invites', () => {
  assert.deepEqual(upgradeSlots([porte('arme', dmg(10))], [sac('amulette', dmg(90))]), [])
})

test('the invitation goes away once the worn relic is as strong', () => {
  const items = [sac('arme', dmg(20))]
  assert.deepEqual(upgradeSlots([porte('arme', dmg(20))], items), [])
})

test('candidates are ordered best first, then equal, other effect and worse', () => {
  const items = [sac('arme', dmg(5), 'worse'), sac('arme', { type: 'crit', pct: 3 }, 'other'),
    sac('arme', dmg(20), 'good'), sac('arme', dmg(10), 'same'), sac('arme', dmg(30), 'best')]
  const ranked = rankCandidates(porte('arme', dmg(10)), items)
  assert.deepEqual(ranked.map(i => i.key), ['best', 'good', 'same', 'other', 'worse'])
  assert.deepEqual(ranked.map(i => i.verdict), ['mieux', 'mieux', 'egal', 'autre', 'moins'])
})

test('candidates of a closed slot carry no verdict', () => {
  assert.deepEqual(rankCandidates(undefined, [sac('arme', dmg(5), 'a')]).map(i => i.verdict), [null])
})
