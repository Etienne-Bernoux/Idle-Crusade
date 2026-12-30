import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import {
  RELIQUES, RARITIES, SLOT_LABELS, RELIQUE_SLOTS, reliqueEffect, effectLabel, relicDamageMult, warCryDurationMult,
  rollRelique, maxForgeLevel, nextForgeCap, forgeCost, forgeProgress, forgeRelique, forgeReliqueMax,
  sacrificeCandidates, sacrificeRelique, fusableGroups, fuseRelique,
  stackInventory, rangeInventory, equipRelique, meltValue, RELIC_TIER_LEVELS, meltGold, countSortes,
} from '../../src/lib/reliques.js'
import { VERDICTS, compareRelic, upgradeSlots } from '../../src/lib/relique-compare.js'
import { FAMILLES, famillesPortees, effetsDeFamille, changementsSiPortee, texteChangement } from '../../src/lib/familles.js'
import { BATTEMENT_MS, RYTHME_NEUF, jugerFrappe, laisserFiler } from '../../src/lib/rythme.js'
import { BREACH_TICKS, TELEGRAPH_TICKS, issueAnnonce } from '../../src/lib/boss.js'
import { treeEffects } from '../../src/lib/tree.js'
import { voeuEffects } from '../../src/lib/voeux.js'
import { horodater, patineMult, patinePalier, PATINE_HEURE_MS } from '../../src/lib/patine.js'
import { rarityWeights } from '../../src/lib/prestige.js'
import { ENEMY_TYPES } from '../../src/lib/combat.js'
import { formatMult } from '../../src/lib/format.js'
import { zoneAt } from '../../src/lib/content.js'
import { dureeVisiteurMs, attenteTicks } from '../../src/lib/visiteur.js'
import { mancheNeuve } from '../../src/lib/tir.js'
import { attendre, ouvrirLeSac, ouvrirLeJeu } from '../_commun/navigateur.js'

const MAINTENANT = Date.UTC(2026, 0, 1)
const PORTEE = 1000

const idDe = (catalogue, champ, nom) => {
  const trouve = Object.keys(catalogue).find(id => (catalogue[id][champ] ?? catalogue[id]) === nom)
  assert.ok(trouve, `« ${nom} » est inconnu du jeu`)
  return trouve
}
const definition = (nom) => idDe(RELIQUES, 'name', nom)
const effetDe = (relique) => reliqueEffect(relique.defId, relique.rarity, relique.level)
const bonusAffiche = (effet) => `+${formatMult(effet.pct)}${effectLabel(effet)}`
const cible = (nom) => nom === 'Boss' ? [null, true] : [idDe(ENEMY_TYPES, 'name', nom), false]

function lireInventaire(table) {
  return table.hashes()
    .flatMap(l => Array.from({ length: Number(l.nombre) }, () => ({
      defId: definition(l.relique), rarity: idDe(RARITIES, 'label', l['rareté']), level: Number(l.niveau),
    })))
    .map((r, uid) => ({ uid, ...r }))
}

const compter = (inventaire) => stackInventory(inventaire)
  .map(p => `${RELIQUES[p.relic.defId].name} ${RARITIES[p.relic.rarity].label} +${p.level} ×${p.count}`)
  .sort()

function tirer(nombre, poids, portees) {
  return Array.from({ length: nombre }, (_, i) => {
    const jets = [(i + 0.5) / nombre, (i + 0.5) / nombre]
    return rollRelique(() => jets.shift(), poids, portees)
  })
}

Given('la relique {string} en version {rarete}', function (nom, rarity) {
  this.relique = { uid: PORTEE, defId: definition(nom), rarity, level: 0 }
})

Given('la relique est déjà forgée à +{int}', function (niveau) {
  this.relique = { ...this.relique, level: niveau }
})

Given('un inventaire de reliques :', function (table) {
  this.inventaire = lireInventaire(table)
})

Then('la relique se porte à l\'emplacement {string}', function (emplacement) {
  assert.equal(SLOT_LABELS[RELIQUES[this.relique.defId].slot], emplacement)
})

Then('la relique affiche {string}', function (bonus) {
  assert.equal(bonusAffiche(effetDe(this.relique)), bonus)
})

Then('la relique est à +{int}', function (niveau) {
  assert.equal(this.relique.level, niveau)
})

Then('la relique multiplie les dégâts par {nombre} contre {string}', function (multiplicateur, nom) {
  assert.equal(relicDamageMult([effetDe(this.relique)], ...cible(nom)), multiplicateur)
})

Then('la relique multiplie la durée du Cri de guerre par {nombre}', function (multiplicateur) {
  assert.equal(warCryDurationMult([effetDe(this.relique)]), multiplicateur)
})

Given('un butin amélioré par {int} nœuds Providence', function (noeuds) {
  this.chances = rarityWeights(noeuds)
})

When('le butin de {nombre} boss est ramassé', function (nombre) {
  this.butin = tirer(nombre, this.chances, this.portees)
})

Given('un butin tiré avec ces reliques portées :', function (table) {
  this.portees = table.raw().map(([nom], uid) => ({ uid, defId: definition(nom), rarity: 'commun' }))
})

Then('le butin compte {int} fois chaque relique portée et {int} fois chacune des {int} autres', function (portee, autre, autres) {
  const fois = (id) => this.butin.filter(r => r.defId === id).length
  const ids = this.portees.map(r => r.defId)
  assert.deepEqual(ids.map(fois), ids.map(() => portee))
  assert.deepEqual(Object.keys(RELIQUES).filter(id => !ids.includes(id)).map(fois), Array(autres).fill(autre))
})

