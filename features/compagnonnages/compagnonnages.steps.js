import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import {
  COMPAGNONNAGES, gainCompagnon, compagnonnageMult, compagnonnageReuni, buyCompagnonnage,
} from '../../src/lib/compagnonnages.js'
import { serialize, parseSave } from '../../src/lib/save.js'
import { attendre } from '../_commun/navigateur.js'

const lien = (nom) => COMPAGNONNAGES.find(c => c.name === nom)
const carte = (monde, nom) => monde.page.locator('.lien', { hasText: nom })

Then('le compagnonnage {string} lie le {troupe} au {troupe} pour {nombre} or', function (nom, premier, second, prix) {
  assert.deepEqual([lien(nom).troupes, lien(nom).price], [[premier, second], prix])
})

Then('le compagnonnage {string} s\'ouvre avec {int} {troupe} et {int} {troupe}', function (nom, n, premier, m, second) {
  assert.equal(compagnonnageReuni(lien(nom).id, { [premier]: n, [second]: m }), true)
})

Then('le compagnonnage {string} reste fermé avec {int} {troupe} et {int} {troupe}', function (nom, n, premier, m, second) {
  assert.equal(compagnonnageReuni(lien(nom).id, { [premier]: n, [second]: m }), false)
})

When('le compagnonnage {string} est scellé avec {int} {troupe} et {int} {troupe}', function (nom, n, premier, m, second) {
  this.compagnonnages ??= []
  const achat = buyCompagnonnage(this.compagnonnages, lien(nom).id, this.or, { [premier]: n, [second]: m })
  if (!achat) return
  this.or = achat.gold
  this.compagnonnages = achat.compagnonnages
})

Then('le compagnonnage {string} est acquis {int} fois', function (nom, fois) {
  assert.equal((this.compagnonnages ?? []).filter(id => id === lien(nom).id).length, fois)
})

Then('le compagnonnage {string} donne au {troupe} un gain de {nombre} % face à {int} {troupe}', function (nom, troupe, gain, n, autre) {
  assert.equal(Math.round(gainCompagnon(lien(nom).id, troupe, { [autre]: n }) * 1000) / 10, gain)
})

Then('le compagnonnage {string} ne donne rien au {troupe}', function (nom, troupe) {
  const counts = { paysan: 100, soldat: 100, chevalier: 100, champion: 100, paladin: 100 }
  assert.equal(compagnonnageMult([lien(nom).id], troupe, counts), 1)
})

When('le compagnonnage {string} est rangé dans la sauvegarde puis relu', function (nom) {
  this.relu = parseSave(JSON.stringify(serialize({ compagnonnages: [lien(nom).id] })))
})

Then('le compagnonnage {string} est toujours là', function (nom) {
  assert.deepEqual(this.relu.compagnonnages, [lien(nom).id])
})

Given('une armée de compagnons de {int} {troupe} et {int} {troupe}', function (n, premier, m, second) {
  this.partie = { ...this.partie, zonesUnlocked: 2, counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0, [premier]: n, [second]: m } }
})

When('le compagnonnage {string} est scellé à l\'écran', async function (nom) {
  await carte(this, nom).locator('.lien-achat').click()
})

Then('le compagnonnage {string} affiche {string}', async function (nom, texte) {
  await attendre(this, async () => (await carte(this, nom).innerText()).replace(/\s+/g, ' ').includes(texte),
    `« ${texte} » n'apparaît pas sur ${nom}`)
})

Then('le compagnonnage {string} fait flotter son fanion sur l\'armée', async function (nom) {
  await attendre(this, () => this.page.locator(`.fanion-corde[data-lien="${lien(nom).id}"]`).isVisible(),
    `aucun fanion pour ${nom}`)
})
