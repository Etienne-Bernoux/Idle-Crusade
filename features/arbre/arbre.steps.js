import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import {
  TREE, BRANCHES, branchNodes, buyNode, buyAllAffordable, costToReach, treeEffects,
  treeTotalCost, buyEcho, buyEchoMax, echoCost,
} from '../../src/lib/tree.js'
import { BASE_INVENTORY_CAP } from '../../src/lib/reliques.js'
import { TROOPS } from '../../src/lib/content.js'
import { activeById } from '../../src/lib/actives.js'
import {
  haloMult, rageMult, blazeMult, bannerMult, featMult, reapedHp, awakenedHp, drawGolden, fanfareSurge,
} from '../../src/lib/wonders.js'
import { attendre } from '../_commun/navigateur.js'

const noeud = (nom) => {
  const trouve = TREE.find(n => n.name === nom)
  assert.ok(trouve, `le nœud « ${nom} » n'existe pas`)
  return trouve
}
const branche = (nom) => BRANCHES.find(b => b.name === nom).id
const liste = (noms) => noms.split(',').map(n => n.trim()).filter(Boolean).map(n => noeud(n).id)

const EFFETS = {
  'dégâts multipliés par': 'dmgMult',
  'or multiplié par': 'goldMult',
  'Gloire multipliée par': 'gloireMult',
  'effets des reliques multipliés par': 'relicEffectMult',
  'or de la fonte multiplié par': 'meltMult',
  'prix du recrutement multiplié par': 'costMult',
  'recharge des actifs multipliée par': 'cooldownMult',
  'points de critique en plus': 'critChanceBonus',
  'places de reliques en plus': 'invCapBonus',
  'reliques en plus par boss': 'relicDrops',
  'paysans au départ': 'startTroops',
  'soldats ralliés': 'rallySoldat',
  'chevaliers ralliés': 'rallyChevalier',
  'paysans libérés par boss': 'freedPeasants',
  'or au départ': 'startGold',
}
const EFFETS_ECHO = { 'dégâts': 'dmgMult', or: 'goldMult', 'effets des reliques': 'relicEffectMult', Gloire: 'gloireMult' }

const arrondi = (n) => Math.round(n * 100) / 100
const fin = (n) => Math.round(n * 1000) / 1000

function contenu(effets) {
  return [
    ...effets.troopsUnlocked.map(id => `la troupe ${TROOPS[id].name}`),
    ...effets.activesUnlocked.map(id => `la compétence ${activeById(id).name}`),
    ...(effets.autoRecruit ? ['le recrutement automatique'] : []),
  ]
}

Given('un Arbre où sont acquis {string}, avec {int} Gloire', function (noms, gloire) {
  this.arbre = { owned: liste(noms), gloire, echoes: {} }
})

Given('un Arbre où la branche {string} est complète, avec {nombre} Gloire', function (nom, gloire) {
  this.arbre = { owned: branchNodes(branche(nom)).map(n => n.id), gloire, echoes: {} }
})

Given('un Arbre où la branche {string} est complète sauf {string}, avec {nombre} Gloire', function (nom, manquant, gloire) {
  const owned = branchNodes(branche(nom)).map(n => n.id).filter(id => id !== noeud(manquant).id)
  this.arbre = { owned, gloire, echoes: {} }
})

When('le nœud {string} est demandé', function (nom) {
  const achat = buyNode(noeud(nom).id, this.arbre.owned, this.arbre.gloire)
  this.achat = achat ? 'acquis' : 'refusé'
  Object.assign(this.arbre, achat)
})

Then('le nœud est {string} et l\'Arbre laisse {nombre} Gloire', function (reponse, gloire) {
  assert.deepEqual([this.achat, this.arbre.gloire], [reponse, gloire])
})

Then('le nœud {string} de l\'Arbre coûte {int} Gloire', function (nom, prix) {
  assert.equal(noeud(nom).cost, prix)
})

Then('l\'Arbre entier compte {int} nœuds pour {nombre} Gloire', function (nombre, total) {
  assert.deepEqual([TREE.length, treeTotalCost()], [nombre, total])
})

Then('la branche {string} offre {string}, {string} et {string}, en {int} nœuds pour {nombre} Gloire', function (nom, premiere, seconde, merveilles, nombre, total) {
  const noeuds = branchNodes(branche(nom))
  assert.deepEqual([...new Set(noeuds.map(n => n.limbName).filter(Boolean))], [premiere, seconde, merveilles])
  assert.deepEqual([noeuds.length, noeuds.reduce((s, n) => s + n.cost, 0)], [nombre, total])
})

Then('atteindre le nœud {string} de l\'Arbre demande {int} Gloire', function (nom, total) {
  assert.equal(costToReach(noeud(nom).id, this.arbre.owned), total)
})

Then('le nœud {string} de l\'Arbre débloque {string}', function (nom, attendu) {
  assert.deepEqual(contenu(treeEffects([noeud(nom).id])), [attendu])
})