Then('le butin compte {int} reliques différentes, {int} fois chacune', function (differentes, fois) {
  const ids = [...new Set(this.butin.map(r => r.defId))]
  const comptes = ids.map(id => this.butin.filter(r => r.defId === id).length)
  assert.deepEqual(comptes, Array(differentes).fill(fois))
})

Then('le butin compte {int} communes, {int} rares et {int} légendaires', function (commun, rare, legendaire) {
  const combien = (rarity) => this.butin.filter(r => r.rarity === rarity).length
  assert.deepEqual([combien('commun'), combien('rare'), combien('legendaire')], [commun, rare, legendaire])
})

When('la forge frappe la relique', function () {
  const resultat = forgeRelique(this.relique, this.or, maxForgeLevel(this.record))
  if (!resultat) return
  this.relique = resultat.relic
  this.or = resultat.gold
})

Then('la forge demande {nombre} or', function (prix) {
  assert.equal(forgeCost(this.relique.rarity, this.relique.level, maxForgeLevel(this.record)), prix)
})

Then('la forge monte jusqu\'à +{int}', function (niveau) {
  assert.equal(maxForgeLevel(this.record), niveau)
})

Then('la forge annonce que battre la zone {int} ouvrira le palier {int}', function (zone, palier) {
  const suivant = nextForgeCap(this.record)
  assert.deepEqual([suivant.zone, suivant.level / RELIC_TIER_LEVELS], [zone, palier])
})

Then('la forge affiche {string} et {int} enclumes allumées sur {int}', function (palier, allumees, total) {
  const progres = forgeProgress(this.relique.level, maxForgeLevel(this.record))
  assert.deepEqual([`Palier ${progres.tier}`, progres.pips, RELIC_TIER_LEVELS], [palier, allumees, total])
})

When('la fusion réunit les {string} de rareté {rarete}', function (nom, rarity) {
  const resultat = fuseRelique(this.inventaire, definition(nom), rarity, PORTEE)
  assert.ok(resultat, 'la fusion a été refusée')
  this.inventaire = [...resultat.inventory, resultat.relic]
})

Then('aucune fusion n\'est proposée', function () {
  assert.deepEqual(fusableGroups(this.inventaire), [])
})

When('la relique reçoit le sacrifice de deux copies', function () {
  const resultat = sacrificeRelique(this.relique, this.inventaire, maxForgeLevel(this.record))
  if (!resultat) return
  this.relique = resultat.relic
  this.inventaire = resultat.inventory
})

Then('aucun sacrifice n\'est proposé', function () {
  assert.deepEqual(sacrificeCandidates(this.relique, this.inventaire), [])
})

When('la relique {string} de l\'inventaire est équipée', function (nom) {
  const choisie = this.inventaire.find(r => r.defId === definition(nom))
  const portees = { [RELIQUES[this.relique.defId].slot]: this.relique }
  const resultat = equipRelique(this.inventaire, portees, choisie)
  this.inventaire = resultat.inventory
  this.equipement = resultat.equipped
})

Then('la relique {string} occupe l\'emplacement {string}', function (nom, emplacement) {
  assert.equal(this.equipement[idDe(SLOT_LABELS, 'label', emplacement)]?.defId, definition(nom))
})

When('une relique {string} {rarete} arrive dans un sac de {int} place(s)', function (nom, rarity, places) {
  const arrivee = { uid: PORTEE, defId: definition(nom), rarity, level: 0 }
  this.rangement = rangeInventory(this.inventaire, [arrivee], places, PORTEE + 1)
  this.inventaire = this.rangement.inventory
})

When('l\'inventaire est rangé pour {int} place(s)', function (places) {
  this.rangement = rangeInventory(this.inventaire, [], places, PORTEE)
  this.inventaire = this.rangement.inventory
})

Then('l\'inventaire fond {string} {rarete} pour {nombre} or', function (nom, rarity, or) {
  assert.deepEqual(this.rangement.melted.map(m => [m.defId, m.rarity]), [[definition(nom), rarity]])
  assert.equal(meltGold(this.rangement.melted), or)
})

Then('l\'inventaire ne fond rien', function () {
  assert.deepEqual(this.rangement.melted, [])
})

Then('l\'inventaire compte {int} sorte(s)', function (nombre) {
  assert.equal(countSortes(this.inventaire), nombre)
})

Then('l\'inventaire contient :', function (table) {
  assert.deepEqual(compter(this.inventaire), compter(lireInventaire(table)))
})

Then('l\'inventaire se lit ainsi :', function (table) {
  const lignes = stackInventory(this.inventaire).map(p => ({
    ligne: RELIQUES[p.relic.defId].name + (p.level > 0 ? ` +${p.level}` : ''),
    bonus: bonusAffiche(p.effect),
    copies: `×${p.count}`,
  }))
  assert.deepEqual(lignes, table.hashes())
})

Then('la relique fondue rapporte {nombre} or', function (or) {
  assert.equal(meltValue(this.relique.rarity, this.relique.level), or)
})

When('la relique est portée pendant {nombre} heures', function (heures) {
  this.relique = horodater(this.relique, MAINTENANT - heures * PATINE_HEURE_MS)
})

When('la relique est retirée puis remise', function () {
  this.relique = horodater(this.relique, MAINTENANT)
})

When('la relique est équipée avec une horloge en avance de {int} heures', function (heures) {
  this.relique = horodater(this.relique, MAINTENANT + heures * PATINE_HEURE_MS)
})

Then('la patine est {string} et multiplie le bonus par {nombre}', function (palier, multiplicateur) {
  const patine = patineMult(this.relique.equippedAt, MAINTENANT)
  assert.deepEqual([patinePalier(patine).nom, Number(patine.toFixed(6))], [palier, multiplicateur])
})

