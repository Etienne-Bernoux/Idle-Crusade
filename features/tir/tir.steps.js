import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import {
  tirNeuf, tirDebloque, tirGagne, tirMult, tirSuivant, tirSansBonus, tirRecharge, tirPret, tirRepris, etoilesDuTir,
  mancheNeuve, mancheAvance, mancheReprise, ciblesVisibles, decocher,
} from '../../src/lib/tir.js'
import { zoneAt } from '../../src/lib/content.js'
import { attendre } from '../_commun/navigateur.js'

const BATTEMENT_MS = 800
const CHAMP = { w: 760, h: 600 }
const PAS_MS = 100
const ECARTS = { 'au centre': 0, 'sur l\'anneau': 0.5, 'au bord': 0.95, 'à côté': 1.6 }

const enJeu = () => ({ ...mancheNeuve(7), decompte: 0 })
const estDoree = (cible) => cible.taille === 'doree'

function attendreCible(manche, voulue) {
  let suite = mancheAvance(manche, 300)
  while (!suite.finie) {
    const cible = ciblesVisibles(suite, CHAMP).find(c => voulue(c) && c.place.leve === 1)
    if (cible) return { suite, place: cible.place }
    suite = mancheAvance(suite, PAS_MS)
  }
  throw new Error('aucune cible de cette sorte pendant la manche')
}

function tirerSur(manche, ecart, voulue = c => !estDoree(c)) {
  const { suite, place } = attendreCible(manche, voulue)
  return decocher(suite, { x: place.x, y: place.y + ecart * place.r }, CHAMP).manche
}

function compter(tir, avancer, fini) {
  let reste = tir
  let battements = 0
  while (!fini(reste)) {
    reste = avancer(reste)
    battements += 1
  }
  return battements
}

Then('le tir est {string}', function (etat) {
  assert.equal(tirDebloque(this.record) ? 'ouvert' : 'fermé', etat)
})

When('une flèche touche une cible {string}', function (endroit) {
  this.manche = tirerSur(enJeu(), ECARTS[endroit])
})

When('une flèche touche la cible dorée au bord', function () {
  this.manche = tirerSur(enJeu(), ECARTS['au bord'], estDoree)
})

When('{int} flèches de suite touchent le centre', function (nombre) {
  this.manche ??= enJeu()
  for (let i = 0; i < nombre; i++) this.manche = tirerSur(this.manche, 0)
})

When('une flèche part dans le vide', function () {
  this.manche = decocher(mancheAvance(this.manche, 300), { x: CHAMP.w / 2, y: CHAMP.h - 1 }, CHAMP).manche
})

Then('la manche compte {nombre} points', function (points) {
  assert.equal(this.manche.score, points)
})

When('la manche est interrompue puis reprise', function () {
  this.interrompue = this.manche
  this.manche = mancheReprise(this.manche)
})

Then('la manche reprend au même instant après un nouveau décompte', function () {
  assert.equal(this.manche.t, this.interrompue.t)
  assert.ok(this.manche.decompte > 0)
})

When('la manche finit à {nombre} points', function (points) {
  this.tir = tirGagne(tirNeuf(), points, BATTEMENT_MS)
})

Then('la volée multiplie l\'armée par {nombre} et vaut {int} étoiles', function (fois, etoiles) {
  assert.deepEqual([tirMult(this.tir), etoilesDuTir(tirMult(this.tir))], [fois, etoiles])
})

Then('la volée dure {int} secondes', function (secondes) {
  const battements = compter(this.tir, tirSuivant, t => tirMult(t) === 1)
  assert.equal(Math.round(battements * BATTEMENT_MS / 1000), secondes)
})

Then('le tir se recharge en {int} secondes', function (secondes) {
  const battements = compter(this.tir, t => tirRecharge(t, 1), tirPret)
  assert.equal(Math.round(battements * BATTEMENT_MS / 1000), secondes)
})

Then('la volée ne part pas', function () {
  assert.equal(tirMult(this.tir), 1)
})

When('le tir reste fermé {int} secondes', function (secondes) {
  this.tir = tirRepris(JSON.parse(JSON.stringify(this.tir)), BATTEMENT_MS, secondes * 1000)
})

When('la volée est coupée par un départ', function () {
  this.tir = tirSansBonus(this.tir)
})

Then('le tir garde un record de {nombre} points', function (points) {
  assert.equal(this.tir.record, points)
})

Given('le tir attend un camp de {int} paysans', function (paysans) {
  this.partie = {
    ...this.partie, gold: 0, counts: { paysan: paysans },
    currentZone: 3, zonesUnlocked: 3, zonesCleared: 2, wave: 2,
  }
})

Given('le tir est ouvert face à un boss qui va annoncer', function () {
  const { boss, waves } = zoneAt(1)
  this.partie = {
    gold: 0, counts: { paysan: 5 }, currentZone: 1, zonesUnlocked: 4, zonesCleared: 0,
    wave: waves, enemyName: boss.name, enemyHp: boss.hpMax, bossFired: [], bossMissed: [],
  }
})

Then('le tir montre {int} bouton', async function (nombre) {
  await this.page.waitForTimeout(500)
  assert.equal(await this.page.locator('.tir-btn').count(), nombre)
})

When('le tir commence', async function () {
  await this.page.locator('.tir-btn').click()
  await this.page.waitForSelector('.pas-de-tir')
})

When('une flèche touche la première cible à l\'écran', async function () {
  await this.page.waitForFunction(() => !document.querySelector('.decompte') && document.querySelector('.cible[data-cible] .disque'))
  const { x, y, width, height } = await this.page.locator('.cible[data-cible="0"] .disque').boundingBox()
  await this.page.mouse.click(x + width / 2, y + height / 2)
})

Then('la manche affiche {string}', async function (mult) {
  const gain = this.page.locator('.gain')
  await attendre(this, async () => (await gain.textContent()).trim() === mult, `la manche n'affiche pas ${mult}`)
})

Then('le tir laisse le combat continuer', async function () {
  const vie = () => this.page.locator('.bandeau-ennemi').evaluate(e =>
    `${e.querySelector('.bandeau-nom').textContent} ${e.querySelector('.bandeau-pv-reste').style.width}`)
  const avant = await vie()
  await attendre(this, async () => (await vie()) !== avant, 'l\'ennemi ne perd pas de vie pendant la manche')
})

When('la manche va à son terme', async function () {
  await this.page.waitForSelector('.bilan', { timeout: 20000 })
  await this.page.waitForTimeout(800)
})

Then('la volée {string} est affichée et l\'armée brille', async function (mult) {
  const lue = () => this.page.evaluate(() => [
    document.querySelector('.tir-mult')?.textContent, !!document.querySelector('.army.enflammee'), !!document.querySelector('.pas-de-tir')].join(' '))
  await attendre(this, async () => (await lue()) === `${mult} true false`, `la volée ${mult} n'est pas visible`)
})

Then('le tir propose {string}', async function (mot) {
  const libelle = this.page.locator('.tir-mot')
  await attendre(this, async () => (await libelle.textContent()).trim() === mot
    && (await this.page.locator('.pas-de-tir').count()) === 0
    && await this.page.locator('.tir-btn').isEnabled(), `le Pas de tir ne propose pas « ${mot} »`)
})

Then('le tir se ferme tout seul sur l\'annonce du boss', async function () {
  await this.page.waitForSelector('.telegraph', { timeout: 20000 })
  await attendre(this, async () => (await this.page.locator('.pas-de-tir').count()) === 0, 'le Pas de tir reste ouvert')
  assert.equal(await this.page.locator('.telegraph').count(), 1)
})
