import { test } from 'node:test'
import assert from 'node:assert/strict'
import { savedWave, bossSnapshot, restoreBoss, cooldownsLeft, restoreCooldowns } from './resume.js'
import { zoneAt } from './content.js'
import { BIOMES, biomeEffects } from './biomes.js'
import { serialize, parseSave } from './save.js'

const longBiome = BIOMES.find(b => biomeEffects(b.id).waveMult > 1)

test('a saved wave is clamped with the saved biome, not the starting one', () => {
  const short = zoneAt(5, 'croisade', 1).waves
  const long = zoneAt(5, longBiome.id, biomeEffects(longBiome.id).waveMult).waves
  assert.ok(long > short)
  assert.equal(savedWave({ wave: long, biome: longBiome.id, deepestEver: 100 }, 5), long)
  assert.equal(savedWave({ wave: long + 5, biome: longBiome.id, deepestEver: 100 }, 5), long)
  assert.equal(savedWave({ wave: long }, 5), short)
})

test('a saved wave follows the route taken', () => {
  const half = zoneAt(1, 'croisade', 0.5).waves
  assert.equal(savedWave({ wave: 99, voie: 'rapide' }, 1), half)
  assert.equal(savedWave({ wave: -3 }, 1), 1)
})

const fight = { isBoss: true, fired: [0], missed: ['fureur'], telegraph: null, ticksLeft: 0, activeState: {} }

test('the boss fight survives a save round trip', () => {
  const data = parseSave(JSON.stringify(serialize(bossSnapshot(fight))))
  assert.deepEqual(restoreBoss(data, 0.6), { fired: [0], missed: ['fureur'], telegraph: null, ticksLeft: 0 })
})

test('an announcement in flight is restored with its remaining ticks', () => {
  const data = bossSnapshot({ ...fight, telegraph: 'fureur', ticksLeft: 3 })
  const res = restoreBoss(data, 0.6)
  assert.equal(res.telegraph, 'fureur')
  assert.equal(res.ticksLeft, 3)
})

test('an announcement already countered is not asked again', () => {
  const data = bossSnapshot({ ...fight, telegraph: 'fureur', ticksLeft: 3, activeState: { warcry: { active: true } } })
  assert.equal(restoreBoss(data, 0.6).telegraph, null)
})

test('an announcement in its grace beats survives a reload', () => {
  const res = restoreBoss(bossSnapshot({ ...fight, telegraph: 'fureur', ticksLeft: -1 }), 0.6)
  assert.deepEqual([res.telegraph, res.ticksLeft], ['fureur', 1])
})

test('a damaged boss without the fields does not replay passed announcements', () => {
  for (const data of [{}, serialize({}), { bossFired: 'x', bossMissed: ['nope'] }, { bossFired: [7] }]) {
    assert.deepEqual(restoreBoss(data, 0.4), { fired: [0, 1], missed: [], telegraph: null, ticksLeft: 0 })
  }
  assert.deepEqual(restoreBoss({}, 1).fired, [])
})

test('only skills still cooling are saved, as time remaining', () => {
  const state = { warcry: { ready: false }, rage: { ready: true }, percee: { ready: false } }
  assert.deepEqual(cooldownsLeft({ warcry: 9000, rage: 9000, percee: 1000 }, state, 4000), { warcry: 5000 })
})

test('a restored cooldown keeps its remaining time, capped to the full one', () => {
  const durations = { warcry: 25000, rage: 40000 }
  assert.deepEqual(restoreCooldowns({ warcry: 5000, rage: 90000 }, durations), {
    warcry: { remainingMs: 5000, elapsedMs: 20000 },
    rage: { remainingMs: 40000, elapsedMs: 0 },
  })
  assert.deepEqual(restoreCooldowns(undefined, durations), {})
  assert.deepEqual(restoreCooldowns({ warcry: -1, rage: 'x' }, durations), {})
})

test('a longer announcement window survives a reload only where it is allowed', () => {
  const saved = { bossPending: 'fureur', bossTicksLeft: 9 }
  assert.equal(restoreBoss(saved, 1).telegraph, null)
  assert.equal(restoreBoss(saved, 1, 10).telegraph, 'fureur')
})