Given('la relique {string} {rarete} à +{int} est équipée', function (nom, rarity, niveau) {
  const defId = definition(nom)
  const portees = this.partie?.equipped ?? {}
  const uid = PORTEE + Object.keys(portees).length
  this.partie = { ...this.partie, equipped: { ...portees, [RELIQUES[defId].slot]: { uid, defId, rarity, level: niveau } }, nextReliqueUid: uid + 1 }
})

When('la relique équipée reçoit un coup de marteau', async function () {
  await this.page.click('.relic-forge')
})

Then('la relique équipée porte le niveau {string}', async function (niveau) {
  const lu = async () => (await this.page.locator('.relic-line-level').first().textContent())?.trim() === niveau
  await attendre(this, lu, `la relique équipée n'est pas à ${niveau}`)
})

Given('la fusion attend trois {string} rares à l\'inventaire', function (nom) {
  const defId = definition(nom)
  const inventory = [0, 1, 2].map(uid => ({ uid, defId, rarity: 'rare', level: 0 }))
  this.partie = { ...this.partie, inventory, nextReliqueUid: inventory.length }
})

Then('la fusion a porté au compte des succès {int} reliques trouvées et {int} relique légendaire', async function (trouvees, legendaires) {
  const sauvee = await this.page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))
  assert.deepEqual([sauvee.nextReliqueUid, sauvee.legendaryFound], [trouvees, legendaires])
})

Then('la relique {string} {rarete} face à {string} {rarete} se lit {string}', function (nom, rarete, portee, raretePortee, verdict) {
  const effet = (n, r) => reliqueEffect(definition(n), r, 0)
  assert.equal(VERDICTS[compareRelic(effet(nom, rarete), effet(portee, raretePortee))].texte, verdict)
})

Then('la relique {string} {rarete} face à un emplacement vide se lit {string}', function (nom, rarete, verdict) {
  assert.equal(VERDICTS[compareRelic(reliqueEffect(definition(nom), rarete, 0), null)].texte, verdict)
})

Given('la relique {string} {rarete} attend dans le sac', function (nom, rarity) {
  this.partie = { ...this.partie, inventory: [{ uid: PORTEE + 1, defId: definition(nom), rarity, level: 0 }], nextReliqueUid: PORTEE + 2 }
})

When('la relique du sac {string} est touchée', async function (nom) {
  await ouvrirLeSac(this)
  await this.page.locator('.relic-item', { hasText: nom }).click()
})

const portee = async (monde, nom) => {
  const lu = async () => (await monde.page.locator('.relic-line', { hasText: nom }).count()) === 1
  await attendre(monde, lu, `« ${nom} » n'est pas portée`)
}

Then('la relique portée à l\'écran reste {string}', async function (nom) {
  await this.page.waitForTimeout(500)
  await portee(this, nom)
})

Then('la relique portée à l\'écran devient {string}', async function (nom) {
  await portee(this, nom)
})

When('le sac de reliques est ouvert', async function () {
  await ouvrirLeSac(this)
})

When('le sac de reliques est refermé', async function () {
  await this.page.locator('.bag-screen .modal-btn', { hasText: 'Fermer' }).click()
  await attendre(this, async () => (await this.page.locator('.bag-screen').count()) === 0, 'le sac est resté ouvert')
})

Then('aucune relique du sac n\'est sur l\'écran principal', async function () {
  assert.equal(await this.page.locator('.relic-item, .relic-sacrifice').count(), 0)
  assert.equal(await this.page.locator('.bag-open').count(), 1)
})

Then('la relique du sac {string} est proposée face à la relique portée', async function (nom) {
  const carte = this.page.locator('.relic-item', { hasText: nom })
  await attendre(this, async () => (await carte.count()) === 1, `« ${nom} » n'est pas dans le sac`)
  const section = this.page.locator('.bag-slot', { has: carte })
  assert.equal(await section.locator('.bag-worn-name').count(), 1)
  assert.equal(await carte.locator('.relic-verdict').count(), 1)
})

Then('le sac de reliques invite à équiper {int} emplacement(s)', async function (nombre) {
  const lu = async () => (await this.page.locator('.bag-badge').allTextContents()).join('').trim() === `▲ ${nombre} à équiper`
  await attendre(this, lu, `le bouton du sac n'invite pas à équiper ${nombre} emplacement`)
})

Then('le sac de reliques n\'invite pas', async function () {
  assert.equal(await this.page.locator('.bag-open').count(), 1)
  await attendre(this, async () => (await this.page.locator('.bag-badge').count()) === 0, 'le bouton du sac invite encore')
})

const BOSS_PRET = { paysan: 4000, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }

const devantLeBoss = (monde, inventory) => {
  monde.partie = { ...monde.partie, inventory, nextReliqueUid: 100, currentZone: 1, wave: zoneAt(1).waves, counts: BOSS_PRET }
}

const exemplairesDe = (nom, rarity, nombre, depuis = 0) =>
  Array.from({ length: nombre }, (_, i) => ({ uid: depuis + i, defId: definition(nom), rarity, level: 0 }))

const sauvegardee = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))

const annonce = async (monde, selecteur, texte) => {
  const lue = async () => (await monde.page.locator(selecteur).allTextContents()).join(' ').includes(texte)
  await attendre(monde, lue, `« ${texte} » n'est pas annoncé`)
}

Given('la fusion attend une troisième {string} commune au prochain boss', function (nom) {
  devantLeBoss(this, exemplairesDe(nom, 'commun', 2))
})

Given('l\'inventaire est plein de {int} sortes devant le prochain boss', function (sortes) {
  const ids = Object.keys(RELIQUES)
  const autres = [...ids.slice(1).map(defId => [defId, 'commun']), ...ids.map(defId => [defId, 'rare'])].slice(0, sortes)
  devantLeBoss(this, autres.map(([defId, rarity], uid) => ({ uid, defId, rarity, level: 0 })))
})

