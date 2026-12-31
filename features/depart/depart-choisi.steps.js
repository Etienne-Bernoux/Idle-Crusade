import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { buyDepart, zoneMaxDepart, bornerDepart, troupesOuvertes, profondeurComptee } from '../../src/lib/depart-choisi.js'
import { legendeGain } from '../../src/lib/legende.js'
import { TROOPS } from '../../src/lib/content.js'
import { TREE } from '../../src/lib/tree.js'
import { attendre, ouvrirOnglet } from '../_commun/navigateur.js'

const partie = (o) => ({
  currentZone: 12, zonesUnlocked: 12, zonesCleared: 11, wavesCleared: 400, deepestEver: 40, legendeDeepest: 14, legendeCount: 1,
  gold: 0, counts: { paysan: 1, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }, ...o,
})

const sauvee = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))

Then('le départ choisi, payé avec {int} points, en laisse {int}', function (points, reste) {
  assert.deepEqual(buyDepart(false, points), { points: reste })
})

Then('le départ choisi est refusé avec {int} points', function (points) {
  assert.equal(buyDepart(false, points), null)
})

Then('le départ choisi ne se rachète pas', function () {
  assert.equal(buyDepart(true, 10000), null)
})

Then('le départ choisi va jusqu\'à la zone {int} avec un record en zone {int}', function (maximum, record) {
  assert.equal(zoneMaxDepart(record), maximum)
})

Then('le départ demandé en zone {int} avec un record en zone {int} se fait en zone {int}', function (demandee, record, obtenue) {
  assert.equal(bornerDepart(demandee, record), obtenue)
})

Then('le départ en zone {int} ouvre les troupes {string}', function (zone, noms) {
  assert.equal(troupesOuvertes(zone).map(id => TROOPS[id].name).join(', '), noms)
})

Then('le départ en zone {int}, après {int} boss battus, compte la profondeur {int} pour {int} points de Légende', function (depart, battus, profondeur, points) {
  const comptee = profondeurComptee(depart - 1 + battus, depart)
  assert.equal(comptee, profondeur)
  assert.equal(legendeGain(comptee), points)
})

Given('un départ encore à acheter, avec {int} points de Légende', function (points) {
  this.partie = partie({ legendePoints: points })
})

Given('un départ acquis, avec un record en zone {int}', function (record) {
  this.partie = partie({ departAchete: true, deepestEver: record })
})

Given('un départ acquis et un Serment à portée, avec un record en zone {int}', function (record) {
  this.partie = partie({ departAchete: true, deepestEver: record, treeNodes: TREE.map(n => n.id) })
})

When('le départ choisi est acheté', async function () {
  await ouvrirOnglet(this, 'Troupes')
  await this.page.locator('.depart-choisi .acheter').click()
  await this.page.locator('.depart-choisi .confirmer').click()
})

Then('le départ choisi est marqué acquis', async function () {
  const bouton = this.page.locator('.depart-choisi button')
  await attendre(this, async () => (await bouton.textContent()).includes('Débloqué'), 'le départ n\'est pas acquis')
})

Then('le départ proposé est la zone {int}', async function (zone) {
  const affichee = async () => (await this.page.locator('.choix-zone').textContent()) === `Zone ${zone}`
  await attendre(this, affichee, `le départ proposé n'est pas la zone ${zone}`)
})

When('le départ est poussé au maximum', async function () {
  await this.page.locator('.choix-max').click()
})

When('le départ est confirmé vers la Légende', async function () {
  await this.page.locator('.depart-legende .modal-btn.primary').click()
})

Then('le départ se fait en zone {int}, troupes ouvertes et or versé', async function (zone) {
  await attendre(this, async () => (await sauvee(this.page)).currentZone === zone, `on n'est pas parti de la zone ${zone}`)
  await attendre(this, async () => (await this.page.locator('.modal').count()) === 0, 'la fenêtre de départ est restée ouverte')
  const partieSauvee = await sauvee(this.page)
  assert.equal(partieSauvee.zonesUnlocked, zone)
  const recrues = Object.values(partieSauvee.counts).reduce((a, b) => a + b, 0)
  assert.ok(partieSauvee.gold > 1e6 || recrues > 100, `${partieSauvee.gold} or et ${recrues} recrues au départ`)
  for (const nom of ['Soldat', 'Chevalier']) {
    assert.ok(await this.page.getByText(nom, { exact: false }).first().isVisible(), `${nom} fermé`)
  }
})

When('le départ choisi cède la place au premier Serment', async function () {
  await this.page.locator('.section-serments summary').click()
  await this.page.locator('.section-serments button:not([disabled])').last().click()
})

Then('le départ choisi n\'est plus proposé', async function () {
  await attendre(this, async () => (await this.page.locator('.choix-depart').count()) === 0, 'le départ choisi est encore proposé')
})

When('le départ choisi est abandonné pour la zone {int}', async function (zone) {
  await this.page.getByRole('button', { name: 'Reculer de 10 zones' }).click({ clickCount: 4 })
  assert.equal(await this.page.locator('.choix-zone').textContent(), `Zone ${zone}`)
  await this.page.locator('.modal-btn.primary', { hasText: 'Partir en Croisade' }).click()
})

Then('le départ se fait à la zone {int} sans Croisade comptée', async function (zone) {
  await attendre(this, async () => (await sauvee(this.page)).currentZone === zone, `on n'est pas revenu en zone ${zone}`)
  const s = await sauvee(this.page)
  assert.equal(s.prestigeCount ?? 0, 0)
  assert.equal(s.gloire, 0)
})
