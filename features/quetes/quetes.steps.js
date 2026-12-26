import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { pickQuests } from '../../src/lib/quests.js'
import { ACHIEVEMENTS, newlyUnlocked } from '../../src/lib/achievements.js'
import { attendre } from '../_commun/navigateur.js'

const COMPTEURS = {
  Paysans: ['counts', 'paysan'],
  Boss: ['bossKills'],
  Vagues: ['wavesTotal'],
  Critiques: ['critCount'],
  'Compétences': ['activesCast'],
  Forges: ['forgeCount'],
  Fusions: ['fuseCount'],
  'Or amassé': ['goldTotal'],
}

const espaces = (texte) => texte.replace(/[\u00a0\u202f]/g, ' ')
const paliers = ACHIEVEMENTS.filter(a => a.progress)

function idDe(libelle) {
  const trouve = paliers.find(a => espaces(a.short) === libelle)
  assert.ok(trouve, `la quête « ${libelle} » n'existe pas`)
  return trouve.id
}

function compteurs(table) {
  const etat = { counts: {} }
  for (const [nom, texte] of table.raw()) {
    const [cle, sousCle] = COMPTEURS[nom]
    if (sousCle) etat[cle][sousCle] = Number(texte)
    else etat[cle] = Number(texte)
  }
  return etat
}

const proposer = (etat, acquis = newlyUnlocked(etat)) => pickQuests(etat, acquis)
  .map(q => ({ 'quête': espaces(q.label), barre: String(Math.floor(q.ratio * 100)) }))

Given('des quêtes sans aucun avancement', function () {
  this.quetes = proposer({})
})

Given('des quêtes avancées par :', function (table) {
  this.quetes = proposer(compteurs(table))
})

When('les quêtes avancent à :', function (table) {
  this.quetes = proposer(compteurs(table))
})

Given('des quêtes dont il ne reste que {string} et {string} à accomplir', function (une, autre) {
  const restantes = [idDe(une), idDe(autre)]
  this.quetes = proposer({}, paliers.map(a => a.id).filter(id => !restantes.includes(id)))
})

Given('des quêtes toutes accomplies', function () {
  this.quetes = proposer({}, paliers.map(a => a.id))
})

Then('les quêtes proposées sont :', function (table) {
  assert.deepEqual(this.quetes, table.hashes())
})

Then('seule la quête {string} est proposée', function (libelle) {
  assert.deepEqual(this.quetes.map(q => q['quête']), [libelle])
})

Then('la première quête est {string} avec une barre à {int} %', function (libelle, barre) {
  assert.deepEqual(this.quetes[0], { 'quête': libelle, barre: String(barre) })
})

Then('aucune quête n\'est proposée', function () {
  assert.deepEqual(this.quetes, [])
})

Given('des quêtes dans une partie qui commence', function () {
  this.partie = { counts: { paysan: 20 } }
})

Then('le bandeau montre {int} quêtes', async function (nombre) {
  await attendre(this, async () => (await this.page.locator('.quest').count()) === nombre,
    `le bandeau ne montre pas ${nombre} quêtes`)
})

When('la quête {string} est touchée', async function (description) {
  await this.page.getByRole('button', { name: description }).click()
})

Given('les quêtes se lisent sur un téléphone', async function () {
  await this.page.setViewportSize({ width: 375, height: 740 })
})

Then('chaque quête écrit sa cible en chiffres', async function () {
  const cibles = await this.page.locator('.quest-goal').allInnerTexts()
  assert.equal(cibles.length, await this.page.locator('.quest').count())
  assert.ok(cibles.length > 0 && cibles.every(c => /\d/.test(c)), cibles.join(', '))
})