Given('la fusion attend la relique portée {string} commune, deux copies au sac et une {string} rare', function (portee, autre) {
  const [worn] = exemplairesDe(portee, 'commun', 1, 1)
  this.partie = {
    ...this.partie, nextReliqueUid: 100,
    equipped: { arme: worn, armure: null, banniere: null, amulette: null },
    inventory: [...exemplairesDe(portee, 'commun', 2, 2), ...exemplairesDe(autre, 'rare', 1, 4)],
  }
})

Given('la fusion attend à l\'inventaire trois {string} communes et trois {string} communes', function (nom, autre) {
  this.partie = { ...this.partie, inventory: [...exemplairesDe(nom, 'commun', 3), ...exemplairesDe(autre, 'commun', 3, 3)], nextReliqueUid: 6 }
})

When('le butin suivant est joué d\'avance', async function () {
  await this.page.evaluate(() => { Math.random = () => 0 })
})

When('la fusion se joue pendant que l\'onglet est caché', async function () {
  await cacher(this.page, true)
  await attendre(this, async () => (await sauvegardee(this.page)).inventory.some(r => r.rarity === 'rare'), 'le boss tient encore')
  assert.equal(await this.page.locator('.fusion-toast, .zone-transition-rangement').count(), 0)
  await cacher(this.page, false)
})

const cacher = (page, cache) => page.evaluate((valeur) => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => valeur })
  document.dispatchEvent(new Event('visibilitychange'))
}, cache)

Then('la fusion {string} s\'annonce dans la transition de zone', async function (texte) {
  await annonce(this, '.zone-transition-rangement', texte)
})

Then('la fusion {string} s\'annonce au retour', async function (texte) {
  await annonce(this, '.fusion-toast, .zone-transition-rangement', texte)
})

Then('la relique perdue {string} s\'annonce dans la transition de zone', async function (texte) {
  await annonce(this, '.zone-transition-rangement', texte)
})

Then('la fusion {string} se lit dans le résumé du rangement', async function (texte) {
  await annonce(this, '.absence-text', texte)
})

Then('la fusion ne laisse aucun résumé du rangement', async function () {
  await this.page.waitForTimeout(500)
  assert.equal(await this.page.locator('.absence').count(), 0)
})

Then('la fusion {string} se lit dans le sac et la ligne {string} s\'illumine', async function (texte, nom) {
  await annonce(this, '.bag-rangement', texte)
  await attendre(this, async () => (await this.page.locator('.relic-item.fused', { hasText: nom }).count()) === 1, `la ligne « ${nom} » ne s'illumine pas`)
})

Then('l\'inventaire enregistré compte {int} {string} rare(s) et {int} commune(s)', async function (rares, nom, communes) {
  const compter = async (rarity) => (await sauvegardee(this.page)).inventory
    .filter(r => r.defId === definition(nom) && r.rarity === rarity).length
  await attendre(this, async () => await compter('rare') === rares && await compter('commun') === communes, 'le sac enregistré ne correspond pas')
})

When('le sac de reliques est filtré sur {string}', async function (filtre) {
  await this.page.locator('.bag-filter', { hasText: filtre }).click()
})

Then('le sac de reliques montre ces seules lignes :', async function (table) {
  const attendues = table.raw().map(([nom]) => nom)
  const lues = async () => (await this.page.locator('.relic-item-name').allTextContents()).map(t => t.trim()).sort()
  await attendre(this, async () => String(await lues()) === String([...attendues].sort()), `le sac ne montre pas ${attendues}`)
})

Then('le sac de reliques n\'a aucun filtre actif', async function () {
  assert.ok(await this.page.locator('.bag-filter').count() > 0)
  assert.equal(await this.page.locator('.bag-filter.active').count(), 0)
})

Then('le sac de reliques dit qu\'aucune relique ne correspond', async function () {
  await attendre(this, async () => (await this.page.locator('.bag-screen .show-all').count()) === 1, 'le sac ne propose pas « Tout voir »')
  assert.equal(await this.page.locator('.relic-item').count(), 0)
})

When('le sac de reliques montre tout à nouveau', async function () {
  await this.page.locator('.bag-screen .show-all').click()
})

Then('le sac de reliques compte {string}', async function (places) {
  await attendre(this, async () => (await this.page.locator('.bag-places').textContent()).trim() === places, `le sac n'affiche pas « ${places} »`)
})

Then('le bouton du sac de reliques compte {int} sortes', async function (sortes) {
  await attendre(this, async () => (await this.page.locator('.bag-open').textContent()).includes(`(${sortes})`), `le bouton ne compte pas ${sortes} sortes`)
})

Given('le sac de reliques garde :', function (table) {
  const inventory = table.hashes().map((ligne, i) => ({ uid: PORTEE + 1 + i, defId: definition(ligne.relique), rarity: idDe(RARITIES, 'label', ligne['rareté']), level: 0 }))
  this.partie = { ...this.partie, inventory, nextReliqueUid: PORTEE + 1 + inventory.length }
})

Given('la fusion attend une troisième {string} commune à un boss qui tient quelques secondes', function (nom) {
  devantLeBoss(this, exemplairesDe(nom, 'commun', 2))
  this.partie = { ...this.partie, counts: { ...BOSS_PRET, paysan: 60 }, enemyName: 'Roi Gobelin', enemyHp: 700 }
})

