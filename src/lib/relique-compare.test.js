import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compareRelic, upgradeSlots, rankCandidates, VERDICTS, NO_FILTER, filterSections, isFiltered, toggleFilter, meilleur } from './relique-compare.js'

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

const candidate = (slot, rarity, verdict) => ({ slot, verdict, relic: { rarity } })
const sections = [
  { slot: 'arme', list: [candidate('arme', 'rare', 'mieux'), candidate('arme', 'commun', 'moins')] },
  { slot: 'armure', list: [candidate('armure', 'rare', 'autre'), candidate('armure', 'commun', 'libre')] },
  { slot: 'banniere', list: [] },
]
const kept = filter => filterSections(sections, { ...NO_FILTER, ...filter })
  .map(s => [s.slot, s.list.map(i => `${i.relic.rarity}:${i.verdict}`)])

test('without a filter every section stays, empty ones included', () => {
  assert.equal(filterSections(sections, NO_FILTER), sections)
})

test('slot and rarity filters combine', () => {
  assert.deepEqual(kept({ slot: 'arme', rarity: 'rare' }), [['arme', ['rare:mieux']]])
})

test('the better filter keeps upgrades and free slots only, and drops emptied sections', () => {
  assert.deepEqual(kept({ better: true }), [['arme', ['rare:mieux']], ['armure', ['commun:libre']]])
})

test('a filter that matches nothing leaves no section', () => {
  assert.deepEqual(kept({ rarity: 'legendaire' }), [])
})

test('tapping an active filter removes it, another value of the group replaces it', () => {
  const rare = toggleFilter(NO_FILTER, 'rarity', 'rare')
  assert.equal(toggleFilter(rare, 'rarity', 'commun').rarity, 'commun')
  assert.equal(isFiltered(toggleFilter(rare, 'rarity', 'rare')), false)
})

test('at equal numbers the mythic ranks before the legendary', () => {
  const items = [
    { slot: 'arme', effect: dmg(5), key: 'legendary', relic: { rarity: 'legendaire' } },
    { slot: 'arme', effect: dmg(5), key: 'mythic', relic: { rarity: 'mythique' } },
  ]
  assert.deepEqual(rankCandidates(porte('arme', dmg(10)), items).map(i => i.key), ['mythic', 'legendary'])
})

test('a relic that would put a family to sleep does not invite', () => {
  const rows = [porte('arme', dmg(10))]
  assert.deepEqual(upgradeSlots(rows, [{ ...sac('arme', dmg(20)), endort: true }]), [])
})

test('the best badge skips the relic that would put a family to sleep', () => {
  const ranked = rankCandidates(porte('arme', dmg(10)), [{ ...sac('arme', dmg(30), 'breaks'), endort: true }, sac('arme', dmg(20), 'keeps')])
  assert.deepEqual(ranked.map(i => [i.key, i.verdict]), [['breaks', 'mieux'], ['keeps', 'mieux']])
  assert.equal(meilleur(ranked).key, 'keeps')
  assert.equal(meilleur([ranked[0]]), undefined)
})
