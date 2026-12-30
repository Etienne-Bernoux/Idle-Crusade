import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import {
  TRAINING, RANK_LEVELS, milestoneMult, nextMilestone, trainingPrice, levelOf,
  trainTroop, trainTroopMax, trainingFromOldLines, doctrinesFromOldLines, roleUpgradeMult, troopDmgMult,
} from '../../src/lib/upgrades.js'
import { frappeDamage, frappePrice, buyFrappe, buyFrappeMax } from '../../src/lib/frappe.js'
import { TROOPS } from '../../src/lib/content.js'
import { formatExact } from '../../src/lib/format.js'
import { attendre } from '../_commun/navigateur.js'

const espaces = (texte) => texte.replace(/\s+/g, ' ').trim()
const bloc = (monde, troupe) => monde.page.locator('.barracks-troop', { hasText: TROOPS[troupe].name })
const bouton = (monde, troupe) => bloc(monde, troupe).locator('.barracks-train')
const boutonMax = (monde, troupe) => bloc(monde, troupe).locator('.barracks-max')
const niveauActuel = (monde) => levelOf(monde.ameliorations, monde.troupeAmelioree)

Then('les améliorations gratuites multiplient la force de {int} {troupe} par {int}', function (effectif, troupe, force) {
  assert.equal(milestoneMult(effectif), force)
})

Then('l\'amélioration gratuite suivante de {int} {troupe} arrive à {int}', function (effectif, troupe, palier) {
  assert.equal(nextMilestone(effectif), palier)
})

Then('les améliorations gratuites de {int} {troupe} sont toutes acquises', function (effectif, troupe) {
  assert.equal(nextMilestone(effectif), null)
})

Then('la première amélioration du {troupe} coûte {nombre} or', function (troupe, prix) {
  assert.equal(trainingPrice(0, TROOPS[troupe].baseCost), prix)
})

Then('l\'amélioration du {troupe} monte jusqu\'au niveau {int}', function (troupe, maximum) {
  const { baseCost } = TROOPS[troupe]
  assert.notEqual(trainingPrice(maximum - 1, baseCost), null)
  assert.equal(trainingPrice(maximum, baseCost), null)
})

Then('l\'amélioration du {troupe} change son rôle aux niveaux {int}, {int} et {int}', function (troupe, premier, deuxieme, dernier) {
  const niveaux = [premier, deuxieme, dernier]
  const atteints = Array.from({ length: TRAINING.maxLevel }, (_, niveau) => niveau + 1)
    .filter(niveau => trainTroop({ [troupe]: niveau - 1 }, troupe, Infinity, TROOPS[troupe].baseCost).evolved)
  assert.deepEqual(atteints, niveaux)
  assert.deepEqual(RANK_LEVELS, niveaux)
})

Given('l\'amélioration du {troupe} au niveau {int}', function (troupe, niveau) {
  this.troupeAmelioree = troupe
  this.ameliorations = { [troupe]: niveau }
})

Then('l\'amélioration suivante coûte {nombre} or', function (prix) {
  assert.equal(trainingPrice(niveauActuel(this), TROOPS[this.troupeAmelioree].baseCost), prix)
})

Then('l\'amélioration porte la force affichée de la troupe à {string}', function (force) {
  assert.equal(`×${formatExact(troopDmgMult(this.ameliorations, this.troupeAmelioree, 0))}`, force)
})

Then('l\'amélioration au maximum d\'une troupe de {int} {troupe} affiche {string}', function (effectif, troupe, force) {
  assert.equal(`×${formatExact(troopDmgMult({ [troupe]: TRAINING.maxLevel }, troupe, effectif))}`, force)
})

When('l\'amélioration est achetée', function () {
  const achat = trainTroop(this.ameliorations, this.troupeAmelioree, this.or, TROOPS[this.troupeAmelioree].baseCost)
  if (!achat) return
  this.or = achat.gold
  this.ameliorations = achat.troopUpgrades
})

Then('l\'amélioration est au niveau {int}', function (niveau) {
  assert.equal(niveauActuel(this), niveau)
})

Given('une amélioration d\'avant : Entraînement {int}, Équipement {int}, Doctrine {int}', function (entrainement, equipement, doctrine) {
  this.anciennesLignes = { entrainement, equipement, doctrine }
})

Then('l\'amélioration est convertie au niveau {int}', function (niveau) {
  assert.equal(trainingFromOldLines(this.anciennesLignes), niveau)
})