When('la fusion se joue pendant que la fenêtre {string} reste ouverte', async function (nom) {
  await this.page.locator('.header-btn', { hasText: nom }).click()
  await this.page.waitForSelector('.modal-backdrop')
  assert.ok(!(await sauvegardee(this.page)).inventory.some(r => r.rarity === 'rare'), 'le boss est tombé avant la fenêtre')
  await attendre(this, async () => (await sauvegardee(this.page)).inventory.some(r => r.rarity === 'rare'), 'le boss tient encore')
  await this.page.waitForSelector('.zone-transition', { state: 'detached', timeout: 20000 })
  await this.page.locator('.modal-backdrop').getByRole('button', { name: /Fermer/ }).click()
})

Then('la fusion {string} s\'annonce à la fermeture', async function (texte) {
  await annonce(this, '.fusion-toast', texte)
})

Given('la fusion attend deux copies de {string} communes au sac', function (nom) {
  this.partie = { ...this.partie, inventory: exemplairesDe(nom, 'commun', 2), nextReliqueUid: 100 }
})

Then('la fusion attend que le gain du Conseil soit refermé', async function () {
  await this.page.waitForSelector('.conseil-bilan')
  for (let i = 0; i < 30; i++) {
    assert.equal(await this.page.locator('.fusion-toast').count(), 0, 'la fusion s\'est annoncée derrière le gain')
    await this.page.waitForTimeout(200)
  }
})

Given('l\'inventaire est plein de {int} sortes sans commune, dont deux {string} rares', function (sortes, nom) {
  const autres = ['rare', 'legendaire'].flatMap(rarity => Object.keys(RELIQUES).map(defId => ({ defId, rarity, level: 0 }))).slice(0, sortes)
  const inventory = [...autres, { defId: definition(nom), rarity: 'rare', level: 0 }].map((r, i) => ({ uid: PORTEE + 1 + i, ...r }))
  this.partie = { ...this.partie, inventory, nextReliqueUid: PORTEE + 1 + inventory.length }
})

When('la relique du sac {string} {rarete} est touchée deux fois', async function (nom, rarity) {
  await ouvrirLeSac(this)
  const ligne = this.page.locator('.relic-item', { hasText: nom }).filter({ hasText: RARITIES[rarity].label })
  await ligne.click()
  await ligne.click()
})

Then('l\'inventaire enregistré garde {string} {rarete} à +{int}', async function (nom, rarity, niveau) {
  await portee(this, 'Hache Brisée')
  const gardee = (await sauvegardee(this.page)).inventory.some(r => r.defId === definition(nom) && r.rarity === rarity && r.level === niveau)
  assert.ok(gardee, `« ${nom} » +${niveau} a disparu du sac`)
})

Given('la relique portée a au sac une copie à +{int} et une copie neuve', function (niveau) {
  const portee = this.relique
  const inventory = [niveau, 0].map((level, i) => ({ uid: PORTEE + 1 + i, defId: portee.defId, rarity: portee.rarity, level }))
  const equipped = { [RELIQUES[portee.defId].slot]: portee }
  this.partie = { ...this.partie, equipped, inventory, nextReliqueUid: PORTEE + 3 }
})

Then('le sacrifice de reliques propose {string}', async function (texte) {
  await ouvrirLeSac(this)
  const lu = async () => (await this.page.locator('.relic-sacrifice').textContent()).replace(/\s+/g, ' ').includes(texte)
  await attendre(this, lu, `le sacrifice ne propose pas « ${texte} »`)
})

const legendairesAuSac = (monde, nombre, nom, niveaux = []) => {
  const inventory = exemplairesDe(nom, 'legendaire', nombre, 10).map((r, i) => ({ ...r, level: niveaux[i] ?? 0 }))
  monde.partie = { ...monde.partie, inventory, nextReliqueUid: 2000 }
}

Given('la fusion attend {int} {string} légendaires au sac', function (nombre, nom) {
  legendairesAuSac(this, nombre, nom)
})

Given('la fusion attend {int} {string} légendaires au sac, dont une à +{int}', function (nombre, nom, niveau) {
  legendairesAuSac(this, nombre, nom, [niveau])
})

Given('la relique portée est jouée en zone {int}', function (zone) {
  this.partie = { ...this.partie, currentZone: zone, deepestEver: zone, zonesUnlocked: zone }
})

Given('la relique portée est jouée en zone {int} sous le Serment des Mains nues', function (zone) {
  this.partie = { ...this.partie, currentZone: zone, deepestEver: zone, zonesUnlocked: zone, serment: { id: 'mains', cible: zone } }
})

Given('la fusion attend {int} {string} légendaires et {int} {string} légendaires au sac', function (nombre, nom, autreNombre, autre) {
  const inventory = [...exemplairesDe(nom, 'legendaire', nombre, 10), ...exemplairesDe(autre, 'legendaire', autreNombre, 20)]
  this.partie = { ...this.partie, inventory, nextReliqueUid: 2000 }
})

Given('la relique portée est jouée en zone {int} sous le Serment de la Solde', function (zone) {
  this.partie = { ...this.partie, currentZone: zone, deepestEver: zone, zonesUnlocked: zone, serment: { id: 'solde', cible: zone } }
})

When('la fusion mythique en tête du sac est touchée deux fois au même endroit', async function () {
  await ouvrirLeSac(this)
  const boite = await this.page.locator('.mythic-fuse').first().boundingBox()
  const x = boite.x + boite.width / 2
  const y = boite.y + boite.height / 2
  await this.page.mouse.click(x, y)
  await this.page.mouse.click(x, y)
})

When('la fusion mythique de {string} est activée pendant la scène', async function (nom) {
  await (await carteMythique(this, nom)).locator('.mythic-fuse').evaluate((bouton) => bouton.click())
})

