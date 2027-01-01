import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { plannedPurchase, autoRecruitPick, unitCost, BUY_MODES, DEFAULT_BUY_MODE } from '../../src/lib/economy.js'
import { TROOPS, zoneAt } from '../../src/lib/content.js'
import { TREE, treeEffects } from '../../src/lib/tree.js'
import { armeeDeDepart, rallier } from '../../src/lib/ralliement.js'
import { troopDmgMult } from '../../src/lib/upgrades.js'
import { formatNumber } from '../../src/lib/format.js'
import { clampFinite } from '../../src/lib/economy.js'
import { parseSave } from '../../src/lib/save.js'
import { perSecond } from '../../src/lib/combat.js'
import { attendre } from '../_commun/navigateur.js'

const espaces = (texte) => texte.replace(/\s+/g, ' ').trim()
const carte = (monde, troupe) => monde.page.locator('.unit', { hasText: TROOPS[troupe].name })
const dejaRecrutees = (monde, troupe) => monde.recrues?.[troupe] ?? 0

async function carteAffiche(monde, troupe, selecteur, attendu) {
  const lire = async () => espaces(await carte(monde, troupe).locator(selecteur).textContent())
  await attendre(monde, async () => (await lire()).includes(attendu), `la carte ${TROOPS[troupe].name} n'affiche pas « ${attendu} »`)
}

function choixAutomatique(monde) {
  const options = Object.keys(monde.recrues).map(id => ({
    id,
    cost: unitCost(TROOPS[id].baseCost, monde.recrues[id]),
    dps: TROOPS[id].dps * troopDmgMult({}, id, monde.recrues[id]),
  }))
  return autoRecruitPick(options, monde.bourse)
}

Then('la troupe {troupe} se recrute {nombre} or et frappe à {nombre} dps', function (troupe, prix, dps) {
  assert.deepEqual([TROOPS[troupe].baseCost, perSecond(TROOPS[troupe].dps)], [prix, dps])
})

Given('une bourse de {nombre} or', function (or) {
  this.bourse = or
})

Given('la troupe {troupe} déjà recrutée {int} fois', function (troupe, nombre) {
  this.troupe = troupe
  this.recrues = { ...this.recrues, [troupe]: nombre }
})

Then('la troupe affiche un prix de {nombre} or', function (prix) {
  const plan = plannedPurchase('x1', TROOPS[this.troupe].baseCost, dejaRecrutees(this, this.troupe), 0)
  assert.equal(plan.displayCost, prix)
})

Then('la troupe se recrute par {string}, {string} ou {string}, en commençant à {string}', function (un, deux, trois, depart) {
  assert.deepEqual(BUY_MODES.map(m => m.label), [un, deux, trois])
  assert.equal(BUY_MODES.find(m => m.id === DEFAULT_BUY_MODE).label, depart)
})

When('la troupe est recrutée en {string}', function (libelle) {
  const mode = BUY_MODES.find(m => m.label === libelle).id
  this.plan = plannedPurchase(mode, TROOPS[this.troupe].baseCost, dejaRecrutees(this, this.troupe), this.bourse)
  this.bourse -= this.plan.cost
})

Then('la troupe compte {int} recrues de plus', function (nombre) {
  assert.equal(this.plan.count, nombre)
})

Then('la bourse contient {nombre} or', function (or) {
  assert.equal(this.bourse, or)
})

Then('la troupe propose {string} pour {nombre} or', function (quantite, prix) {
  assert.deepEqual([`×${this.plan.displayQty}`, this.plan.displayCost], [quantite, prix])
})

Then('la troupe recrutée automatiquement est le {troupe}', function (troupe) {
  assert.equal(choixAutomatique(this), troupe)
})

Then('aucune troupe n\'est recrutée automatiquement', function () {
  assert.equal(choixAutomatique(this), null)
})

Then('la troupe {troupe} demande de battre le boss de la zone {int}', function (troupe, zone) {
  assert.equal(TROOPS[troupe].unlockZone, zone + 1)
  assert.equal(TROOPS[troupe].hint, `Bats le boss de la zone ${zone}`)
})

Given('la troupe à l\'écran est vide, avec {nombre} or en bourse', function (or) {
  this.partie = { gold: or, counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 } }
})

Then('la troupe {troupe} compte {int} recrues à l\'écran', async function (troupe, nombre) {
  await carteAffiche(this, troupe, '.unit-count', String(nombre))
})

