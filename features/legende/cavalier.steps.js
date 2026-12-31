import { Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { breathMarks, burnGold, burnTicks, pickRider, seatedRider, shavedCooldown } from '../../src/lib/rider.js'
import { dragonTick } from '../../src/lib/dragon.js'

const nom = rider => rider ?? 'personne'

Then('la Légende après {int} boss avalés laisse {string} en selle', function (boss, assis) {
  assert.equal(nom(seatedRider(boss, 'paysan', () => true)), assis)
})

Then('la Légende laisse {string} en selle quand la troupe du cavalier est verrouillée', function (assis) {
  assert.equal(nom(seatedRider(25, 'paladin', () => false)), assis)
})

Then('la Légende fait descendre le paysan choisi deux fois', function () {
  assert.equal(pickRider(pickRider(null, 'paysan'), 'paysan'), null)
})

Then('la Légende donne avec le paysan {int} or par temps de brûlure sur un ennemi qui en vaut {nombre}', function (or, vaut) {
  assert.equal(burnGold('paysan', vaut), or)
})

Then('la Légende fait brûler {int} temps avec {string} en selle', function (temps, cavalier) {
  let etat = dragonTick({ strikes: 9, burn: null }, 1000, () => 1, burnTicks(cavalier))
  let brule = 0
  while (etat.burn) {
    etat = dragonTick(etat, 1000, () => 1)
    brule += 1
  }
  assert.equal(brule, temps)
})

Then('la Légende perce avec le chevalier une armure de {int}, et rien sur un ennemi sans armure', function (armure) {
  const souffle = armorPct => breathMarks('chevalier', { armorPct, critChance: 8, critMult: 3 }).pierce
  assert.equal(souffle(armure), true)
  assert.equal(souffle(0), false)
})

Then('la Légende triple au plus la brûlure critique du champion', function () {
  assert.equal(breathMarks('champion', { critChance: 100, critMult: 12, rng: () => 0 }).boost, 3)
  assert.equal(breathMarks('champion', { critChance: 8, critMult: 3, rng: () => 0.5 }).boost, 1)
})

Then('la Légende retire avec le paladin {int} secondes à une recharge de {int} secondes', function (retire, recharge) {
  assert.equal(shavedCooldown(recharge * 1000, 0), retire * 1000)
})

Then('la Légende ne rend jamais une compétence prête pendant son effet', function () {
  assert.equal(shavedCooldown(8000, 8000), 0)
})