Then('la fusion couvre le sac tant que sa scène joue', async function () {
  const boite = await this.page.locator('.mythic-fuse').first().boundingBox()
  const couvert = await this.page.evaluate(([x, y]) => Boolean(document.elementFromPoint(x, y)?.closest('.mythic-scene')), [boite.x + boite.width / 2, boite.y + boite.height / 2])
  assert.ok(couvert, 'le sac reçoit les touchers derrière la scène')
})

Then('l\'inventaire enregistré compte en tout {int} mythique(s) et {int} légendaire(s)', async function (mythiques, legendaires) {
  const compte = async () => {
    const { inventory, equipped } = await sauvegardee(this.page)
    const toutes = [...inventory, ...Object.values(equipped).filter(Boolean)]
    return ['mythique', 'legendaire'].map(rarity => toutes.filter(r => r.rarity === rarity).length).join()
  }
  await attendre(this, async () => (await compte()) === `${mythiques},${legendaires}`, `pas ${mythiques} mythique et ${legendaires} légendaires`)
})

Then('le sac de reliques dit sous la relique portée {string}', async function (texte) {
  await attendre(this, async () => (await this.page.locator('.bag-power').allTextContents()).join(' ').includes(texte), `le sac ne dit pas « ${texte} »`)
})

const carteMythique = async (monde, nom) => {
  await ouvrirLeSac(monde)
  return monde.page.locator('.mythic-card', { hasText: nom })
}

Then('le bouton du sac de reliques annonce la mythique', async function () {
  await attendre(this, async () => (await this.page.locator('.bag-badge.mythic').allTextContents()).join('').includes('Mythique !'), 'le bouton du sac n\'annonce pas la mythique')
})

Then('le bouton du sac de reliques n\'annonce plus la mythique', async function () {
  assert.equal(await this.page.locator('.bag-open').count(), 1)
  assert.equal(await this.page.locator('.bag-badge.mythic').count(), 0)
})

Then('la fusion mythique de {string} est proposée avec sa règle {string}', async function (nom, texte) {
  const carte = await carteMythique(this, nom)
  await attendre(this, async () => (await carte.allTextContents()).join(' ').replace(/\s+/g, ' ').includes(texte), `la carte ne dit pas « ${texte} »`)
})

Then('aucune fusion mythique n\'est proposée au sac', async function () {
  await attendre(this, async () => (await this.page.locator('.bag-screen').count()) === 1, 'le sac n\'est pas ouvert')
  await attendre(this, async () => (await this.page.locator('.mythic-card').count()) === 0, 'une fusion mythique est encore proposée')
})

When('la fusion mythique de {string} est touchée', async function (nom) {
  await (await carteMythique(this, nom)).locator('.mythic-fuse').click()
})

When('la fusion mythique de {string} est touchée deux fois', async function (nom) {
  await (await carteMythique(this, nom)).locator('.mythic-fuse').evaluate((bouton) => { bouton.click(); bouton.click() })
})

When('la fusion sacrifie deux de ces copies', async function () {
  await this.page.locator('.relic-sacrifice').click()
})

Then('la fusion joue la scène de {string} et son pouvoir {string}', async function (nom, pouvoir) {
  const scene = this.page.locator('.mythic-scene')
  const complete = async () => {
    const texte = (await scene.allTextContents()).join(' ')
    return texte.includes(nom) && texte.includes('Mythique') && texte.includes(pouvoir)
  }
  await attendre(this, complete, `la scène de « ${nom} » ne se joue pas`)
})

Then('la fusion laisse la scène se refermer', async function () {
  await this.page.waitForSelector('.mythic-scene', { state: 'detached', timeout: 8000 })
})

Then('la relique mythique {string} est portée à +{int}', async function (nom, niveau) {
  const defId = definition(nom)
  const lue = async () => {
    const porte = (await sauvegardee(this.page)).equipped[RELIQUES[defId].slot]
    return porte?.defId === defId && porte.rarity === 'mythique' && porte.level === niveau
  }
  await attendre(this, lue, `« ${nom} » mythique +${niveau} n'est pas portée`)
})

Then('la relique mythique {string} attend au sac à +{int}', async function (nom, niveau) {
  const defId = definition(nom)
  const lue = async () => (await sauvegardee(this.page)).inventory.some(r => r.defId === defId && r.rarity === 'mythique' && r.level === niveau)
  await attendre(this, lue, `« ${nom} » mythique +${niveau} n'est pas au sac`)
})

Then('l\'inventaire enregistré compte {int} {string} légendaire(s) et {int} mythique(s)', async function (legendaires, nom, mythiques) {
  const compte = async (rarity) => (await sauvegardee(this.page)).inventory
    .filter(r => r.defId === definition(nom) && r.rarity === rarity).length
  await attendre(this, async () => await compte('legendaire') === legendaires && await compte('mythique') === mythiques, 'le sac enregistré ne correspond pas')
})

Then('la relique portée dit {string}', async function (texte) {
  const lu = async () => (await this.page.locator('.relic-power').allTextContents()).join(' ').replace(/\s+/g, ' ').includes(texte)
  await attendre(this, lu, `la relique portée ne dit pas « ${texte} »`)
})

Then('la fusion ne compte aucune relique légendaire de plus', async function () {
  assert.equal((await sauvegardee(this.page)).legendaryFound ?? 0, 0)
})

Then('l\'inventaire range la mythique avant la légendaire', function () {
  assert.deepEqual(stackInventory(this.inventaire).map(p => p.relic.rarity), ['mythique', 'legendaire'])
})

Then('le butin ne compte aucune mythique', function () {
  assert.equal(RARITIES.mythique.weight, 0)
  assert.equal(this.butin.filter(r => r.rarity === 'mythique').length, 0)
})

