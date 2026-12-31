import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import {
  DRAGON, appetiteMult, buyDragon, crackStage, dragonShare, dragonSize, dragonTick, eatBoss, feedRelic, sanitizeDragonBosses, scaleTier,
} from '../../src/lib/dragon.js'
import { pantheonRate } from '../../src/lib/legende.js'
import { attendre, ouvrirOnglet } from '../_commun/navigateur.js'

const forme = boss => dragonSize(boss)?.name ?? 'Œuf'
const repas = (rarity, boss) => feedRelic([{ uid: 1, defId: 'a', rarity }], `a:${rarity}`, boss, 0)

Then('la Légende avec {int} points débloque le Dragon et en garde {int}', function (points, reste) {
  assert.deepEqual(buyDragon(false, points), { points: reste })
})

Then('la Légende avec {int} points refuse le Dragon', function (points) {
  assert.equal(buyDragon(false, points), null)
})

Then('la Légende montre après {int} boss avalés la forme {string}', function (boss, nom) {
  assert.equal(forme(boss), nom)
})

Then('la Légende fissure l\'œuf de {int} crans après {int} boss avalés', function (crans, boss) {
  assert.equal(crackStage(boss), crans)
})

Then('la Légende avec {int} boss avalés n\'en compte pas un de plus', function (boss) {
  assert.equal(eatBoss(true, boss), boss)
  assert.equal(boss, DRAGON.cap)
})

Then('la Légende sans Dragon débloqué ne compte aucun boss avalé', function () {
  assert.equal(eatBoss(false, 0), 0)
})

Then('la Légende multiplie l\'armée par {nombre} après {int} boss avalés {string} le Sacre', function (mult, boss, sacre) {
  assert.equal(appetiteMult(boss, pantheonRate(sacre === 'avec')).toFixed(2), mult.toFixed(2))
})

Then('la Légende donne au Dragon {int} % des dégâts de l\'armée après {int} boss avalés avec {int} écailles', function (part, boss, ecailles) {
  assert.equal(Math.round(100 * dragonShare(boss, ecailles)), part)
})

Then('la Légende fait gagner {int} écailles au Dragon pour une relique {string}', function (ecailles, rarete) {
  assert.equal(repas(rarete, 3).scales, ecailles)
})

Then('la Légende montre avec {int} écailles le palier {int}', function (ecailles, palier) {
  assert.equal(scaleTier(ecailles), palier)
})

Then('la Légende refuse au Dragon une relique mythique', function () {
  assert.equal(repas('mythique', 60), null)
})

Then('la Légende refuse toute relique à un œuf', function () {
  for (const rarete of Object.keys(DRAGON.meals)) assert.equal(repas(rarete, 2), null)
})

Then('la Légende reprend un Dragon d\'or de niveau {nombre} en {string}', function (niveau, nom) {
  assert.equal(forme(sanitizeDragonBosses(true, undefined, niveau)), nom)
})

Then('la Légende fait cracher le Dragon à la frappe {int}, puis brûler l\'ennemi {int} temps', function (frappe, temps) {
  let etat = { strikes: 0, burn: null }
  const crache = []
  const brule = []
  for (let n = 1; n < frappe * 2; n++) {
    etat = dragonTick(etat, 1000, () => 1)
    if (etat.breathes) crache.push(n)
    if (etat.damage) brule.push(n)
  }
  assert.deepEqual(crache, [frappe])
  assert.deepEqual(brule, Array.from({ length: temps }, (_, i) => frappe + i + 1))
})

Given('une Légende à {int} points, avec une armée devant un boss', function (points) {
  this.partie = {
    currentZone: 2, wave: 999, zonesUnlocked: 2, zonesCleared: 1, deepestEver: 14, legendeDeepest: 14, legendeCount: 1,
    legendePoints: points, gold: 0, counts: { paysan: 4000, soldat: 3000, chevalier: 2000, champion: 1000 },
  }
})

When('la Légende me débloque le Dragon', async function () {
  await this.page.locator('.header-btn', { hasText: 'Légende' }).click()
  await ouvrirOnglet(this, 'Troupes')
  await this.page.locator('.achat.dragon .acheter').click()
  await this.page.locator('.achat.dragon .confirmer').click()
  await this.page.locator('.modal-btn', { hasText: 'Fermer' }).click()
})

Then('la Légende me montre son œuf puis son dragonnet au combat', { timeout: 60000 }, async function () {
  const voit = id => async () => (await this.page.locator(`.combat .dragon[data-taille="${id}"]`).count()) === 1
  await attendre(this, voit('oeuf'), 'pas d\'œuf')
  await this.page.waitForSelector('.combat .dragon[data-taille="dragonnet"]', { timeout: 50000 })
})