When('tout ce que l\'Arbre permet est acquis d\'un geste', function () {
  Object.assign(this.arbre, buyAllAffordable(this.arbre.owned, this.arbre.gloire))
})

Then('l\'Arbre compte {int} nœuds acquis et laisse {int} Gloire', function (nombre, gloire) {
  assert.deepEqual([this.arbre.owned.length, this.arbre.gloire], [nombre, gloire])
})

Then('l\'Arbre complet donne :', function (table) {
  const effets = treeEffects(TREE.map(n => n.id))
  const lus = table.raw().map(([libelle]) => [libelle, arrondi(effets[EFFETS[libelle]])])
  assert.deepEqual(lus, table.raw().map(([libelle, valeur]) => [libelle, Number(valeur.replace(',', '.'))]))
})

When('l\'Écho {string} est demandé', function (nom) {
  const achat = buyEcho(branche(nom), this.arbre.owned, this.arbre.echoes, this.arbre.gloire)
  this.achat = achat ? 'acquis' : 'refusé'
  Object.assign(this.arbre, achat)
})

Then('l\'Écho est {string} et l\'Arbre laisse {nombre} Gloire', function (reponse, gloire) {
  assert.deepEqual([this.achat, this.arbre.gloire], [reponse, gloire])
})

When('le maximum de l\'Écho {string} est demandé', function (nom) {
  const achat = buyEchoMax(branche(nom), this.arbre.owned, this.arbre.echoes, this.arbre.gloire)
  this.lot = { levels: achat?.levels ?? 0, cost: achat?.cost ?? 0 }
  Object.assign(this.arbre, achat)
})

Then('l\'Écho gagne {int} niveaux pour {nombre} Gloire et l\'Arbre laisse {nombre} Gloire', function (niveaux, prix, gloire) {
  assert.deepEqual([this.lot.levels, this.lot.cost, this.arbre.gloire], [niveaux, prix, gloire])
})

Then('l\'Écho suivant le niveau {int} coûte {int} Gloire', function (niveau, prix) {
  assert.equal(echoCost(niveau), prix)
})

Then('l\'Écho {string} au niveau {int} multiplie {string} par {nombre}', function (nom, niveau, effet, facteur) {
  assert.equal(treeEffects([], { [branche(nom)]: niveau })[EFFETS_ECHO[effet]], facteur)
})

Given('un Arbre encore vierge avec {int} Gloire', function (gloire) {
  this.partie = { gloire, treeNodes: [] }
})

Given('un Arbre où {string} sont déjà acquis, avec {int} Gloire', function (noms, gloire) {
  this.partie = { gloire, treeNodes: liste(noms) }
})

Given('un Arbre dont la branche {string} est déjà complète, avec {int} Gloire', function (nom, gloire) {
  this.partie = { gloire, treeNodes: ['racine', ...branchNodes(branche(nom)).map(n => n.id)] }
})

Given('l\'Arbre se consulte sur un téléphone', async function () {
  await this.page.setViewportSize({ width: 375, height: 740 })
})

When('la branche {string} est choisie', async function (nom) {
  await this.page.locator('.tab', { hasText: nom }).click()
})

When('l\'Arbre est ramené au prochain nœud', async function () {
  await this.page.locator('.next-node').click()
})

Then('l\'Arbre montre la branche {string} seule', async function (nom) {
  const montree = async () => {
    const ouverts = await this.page.locator('.tab[aria-pressed="true"] .tab-name').allTextContents()
    const noeuds = await this.page.locator('.phone-node').evaluateAll(l => l.map(e => e.dataset.node))
    return ouverts.join() === nom && noeuds.length > 1 && noeuds.every(id => id === 'racine' || id.includes(branche(nom)))
  }
  await attendre(this, montree, `l'Arbre ne montre pas la seule branche ${nom}`)
})

Then('la branche {string} annonce {int} nœud acquis sur {int}', async function (nom, acquis, total) {
  assert.equal(await this.page.locator('.tab', { hasText: nom }).locator('.tab-depth').textContent(), `${acquis}/${total}`)
})

Then('le nœud {string} de l\'Arbre est nommé sous les yeux', async function (nom) {
  const nomme = () => this.page.locator(`[data-node="${noeud(nom).id}"]`).evaluate((e, attendu) => {
    const [cadre, nomEcrit] = [document.querySelector('.tree-canvas'), e.querySelector('.node-name')]
    if (nomEcrit?.textContent !== attendu) return false
    const [c, r] = [cadre, nomEcrit].map(x => x.getBoundingClientRect())
    return r.top >= c.top && r.bottom <= c.bottom && r.left >= c.left && r.right <= c.right
  }, nom)
  await attendre(this, nomme, `« ${nom} » n'est pas lisible dans l'Arbre`)
})

Then('l\'Arbre allume la ligne de {string} à {string}', async function (depuis, vers) {
  const ligne = this.page.locator(`[data-edge="${noeud(depuis).id}>${noeud(vers).id}"].owned`)
  await attendre(this, async () => (await ligne.count()) === 1, `la ligne de ${depuis} à ${vers} reste éteinte`)
})