const porterLes = (noms) => Object.fromEntries(noms.split(', ').map(nom => {
  const defId = definition(nom)
  return [RELIQUES[defId].slot, { defId, rarity: 'commun', level: 0 }]
}))
const familleNommee = (nom) => Object.keys(FAMILLES).find(id => FAMILLES[id].nom === nom)

When('les reliques portées sont {string}', function (noms) {
  this.equipement = porterLes(noms)
  this.familles = famillesPortees(this.equipement)
})

When('les reliques portées sous Serment sont {string}', function (noms) {
  this.familles = famillesPortees(porterLes(noms), undefined, 'mains_nues')
})

When('les reliques portées sous le Vœu de Fer sont {string}', function (noms) {
  const ouverts = RELIQUE_SLOTS.slice(0, voeuEffects('fer').relicSlots)
  this.familles = famillesPortees(porterLes(noms), ouverts)
})

Then('la relique compte {int} pièces pour la famille {string}, au palier {int}', function (pieces, nom, palier) {
  const famille = this.familles.find(f => f.id === familleNommee(nom))
  assert.deepEqual([famille.pieces, famille.palier], [pieces, palier])
})

const proposition = (equipement, nom) => {
  const defId = definition(nom)
  const slot = RELIQUES[defId].slot
  const changements = changementsSiPortee(equipement, RELIQUE_SLOTS, null, defId)
  const item = { slot, effect: reliqueEffect(defId, 'commun'), endort: changements.some(c => c.vers < c.de) }
  return { texte: changements.map(texteChangement).join(' · '), aEquiper: upgradeSlots([{ slot, relic: null }], [item]).length === 1 }
}

Then('la relique du sac {string} annonce {string} et n\'est pas à équiper', function (nom, texte) {
  assert.deepEqual(proposition(this.equipement, nom), { texte, aEquiper: false })
})

Then('la relique du sac {string} annonce {string} et reste à équiper', function (nom, texte) {
  assert.deepEqual(proposition(this.equipement, nom), { texte, aEquiper: true })
})

const pastille = (monde, texte) => monde.page.locator('.famille-puce', { hasText: texte })

Then('la relique compte à l\'écran {string} et le sol de l\'armée reste nu', async function (texte) {
  await attendre(this, async () => (await pastille(this, texte).count()) === 1, `la pastille « ${texte} » manque`)
  assert.equal(await this.page.locator('.lueur').count(), 0)
})

Then('la relique compte à l\'écran {string} et le sol de l\'armée s\'allume', async function (texte) {
  await attendre(this, async () => (await pastille(this, texte).count()) === 1, `la pastille « ${texte} » manque`)
  await attendre(this, async () => (await this.page.locator('.lueur').count()) === 1, 'le sol reste nu')
})

Then('la relique du sac {string} prévient {string}', async function (nom, texte) {
  const ligne = this.page.locator('.relic-item', { hasText: nom })
  await attendre(this, async () => (await ligne.locator('.relic-famille').textContent())?.trim() === texte, `« ${texte} » n'est pas dit`)
})

Then('le bandeau de la relique se tait tant que le sac est ouvert', async function () {
  await this.page.waitForTimeout(700)
  assert.equal(await this.page.getByText('s’éveille').count(), 0)
})

When('la relique pastille {string} est touchée', async function (texte) {
  await pastille(this, texte).click()
})

Then('la relique de famille montre {string} comme {string}', async function (nom, etat) {
  const ligne = this.page.locator('.famille-piece', { hasText: nom })
  await attendre(this, async () => (await ligne.locator('.famille-etat').textContent())?.trim() === etat, `« ${nom} » n'est pas « ${etat} »`)
})

Then('la relique de famille annonce {string}', async function (texte) {
  await attendre(this, async () => (await this.page.locator('.famille-detail').innerText()).includes(texte),
    `le détail de famille n'annonce pas « ${texte} »`)
})

const secondes = ms => `${String(ms / 1000).replace('.', ',')} s`
const effetsPortes = monde => effetsDeFamille(famillesPortees(monde.equipement))

Then('la relique portée retient l\'oie {string} et la première colombe {string}', function (oie, colombe) {
  const { passageMult } = effetsPortes(this)
  assert.deepEqual(['oie', 'colombe'].map(id => secondes(dureeVisiteurMs(id, 1, passageMult))), [oie, colombe])
})

Then('la relique portée ramène l\'oiseau suivant après {string} de l\'attente', function (part) {
  const { attenteMult } = effetsPortes(this)
  assert.equal(`${attenteTicks(0.5, 800, 0, attenteMult) / attenteTicks(0.5, 800) * 100} %`, part)
})

Then('la relique portée laisse passer {int} battements avant le premier point perdu', function (battements) {
  const { silence } = effetsPortes(this)
  let rythme = { ...RYTHME_NEUF, points: 4, dernierBattement: 0 }
  let passes = 0
  while (rythme.points === 4) rythme = laisserFiler(rythme, ++passes * BATTEMENT_MS, 1, silence)
  assert.equal(passes - 1, battements)
})

Then('la relique portée donne {int} en rythme et {int} parfait', function (rythme, parfait) {
  const { remplissage } = effetsPortes(this)
  const gain = ecart => jugerFrappe(RYTHME_NEUF, BATTEMENT_MS + ecart, 0, 13, remplissage).rythme.points
  assert.deepEqual([gain(100), gain(0)], [rythme, parfait])
})

Then('la relique portée laisse parer l\'annonce jusqu\'au battement {int}', function (dernier) {
  const { sursis } = effetsPortes(this)
  let ticksLeft = TELEGRAPH_TICKS
  while (issueAnnonce({ ticksLeft, paree: false, sursis }) === 'attend') ticksLeft--
  assert.equal(TELEGRAPH_TICKS - ticksLeft, dernier)
})

