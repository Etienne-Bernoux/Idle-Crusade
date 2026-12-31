import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ROLES } from './roles.js'
import { TROOP_ORDER } from './content.js'
import { computeHit } from './combat.js'
import { NO_BLOW, techniquesOf, techniqueBlow, withBlow, finished, trainingView } from './techniques.js'

const one = { paysan: 1, soldat: 1, chevalier: 1, champion: 1, paladin: 1 }
const only = (id, level) => techniquesOf(one, { [id]: level })
const blow = (techs, o = {}) => techniqueBlow(techs, { beat: 1, strikes: 5, isBoss: false, armorPct: 50, ...o })
const NOTHING = { struck: [], mult: 1, pierce: false, crit: false }

test('une technique demande un rang et au moins une recrue', () => {
  assert.deepEqual(techniquesOf(one, {}), {})
  assert.deepEqual(only('paysan', 3), {})
  assert.deepEqual(techniquesOf({ paysan: 0 }, { paysan: 12 }), {})
  assert.deepEqual(only('paysan', 4), { sureCrit: { id: 'paysan', value: ROLES.paysan.technique.values[0] } })
  assert.equal(Object.keys(techniquesOf(one, Object.fromEntries(TROOP_ORDER.map(id => [id, 4])))).length, 5)
})

test('chaque rang renforce la technique', () => {
  const stronger = { sureCrit: -1, volley: -1, opener: 1, finish: 1, judgment: 1 }
  for (const id of TROOP_ORDER) {
    const { kind, values } = ROLES[id].technique
    assert.equal(values.length, 3)
    assert.ok((values[1] - values[0]) * stronger[kind] > 0 && (values[2] - values[1]) * stronger[kind] > 0, id)
  }
})

test('sans technique, un coup ne change pas', () => {
  assert.deepEqual(blow({}), NOTHING)
})

test('le paysan rend critique un coup sur N, qui perce alors l armure', () => {
  const techs = only('paysan', 4)
  const n = techs.sureCrit.value
  assert.deepEqual(Array.from({ length: 2 * n }, (_, i) => blow(techs, { beat: i + 1 }).crit).filter(Boolean).length, 2)
  const args = { heroDps: 100, critChancePct: 5, critMult: 3, armorPct: 80, rng: () => 0.99 }
  assert.equal(computeHit(withBlow(args, blow(techs, { beat: n }))).crit, true)
  assert.equal(computeHit(withBlow(args, blow(techs, { beat: n - 1 }))).crit, false)
  assert.equal(withBlow({ ...args, critChancePct: 140 }, blow(techs, { beat: n })).critChancePct, 140)
})

test('le soldat double un coup sur N', () => {
  const techs = only('soldat', 8)
  assert.deepEqual(blow(techs, { beat: techs.volley.value }), { ...NOTHING, mult: 2, struck: ['soldat'] })
  assert.deepEqual(blow(techs, { beat: techs.volley.value + 1 }), NOTHING)
})

test('le chevalier perce l armure de ses premiers coups, s il y en a une', () => {
  const techs = only('chevalier', 12)
  assert.deepEqual([0, 1, 2, 3].map(strikes => blow(techs, { strikes }).pierce), [true, true, true, false])
  assert.deepEqual(blow(techs, { strikes: 0, armorPct: 0 }), NOTHING)
  const args = { heroDps: 1000, critChancePct: 0, armorPct: 60 }
  assert.equal(computeHit(withBlow(args, blow(techs, { strikes: 0 }))).damage, 1000)
  assert.ok(computeHit(withBlow(args, blow(techs, { strikes: 3 }))).damage < 1000)
})

test('le champion achève sous le seuil, jamais au-dessus ni un mort', () => {
  const techs = only('champion', 4)
  const v = techs.finish.value
  assert.equal(finished(techs, v, 100), true)
  assert.equal(finished(techs, v + 1, 100), false)
  assert.equal(finished(techs, 0, 100), false)
  assert.equal(finished({}, 1, 100), false)
})

test('le paladin ne renforce l armée que contre un boss', () => {
  const techs = only('paladin', 12)
  assert.equal(blow(techs, { isBoss: true }).mult, 1 + techs.judgment.value / 100)
  assert.equal(blow(techs).mult, 1)
})

test('la fiche annonce toujours le prochain rang, jusqu au dernier', () => {
  const start = trainingView('soldat', 0)
  assert.equal(start.name, 'Discipline')
  assert.equal(start.effect, null)
  assert.equal(start.next.missing, 4)
  assert.equal(start.gain, 22)
  assert.equal(start.next.roleGain, 38)
  assert.equal(start.next.name, 'Rangs serrés')
  assert.equal(start.pips.filter(p => p.star).length, 3)
  const mid = trainingView('soldat', 7)
  assert.equal(mid.effect, start.next.effect)
  assert.equal(mid.next.missing, 1)
  assert.equal(mid.gain, 50)
  assert.equal(mid.pips.filter(p => p.done).length, 7)
  const top = trainingView('soldat', 12)
  assert.equal(top.name, 'Légion')
  assert.equal(top.next, null)
  assert.equal(top.gain, null)
})

test('an unlocked troop shows three more pips and evolves at the sixteenth level', () => {
  assert.equal(trainingView('soldat', 12).pips.length, 12)
  const open = trainingView('soldat', 13, 16)
  assert.equal(open.pips.length, 15)
  assert.equal(open.pips.filter(p => p.done).length, 13)
  assert.equal(open.gain, 22)
  assert.equal(open.evolves, false)
  const last = trainingView('soldat', 15, 16)
  assert.equal(last.gain, 50)
  assert.equal(last.evolves, true)
  assert.equal(trainingView('soldat', 16, 16).gain, null)
})

test('a hit outside a technique beat leaves the army hit untouched', () => {
  const args = { base: 1000, armorPct: 50, critChancePct: 20, ignoreArmor: false }
  assert.deepEqual(withBlow(args, NO_BLOW), args)
  assert.deepEqual(techniqueBlow({}, { beat: 12, strikes: 0, isBoss: true, armorPct: 50 }), NO_BLOW)
})
