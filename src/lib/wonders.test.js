import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  GOLDEN_CHANCE, CHARGE_MS, FANFARE_FIGHT_MS, wornReliques, haloMult, bannerMult, rageMult, blazeMult,
  chargeTicks, awakenedHp, reapedHp, drawGolden, featMult, stretchSurge, fanfareSurge,
} from './wonders.js'
import { treeEffects } from './tree.js'
import { TICK_MS } from './combat.js'

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} au lieu de ${b}`)

test('sans nœud, aucune merveille ne change quoi que ce soit', () => {
  const none = treeEffects([])
  const worn = [{ rarity: 'legendaire' }, { rarity: 'commune' }]
  assert.equal(haloMult(none.haloPct, worn), 1)
  assert.equal(bannerMult(none.bannerPct, 30), 1)
  assert.equal(rageMult(none.ragePct, 40), 1)
  assert.equal(blazeMult(none.blazePct, 4), 1)
  assert.equal(awakenedHp(1000, none.awakenPct, 4), 1000)
  assert.equal(reapedHp(1000, none.reapPct, 5000), 1000)
  assert.equal(featMult(none.featPct, 12), 1)
  assert.equal(fanfareSurge(null, none, 9999, TICK_MS), null)
  assert.deepEqual(drawGolden(none, 0, () => 0), { golden: false, vein: 0 })
})

test('le Halo compte les reliques portées, une légendaire pour deux', () => {
  const equipped = { arme: { rarity: 'legendaire' }, armure: { rarity: 'rare' }, banniere: null, amulette: { rarity: 'commune' } }
  const worn = wornReliques(equipped, ['arme', 'armure', 'banniere', 'amulette'])
  assert.equal(worn.length, 3)
  close(haloMult(2, worn), 1.08)
  assert.equal(wornReliques(equipped, ['armure']).length, 1)
})

test('le Halo compte une mythique pour deux, comme une légendaire', () => {
  close(haloMult(2, [{ rarity: 'mythique' }]), 1.04)
})

test('l Acharnement monte de 3 % par coup et plafonne', () => {
  close(rageMult(15, 0), 1)
  close(rageMult(15, 2), 1.06)
  close(rageMult(15, 50), 1.15)
})

test('l Embrasement demande deux compétences ensemble', () => {
  assert.equal(blazeMult(20, 1), 1)
  close(blazeMult(20, 2), 1.2)
  close(blazeMult(20, 3), 1.2)
})

test('la Grande Charge revient toutes les 45 secondes', () => {
  assert.equal(chargeTicks(TICK_MS), Math.round(CHARGE_MS / TICK_MS))
})

test('le Fauchage entame l ennemi suivant sans jamais le tuer', () => {
  assert.equal(reapedHp(1000, 25, 100), 900)
  assert.equal(reapedHp(1000, 25, 1e9), 750)
  assert.equal(reapedHp(1000, 25, -40), 1000)
  assert.equal(reapedHp(1, 25, 1e9), 1)
})

test('l Éveil retire des PV aux boss par relique portée', () => {
  assert.equal(awakenedHp(1000, 3, 4), 880)
  assert.equal(awakenedHp(1000, 3, 0), 1000)
})

test('un ennemi sur vingt est en or, et le Filon en amène un second', () => {
  const alone = { goldenMult: 3, goldenVein: 0 }
  const vein = { goldenMult: 3, goldenVein: 1 }
  assert.equal(GOLDEN_CHANCE, 0.05)
  assert.deepEqual(drawGolden(alone, 0, () => 0.049), { golden: true, vein: 0 })
  assert.deepEqual(drawGolden(alone, 0, () => 0.05), { golden: false, vein: 0 })
  const first = drawGolden(vein, 0, () => 0)
  assert.deepEqual(first, { golden: true, vein: 1 })
  assert.deepEqual(drawGolden(vein, first.vein, () => 0.9), { golden: true, vein: 0 })
})

test('Porte-bannière allonge un élan, et laisse l absence d élan tranquille', () => {
  assert.deepEqual(stretchSurge({ id: 'ban', ticks: 20 }, 50), { id: 'ban', ticks: 30 })
  assert.equal(stretchSurge(null, 50), null)
  const elan = { id: 'ban', ticks: 20 }
  assert.equal(stretchSurge(elan, 0), elan)
})

test('la Fanfare ne sonne qu après un vrai combat de boss', () => {
  const meta = { fanfareTicks: 4, surgePct: 50 }
  const seuil = Math.ceil(FANFARE_FIGHT_MS / TICK_MS)
  assert.equal(fanfareSurge(null, meta, seuil - 1, TICK_MS), null)
  assert.deepEqual(fanfareSurge(null, meta, seuil, TICK_MS), { id: 'ban', ticks: 6 })
})

test('la Fanfare ne raccourcit ni n écrase un élan déjà en cours', () => {
  const meta = { fanfareTicks: 4, surgePct: 0 }
  const marche = { id: 'marche', ticks: 2 }
  const long = { id: 'ban', ticks: 9 }
  assert.equal(fanfareSurge(marche, meta, 99, TICK_MS), marche)
  assert.equal(fanfareSurge(long, meta, 99, TICK_MS), long)
  assert.deepEqual(fanfareSurge({ id: 'ban', ticks: 1 }, meta, 99, TICK_MS), { id: 'ban', ticks: 4 })
})

test('l Exploit et les Étendards grandissent avec la Croisade', () => {
  close(featMult(1, 14), 1.14)
  close(bannerMult(0.5, 20), 1.1)
})