Then('la troupe {troupe} coûte maintenant {nombre} or', async function (troupe, prix) {
  await carteAffiche(this, troupe, '.unit-cost', `🪙 ${espaces(formatNumber(prix))}`)
})

Then('la bourse à l\'écran contient {nombre} or', async function (or) {
  const lire = async () => espaces(await this.page.locator('.resource', { hasText: 'Or' }).first().locator('.value').textContent())
  await attendre(this, async () => (await lire()) === espaces(formatNumber(or)), `la bourse n'affiche pas ${or}`)
})

Then('la troupe {troupe} défile {int} fois sur le champ de bataille', async function (troupe, nombre) {
  const figurines = this.page.locator(`.army-rank[data-troop="${troupe}"] .army-figure`)
  await attendre(this, async () => (await figurines.count()) === nombre, `il n'y a pas ${nombre} figurine`)
})

Then('la troupe {troupe} se montre verrouillée avec {string}', async function (troupe, indication) {
  await carteAffiche(this, troupe, '.unit-stats', indication)
  await carteAffiche(this, troupe, '.unit-cost', '🔒 verrouillé')
  await carteAffiche(this, troupe, '.unit-count', '—')
})

When('la troupe verrouillée {troupe} est cliquée', async function (troupe) {
  await carte(this, troupe).click({ force: true })
})

Given('la troupe Paysan forme seule l\'armée, avec {int} recrue(s)', function (nombre) {
  this.partie = { counts: { paysan: nombre } }
})

Given('la troupe attend sa première recrue, avec {int} or en bourse', function (or) {
  this.partie = { gold: or, counts: {} }
})

Given('la troupe se recrute sur un téléphone', async function () {
  await this.page.setViewportSize({ width: 375, height: 740 })
})

Then('la troupe propose sa première recrue à l\'écran', async function () {
  const appel = this.page.locator('.premiere-recrue')
  await attendre(this, () => appel.isVisible(), 'aucun appel à recruter')
  const boite = await appel.boundingBox()
  assert.ok(boite.y + boite.height <= 740, 'l\'appel est sous le bas de l\'écran')
})

When('la troupe est recrutée {int} fois depuis cet appel', async function (fois) {
  for (let i = 0; i < fois; i++) await this.page.locator('.premiere-recrue').click()
})

Then('la troupe ne propose plus de première recrue', async function () {
  await attendre(this, async () => (await this.page.locator('.premiere-recrue').count()) === 0, 'l\'appel reste')
})

const idsDesNoeuds = (noms) => noms.split(',').map(nom => {
  const trouve = TREE.find(n => n.name === nom.trim())
  assert.ok(trouve, `le nœud « ${nom.trim()} » n'existe pas`)
  return trouve.id
})

Given('la troupe héritée des nœuds {string}', function (noms) {
  this.heritage = treeEffects(idsDesNoeuds(noms))
})

When('la troupe avance sans rien acheter jusqu\'à la zone {int}', function (zone) {
  this.troupes = armeeDeDepart(1, this.heritage)
  for (let ouverte = 2; ouverte <= zone; ouverte++) this.troupes = rallier(this.troupes, ouverte, this.heritage).counts
})

When('la troupe part en Avant-garde de la zone {int}', function (zone) {
  this.troupes = armeeDeDepart(zone, this.heritage)
})

Then('la troupe compte {int} paysans, {int} soldats et {int} chevaliers', function (paysan, soldat, chevalier) {
  assert.deepEqual(this.troupes, { paysan, soldat, chevalier, champion: 0, paladin: 0 })
})

Given('la troupe héritée devant le premier boss presque vaincu, avec {int} paysans', function (paysan) {
  const { waves, boss } = zoneAt(1)
  this.partie = {
    gold: 0,
    counts: { paysan, soldat: 0, chevalier: 0, champion: 0, paladin: 0 },
    treeNodes: ['racine', 'croisade-tronc1', 'croisade-tronc2', ...idsDesNoeuds('Départ Armé, Garnison, Chevaliers Vassaux, Armée de Légende')],
    currentZone: 1, zonesUnlocked: 1, zonesCleared: 0, wave: waves, enemyName: boss.name, enemyHp: 1,
  }
})

Given('une bourse enregistrée après avoir débordé', function () {
  this.bourse = parseSave('{"version":6,"gold":null}').gold
})

When('la bourse gagne autant qu\'elle contient déjà', function () {
  this.bourse = clampFinite(this.bourse * 2, this.bourse)
})

Then('la bourse affiche {string}', function (affichage) {
  assert.equal(espaces(formatNumber(this.bourse)), affichage)
})