Then('l\'amélioration garde un rôle au moins {nombre} fois plus fort', function (fois) {
  const niveaux = { paysan: trainingFromOldLines(this.anciennesLignes) }
  const doctrines = doctrinesFromOldLines({ paysan: this.anciennesLignes })
  assert.ok(roleUpgradeMult(niveaux, 'paysan', doctrines) >= fois - 1e-9)
})

Given('la Frappe au niveau {int}', function (niveau) {
  this.frappe = niveau
})

When('la Frappe est aiguisée', function () {
  const achat = buyFrappe(this.frappe, this.or)
  if (!achat) return
  this.frappe = achat.level
  this.or = achat.gold
})

Then('la Frappe inflige {nombre} dégâts par clic', function (degats) {
  assert.equal(Math.round(frappeDamage(this.frappe)), degats)
})

Then('la Frappe suivante coûte {nombre} or', function (prix) {
  assert.equal(frappePrice(this.frappe), prix)
})

Then('la Frappe n\'a plus de prix', function () {
  assert.equal(frappePrice(this.frappe), null)
})

Then('la Frappe au niveau {int} inflige {nombre} dégâts quand l\'armée frappe deux fois plus fort', function (niveau, degats) {
  assert.equal(Math.round(frappeDamage(niveau, 2)), degats)
})

Given('l\'amélioration à l\'écran part de {nombre} or et d\'aucune recrue', function (or) {
  this.partie = { gold: or, counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 } }
})

Given('l\'amélioration du {troupe} à l\'écran part du niveau {int} avec assez d\'or', function (troupe, niveau) {
  const counts = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }
  this.partie = { gold: 1e9, counts: { ...counts, [troupe]: 10 }, troopUpgrades: { [troupe]: niveau } }
})

When('l\'amélioration du {troupe} est cliquée', async function (troupe) {
  await bouton(this, troupe).click()
})

Then('l\'amélioration du {troupe} annonce {string}', async function (troupe, texte) {
  const lire = async () => espaces(await bloc(this, troupe).locator('.barracks-next').textContent())
  await attendre(this, async () => (await lire()).includes(texte), `la fiche n'annonce pas « ${texte} »`)
})

Then('l\'amélioration du rôle s\'affiche en grand : {string}', async function (nom) {
  const scene = this.page.locator('.evolution-nom')
  await attendre(this, async () => await scene.count() === 1 && await scene.textContent() === nom, `« ${nom} » ne s'affiche pas en grand`)
})

Then('l\'amélioration du {troupe} porte sa force à {string}', async function (troupe, force) {
  const lire = async () => espaces(await bloc(this, troupe).locator('.barracks-mult').textContent())
  await attendre(this, async () => (await lire()) === force, `la force affichée n'est pas ${force}`)
})

When('la Frappe est aiguisée {int} fois à l\'écran', async function (fois) {
  for (let i = 0; i < fois; i++) await this.page.getByRole('button', { name: 'Aiguiser' }).click()
})

When('l\'amélioration est achetée au Max', function () {
  const achat = trainTroopMax(this.ameliorations, this.troupeAmelioree, this.or, TROOPS[this.troupeAmelioree].baseCost)
  if (!achat) return
  this.or = achat.gold
  this.ameliorations = achat.troopUpgrades
})

When('la Frappe est aiguisée au Max', function () {
  const achat = buyFrappeMax(this.frappe, this.or)
  if (!achat) return
  this.frappe = achat.level
  this.or = achat.gold
})

Then('l\'amélioration Max du {troupe} propose {string} pour {string} or', async function (troupe, niveaux, prix) {
  const lire = async () => espaces(await boutonMax(this, troupe).textContent())
  await attendre(this, async () => (await lire()).includes(niveaux) && (await lire()).includes(prix), `le bouton Max ne propose pas ${niveaux} pour ${prix}`)
})

When('l\'amélioration Max du {troupe} est cliquée', async function (troupe) {
  await boutonMax(this, troupe).click()
})

Then('l\'amélioration Max du {troupe} est grisée', async function (troupe) {
  await attendre(this, async () => await boutonMax(this, troupe).isDisabled(), 'le bouton Max reste actif')
})

Then('l\'amélioration Max du {troupe} n\'est plus proposée', async function (troupe) {
  await attendre(this, async () => await boutonMax(this, troupe).count() === 0, 'le bouton Max est encore là')
})
