import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { buyDragon, dragonSize, dragonTick } from '../../src/lib/dragon.js'
import { attendre, ouvrirOnglet } from '../_commun/navigateur.js'

Then('la Légende avec {int} points débloque le Dragon et en garde {int}', function (points, reste) {
  assert.deepEqual(buyDragon(false, points), { points: reste })
})

Then('la Légende avec {int} points refuse le Dragon', function (points) {
  assert.equal(buyDragon(false, points), null)
})

Then('la Légende donne au Dragon de niveau {int} la forme {string}', function (niveau, forme) {
  assert.equal(dragonSize(niveau).name, forme)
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

Given('une Légende à {int} points, avec {nombre} or en caisse', function (points, or) {
  this.partie = {
    currentZone: 14, zonesUnlocked: 14, zonesCleared: 13, deepestEver: 14, legendeDeepest: 14, legendeCount: 1,
    legendePoints: points, gold: or, counts: { paysan: 1 },
  }
})

When('la Légende me débloque le Dragon', async function () {
  await this.page.locator('.header-btn', { hasText: 'Légende' }).click()
  await ouvrirOnglet(this, 'Troupes')
  await this.page.locator('.achat.dragon .acheter').click()
  await this.page.locator('.achat.dragon .confirmer').click()
  await this.page.locator('.modal-btn', { hasText: 'Fermer' }).click()
})

When('la Légende me fait nourrir le Dragon', async function () {
  await this.page.locator('.unit-dragon').click()
})

Then('la Légende me montre un Dragon de niveau {int} au combat', async function (niveau) {
  const visible = async () => (await this.page.locator('.combat .dragon').count()) === 1
  await attendre(this, visible, 'le Dragon ne vole pas')
  assert.equal(await this.page.locator('.unit-dragon .unit-count').innerText(), String(niveau))
})
