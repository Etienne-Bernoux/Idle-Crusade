import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { SERMENTS, SERMENT_IDS, MATIERES, sermentEffects, metaSousSerment, sermentsOuverts, sermentsEnVue, sceauDe, jurer,
  noterZone, resolveSerment, sanitizeSceaux, sermentTenu } from '../../src/lib/serments.js'
import { TREE, treeEffects } from '../../src/lib/tree.js'
import { zoneAt } from '../../src/lib/content.js'
import { parseSave } from '../../src/lib/save.js'
import { attendre } from '../_commun/navigateur.js'

const ARBRE = TREE.map(n => n.id)
const JURES = TREE.filter(n => !n.horsSerment).map(n => n.id)
const PRETE = {
  treeNodes: ARBRE, currentZone: 6, zonesUnlocked: 6, zonesCleared: 5, wavesCleared: 70, deepestEver: 18, legendeDeepest: 18, prestigeCount: 7,
}
const serment = (nom) => {
  const trouve = SERMENT_IDS.find(id => SERMENTS[id].name === nom)
  assert.ok(trouve, `« ${nom} » est inconnu du jeu`)
  return trouve
}
const sous = (nom) => metaSousSerment(serment(nom), treeEffects(ARBRE, {}))

Then('le serment {string} annonce la règle {string}', function (nom, regle) {
  assert.equal(SERMENTS[serment(nom)].regle, regle)
})

Then('le serment {string} laisse à l\'Arbre complet {nombre} fois les dégâts, {nombre} fois l\'or et {nombre} fois la Gloire',
  function (nom, degats, or, gloire) {
    const { dmgMult, goldMult, gloireMult } = sous(nom)
    assert.deepEqual([dmgMult, goldMult, gloireMult], [degats, or, gloire])
  })

Then('le serment {string} garde le Champion, le Paladin, le Châtiment et le recrutement automatique', function (nom) {
  const { championUnlocked, troopsUnlocked, activesUnlocked, autoRecruit } = sous(nom)
  assert.deepEqual([championUnlocked, troopsUnlocked, activesUnlocked, autoRecruit], [true, ['champion', 'paladin'], ['chatiment'], true])
})

Then('le serment {string} laisse les reliques {string}', function (nom, etat) {
  assert.equal(sermentEffects(serment(nom)).sansReliques ? 'endormies' : 'éveillées', etat)
})

Then('le serment {string} multiplie le prix des recrues par {nombre}', function (nom, mult) {
  assert.equal(sous(nom).costMult / treeEffects(ARBRE, {}).costMult, mult)
})

Then('les serments sont {string} quand il manque {int} nœuds à l\'Arbre', function (etat, manque) {
  const acquis = JURES.slice(0, JURES.length - manque)
  const ferme = sermentsEnVue(acquis, {}) ? 'annoncés mais fermés' : 'cachés'
  assert.equal(sermentsOuverts(acquis) ? 'ouverts' : ferme, etat)
})

Then('les serments sont ouverts à qui tient tout l\'Arbre sauf le seul nœud {string}', function (nom) {
  const acquis = TREE.filter(n => n.name !== nom).map(n => n.id)
  assert.equal(acquis.length, TREE.length - 1)
  assert.equal(sermentsOuverts(acquis), true)
})

Then('les serments restent annoncés avec un Arbre vide et un Sceau gagné', function () {
  assert.equal(sermentsEnVue([], { solde: 10 }), true)
})

Then('le sceau du {string} est {string} avec {int} étoile(s) quand la zone {int} est vaincue', function (nom, matiere, etoiles, zone) {
  const vu = sceauDe({ [serment(nom)]: zone }, serment(nom))
  assert.deepEqual([MATIERES[vu.niveau - 1] ?? 'absent', vu.etoiles], [matiere, etoiles])
})

When('le serment {string} est juré avec un record en zone {int}', function (nom, record) {
  this.sceaux = { [serment(nom)]: record }
  this.serment = jurer(serment(nom), this.sceaux)
})

Then('le serment demande la zone {int}', function (zone) {
  assert.equal(this.serment.cible, zone)
})

When('le serment s\'arrête après {int} zones vaincues', function (zones) {
  this.zones = zones
  for (let zone = 1; zone <= zones; zone++) this.sceaux = noterZone(this.sceaux, this.serment, zone)
})

Then('le serment est manqué', function () {
  assert.equal(sermentTenu(this.serment, this.zones), false)
})

Then('le serment est tenu', function () {
  assert.equal(sermentTenu(this.serment, this.zones), true)
})

Then('le sceau garde son record en zone {int}', function (zone) {
  assert.equal(this.sceaux[this.serment.id], zone)
})

Then('le serment et les Sceaux d\'une ancienne partie sont vides', function () {
  const ancienne = parseSave(JSON.stringify({ version: 4, gold: 100, counts: { paysan: 3 }, currentZone: 2 }))
  assert.equal(ancienne.gold, 100)
  assert.deepEqual([resolveSerment(ancienne.serment, {}), sanitizeSceaux(ancienne.sceaux)], [null, {}])
})

Given('un serment peut être juré, un Vœu étant en cours', function () {
  this.partie = { ...PRETE, voeu: 'fer' }
})

Given('un serment {string} à un coup de sa cible', function (nom) {
  const pret = jurer(serment(nom), {})
  const { boss, waves } = zoneAt(pret.cible)
  this.partie = {
    ...PRETE, serment: pret, currentZone: pret.cible, zonesUnlocked: pret.cible, zonesCleared: pret.cible - 1,
    wave: waves, enemyName: boss.name, enemyHp: 1,
  }
})

Given('un serment {string} en cours, son Sceau en argent, devant la Légende', function (nom) {
  const sceaux = { [serment(nom)]: SERMENTS[serment(nom)].cibles[1] }
  this.partie = { ...PRETE, serment: jurer(serment(nom), sceaux), sceaux }
})

When('le serment {string} est choisi', async function (nom) {
  await this.page.locator('.section-serments summary').click()
  await this.page.getByRole('button', { name: nom }).click()
})

Then('le serment en cours rappelle {string} et vise la zone {int}', async function (rappel, zone) {
  const bandeau = this.page.locator('.serment')
  await attendre(this, () => bandeau.isVisible(), 'le Serment n\'est pas affiché')
  const texte = await bandeau.textContent()
  assert.ok(texte.includes(rappel) && texte.includes(`Zone ${zone}`), texte)
})

Then('le serment a remplacé le Vœu', async function () {
  await attendre(this, async () => (await this.page.locator('.relic-line').count()) === 4, 'le Vœu de Fer limite encore les reliques')
})

Then('le serment est terminé', async function () {
  await attendre(this, async () => (await this.page.locator('.serment').count()) === 0, 'le Serment est encore affiché')
})

Then('le sceau du {string} flotte au-dessus de l\'armée', async function (nom) {
  const banniere = this.page.locator(`.standard[data-serment="${serment(nom)}"]`)
  await attendre(this, async () => (await banniere.count()) === 1, 'aucune bannière sur l\'armée')
})
