import { Given, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { gloireGain } from '../../src/lib/prestige.js'
import { croisadeOuverte } from '../../src/lib/avant-garde.js'
import { RELIQUES } from '../../src/lib/reliques.js'
import { attendre } from '../_commun/navigateur.js'

const relique = (nom) => Object.keys(RELIQUES).find(id => RELIQUES[id].name === nom)
const propre = (texte) => texte.replace(/\s+/g, ' ').trim()

const partieEnCroisade = (zones, vagues, or) => ({
  gold: or,
  counts: { paysan: 100, soldat: 10, chevalier: 0, champion: 0, paladin: 0 },
  currentZone: zones + 1,
  zonesUnlocked: zones + 1,
  zonesCleared: zones,
  wavesCleared: vagues,
  deepestEver: zones,
  nextReliqueUid: 2,
  equipped: { arme: null, armure: null, banniere: { uid: 1, defId: relique('Oriflamme'), rarity: 'rare', level: 0 }, amulette: null },
})

const texteDe = async (monde, selecteur) => propre(await monde.page.textContent(selecteur))
const sauvee = (monde) => monde.page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))

async function colonne(monde, classe) {
  const lignes = await monde.page.locator(`.crusade-col.${classe} li`).allTextContents()
  return lignes.map(l => propre(l).replace(/^\S+ /, ''))
}

Then('après {int} zones vaincues la Croisade est {string}', function (zones, etat) {
  assert.equal(croisadeOuverte(zones) ? 'ouverte' : 'fermée', etat)
})

Then('une Croisade de {int} vagues, poussée jusqu\'à la zone {int}, rapporte {nombre} Gloire', function (vagues, zone, gloire) {
  assert.equal(gloireGain(vagues, zone), gloire)
})

Given('une Croisade encore fermée après {int} zones vaincues', function (zones) {
  this.partie = partieEnCroisade(zones, zones * 10, 0)
})

Given('une Croisade prête après {int} zones et {int} vagues, avec {nombre} or', function (zones, vagues, or) {
  this.partie = partieEnCroisade(zones, vagues, or)
})

Then('la Croisade promet {string} points de Gloire', async function (gain) {
  assert.equal(await texteDe(this, '.crusade-gain-value'), gain)
})

Then('la Croisade annonce qu\'on perd :', async function (table) {
  assert.deepEqual(await colonne(this, 'lost'), table.raw().map(([ligne]) => ligne))
})

Then('la Croisade annonce qu\'on garde :', async function (table) {
  assert.deepEqual(await colonne(this, 'kept'), table.raw().map(([ligne]) => ligne))
})

Then('la Croisade n\'a pas eu lieu', async function () {
  await attendre(this, async () => (await this.page.locator('.modal').count()) === 0, 'la fenêtre est restée ouverte')
  assert.equal(await texteDe(this, '.zone-name'), 'Forêt Sombre II')
  assert.equal(await this.page.locator('.resource.croisades').count(), 0)
})

Then('la Croisade a ramené à {string} avec {int} Gloire', async function (zone, gloire) {
  await attendre(this, async () => (await texteDe(this, '.zone-name')) === zone, `on n'est pas revenu à « ${zone} »`)
  assert.equal(await texteDe(this, '.resource.gloire .value'), String(gloire))
})

Then('la Croisade a renvoyé les paysans et les soldats', async function () {
  const { counts } = await sauvee(this)
  assert.deepEqual([counts.paysan, counts.soldat], [0, 0])
})

Then('la Croisade a laissé {string} équipée', async function (nom) {
  await attendre(this, () => this.page.getByText(nom).first().isVisible(), `« ${nom} » n'est plus visible`)
  assert.equal((await sauvee(this)).equipped.banniere.defId, relique(nom))
})