Then('l\'Arbre affiche {int} Gloire à dépenser', async function (gloire) {
  const lue = async () => (await this.page.textContent('.forge-gloire')).includes(` ${gloire} à dépenser`)
  await attendre(this, lue, `l'Arbre n'affiche pas ${gloire} Gloire`)
})

Given('l\'Arbre avec le seul nœud {string}', function (nom) {
  this.arbre = { meta: treeEffects(liste(nom)) }
})

Given('l\'Arbre avec les nœuds {string}', function (noms) {
  this.arbre = { meta: treeEffects(liste(noms)) }
})

Then('l\'Arbre avec les nœuds {string} laisse le sac à {int} places', function (noms, places) {
  assert.equal(BASE_INVENTORY_CAP + treeEffects(liste(noms)).invCapBonus, places)
})

Then('l\'Arbre multiplie les dégâts par {nombre} avec {int} reliques portées dont {int} légendaires', function (facteur, portees, legendaires) {
  const reliques = Array.from({ length: portees }, (_, i) => ({ rarity: i < legendaires ? 'legendaire' : 'rare' }))
  assert.equal(fin(haloMult(this.arbre.meta.haloPct, reliques)), facteur)
})

Then('l\'Arbre multiplie les dégâts par {nombre} avec {int} reliques portées dont {int} mythiques', function (facteur, portees, mythiques) {
  const reliques = Array.from({ length: portees }, (_, i) => ({ rarity: i < mythiques ? 'mythique' : 'rare' }))
  assert.equal(fin(haloMult(this.arbre.meta.haloPct, reliques)), facteur)
})

Then('l\'Arbre multiplie les dégâts par {nombre} après {int} coups sur le même ennemi', function (facteur, coups) {
  assert.equal(fin(rageMult(this.arbre.meta.ragePct, coups)), facteur)
})

Then('l\'Arbre multiplie les dégâts par {nombre} avec {int} compétences actives', function (facteur, actives) {
  assert.equal(fin(blazeMult(this.arbre.meta.blazePct, actives)), facteur)
})

Then('l\'Arbre multiplie les dégâts par {nombre} après {int} zones vaincues', function (facteur, zones) {
  assert.equal(fin(bannerMult(this.arbre.meta.bannerPct, zones)), facteur)
})

Then('l\'Arbre multiplie la Gloire gagnée par {nombre} après {int} boss vaincus', function (facteur, boss) {
  const { gloireMult, featPct } = this.arbre.meta
  assert.equal(fin(gloireMult * featMult(featPct, boss)), facteur)
})

Then('l\'Arbre laisse {int} PV à l\'ennemi suivant de {nombre} PV quand l\'excédent est de {int}', function (reste, pv, excedent) {
  assert.equal(reapedHp(pv, this.arbre.meta.reapPct, excedent), reste)
})

Then('l\'Arbre laisse {int} PV à un boss de {nombre} PV face à {int} reliques portées', function (reste, pv, portees) {
  assert.equal(awakenedHp(pv, this.arbre.meta.awakenPct, portees), reste)
})

Then('l\'Arbre dore {int} ennemis sur les {int} cas possibles, payés {int} fois leur prix', function (dores, cas, prix) {
  const tirages = Array.from({ length: cas }, (_, i) => drawGolden(this.arbre.meta, 0, () => i / cas))
  assert.deepEqual([tirages.filter(t => t.golden).length, this.arbre.meta.goldenMult], [dores, prix])
})

When('l\'Arbre dore un ennemi par chance', function () {
  this.arbre.tirage = drawGolden(this.arbre.meta, 0, () => 0)
})

Then('l\'Arbre dore encore {int} ennemi à coup sûr, puis s\'en remet à la chance', function (suivants) {
  let { vein } = this.arbre.tirage
  const malchance = () => 0.99
  const vus = Array.from({ length: suivants + 1 }, () => {
    const tirage = drawGolden(this.arbre.meta, vein, malchance)
    vein = tirage.vein
    return tirage.golden
  })
  assert.deepEqual(vus, [...Array(suivants).fill(true), false])
})

Then('l\'Arbre répond {string} à un boss vaincu en {int} secondes', function (reponse, secondes) {
  const elan = fanfareSurge(null, this.arbre.meta, secondes, 1000)
  assert.equal(elan?.id === 'ban' ? 'un Ban' : 'rien', reponse)
})

Given('un Arbre endormi par le Serment du Pèlerin', function () {
  this.partie = { treeNodes: ['racine'], serment: { id: 'pelerin', cible: 13 } }
})

const point = (monde) => monde.page.locator('.header-btn', { hasText: 'Arbre' }).locator('.header-dot')

Then('l\'Arbre signale un nœud à portée', async function () {
  await attendre(this, async () => (await point(this).count()) === 1, 'aucun point sur le bouton')
})

Then('l\'Arbre ne signale aucun nœud à portée', async function () {
  await this.page.waitForTimeout(500)
  assert.equal(await point(this).count(), 0)
})