Then('la relique portée ouvre une faille de {int} coups, {int} avec la Riposte', function (coups, riposte) {
  const { failleTicks } = effetsPortes(this)
  const ouverture = noeuds => BREACH_TICKS + treeEffects(noeuds).breachTicks + failleTicks
  assert.deepEqual([ouverture([]), ouverture(['guerre-merveille1'])], [coups, riposte])
})

Given('la relique attend le boss qui lance sa carapace', function () {
  const { boss, waves } = zoneAt(1)
  this.partie = {
    ...this.partie, gold: 0, currentZone: 1, zonesUnlocked: 4, deepestEver: 4, wave: waves, enemyName: boss.name,
    enemyHp: Math.floor(boss.hpMax * 0.6), bossFired: [0, 1], bossMissed: [], bossPending: 'carapace', bossTicksLeft: 6,
    counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 },
  }
})

Given('la relique attend sous le Vœu de Silence', function () {
  this.partie = { ...this.partie, voeu: 'silence', treeNodes: ['guerre-apex'] }
})

When('la relique laisse passer le temps habituel de la parade', async function () {
  await this.page.locator('.telegraph.foudre').waitFor()
  await attendre(this, async () => (await this.page.locator('.telegraph-reste i').count()) <= 2, 'le sursis n\'arrive pas')
  assert.equal(await this.page.locator('.telegraph').count(), 1)
})

When('la relique pare l\'annonce en retard', async function () {
  await this.page.locator('.telegraph').waitFor()
  await this.page.locator('.active-btn', { hasText: 'Percée' }).click({ force: true })
})

Then('la relique ouvre la faille, sans éclair', async function () {
  await this.page.locator('.breach').waitFor({ timeout: 4000 })
  assert.equal(await this.page.locator('.faille-eclair').count(), 0)
})

Then('la relique ouvre la faille, fendue d\'un éclair', async function () {
  await this.page.locator('.breach.foudre').waitFor({ timeout: 8000 })
  assert.equal(await this.page.locator('.faille-eclair').count(), 1)
})

Then('la relique des Tambours met des baguettes sous l\'anneau, sans second cercle', async function () {
  await attendre(this, async () => (await this.page.locator('.tambour .baguettes').count()) === 1, 'pas de baguettes')
  assert.equal(await this.page.locator('.tambour .second').count(), 0)
})

Then('la relique des Tambours met des baguettes sous l\'anneau et un second cercle qui bat', async function () {
  await attendre(this, async () => (await this.page.locator('.tambour .baguettes').count()) === 1, 'pas de baguettes')
  const second = this.page.locator('.tambour .second')
  await attendre(this, async () => (await second.count()) === 1, 'pas de second cercle')
  assert.equal(await second.evaluate(noeud => noeud.getAnimations()[0]?.playState), 'running')
})

Given('le jeu des reliques est ouvert avec ses oiseaux à la demande', async function () {
  await ouvrirLeJeu(this)
  await this.page.goto(`${this.page.url()}?verif=1`, { waitUntil: 'domcontentloaded' })
  await this.page.waitForSelector('.game')
})

When('la relique attend l\'oie', async function () {
  await this.page.evaluate(() => { window.__visiteur = 'oie' })
  await this.page.waitForSelector('[data-visiteur="oie"]', { timeout: 8000 })
  await this.page.waitForTimeout(1500)
})

Then('la relique des Oiseleurs la montre avec sa traînée, pour {string}, sans petit', async function (duree) {
  const oie = this.page.locator('[data-visiteur="oie"]')
  assert.equal(secondes(Number(await oie.getAttribute('data-duree'))), duree)
  assert.equal(await oie.locator('.trainee').count(), 1)
  assert.equal(await oie.locator('.petit').count(), 0)
})

When('la relique du petit oiseau est touchée', async function () {
  const boite = await this.page.locator('.visiteur .petit').boundingBox()
  await this.page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2)
})

Then('la relique portée ouvre une manche à {string} cibles dorées, des cibles à {string}', function (nombre, taille) {
  const { plan } = mancheNeuve(7, effetsPortes(this))
  assert.equal(String(plan.filter(c => c.taille === 'doree').length), nombre)
  assert.equal(`${(plan[0].gros ?? 1) * 100} %`, taille)
})

When('la relique est mise à l’épreuve au Pas de tir', async function () {
  await this.page.locator('.tir-btn').click()
  await this.page.waitForSelector('.champ')
})

Then('la relique de la Meute montre une cible cerclée d\'argent et une cible de lune', async function () {
  await this.page.locator('.cible.gros').first().waitFor({ state: 'attached', timeout: 10000 })
  await this.page.locator('.cible.doree.lune').waitFor({ state: 'attached', timeout: 12000 })
})

When('la forge frappe la relique au maximum', function () {
  const lot = forgeReliqueMax(this.relique, this.or, maxForgeLevel(this.record))
  if (!lot) return
  this.relique = lot.relic
  this.or = lot.gold
})

Then('la relique propose au Max {string} pour {string} or', async function (niveaux, prix) {
  const sansFine = texte => texte.replace(/\s/g, ' ')
  await attendre(this, async () => {
    const lu = sansFine(await this.page.locator('.relic-forge-max').first().innerText())
    return lu.includes(niveaux) && lu.includes(prix)
  }, `le Max ne propose pas ${niveaux} pour ${prix}`)
})

When('la relique équipée est forgée au Max', async function () {
  await this.page.locator('.relic-forge-max').first().click()
})

Then('la relique ne propose plus rien au Max', async function () {
  await attendre(this, () => this.page.locator('.relic-forge-max').first().isDisabled(), 'le Max reste offert')
})
