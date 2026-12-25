import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import {
  TREE, BRANCHES, branchNodes, buyNode, buyAllAffordable, costToReach, treeEffects,
  treeTotalCost, buyEcho, echoCost,
} from '../../src/lib/tree.js'
import { TROOPS } from '../../src/lib/content.js'
import { activeById } from '../../src/lib/actives.js'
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
  'or au départ': 'startGold',
}
const EFFETS_ECHO = { 'dégâts': 'dmgMult', or: 'goldMult', 'effets des reliques': 'relicEffectMult', Gloire: 'gloireMult' }

const arrondi = (n) => Math.round(n * 100) / 100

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

Then('la branche {string} offre {string} et {string}, en {int} nœuds pour {nombre} Gloire', function (nom, premiere, seconde, nombre, total) {
  const noeuds = branchNodes(branche(nom))
  assert.deepEqual([...new Set(noeuds.map(n => n.limbName).filter(Boolean))], [premiere, seconde])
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

Then('l\'Écho suivant le niveau {int} coûte {int} Gloire', function (niveau, prix) {
  assert.equal(echoCost(niveau), prix)
})

Then('l\'Écho {string} au niveau {int} multiplie {string} par {nombre}', function (nom, niveau, effet, facteur) {
  assert.equal(treeEffects([], { [branche(nom)]: niveau })[EFFETS_ECHO[effet]], facteur)
})

Given('un Arbre encore vierge avec {int} Gloire', function (gloire) {
  this.partie = { gloire, treeNodes: [] }
})

Then('l\'Arbre affiche {int} Gloire à dépenser', async function (gloire) {
  const lue = async () => (await this.page.textContent('.forge-gloire')).includes(` ${gloire} à dépenser`)
  await attendre(this, lue, `l'Arbre n'affiche pas ${gloire} Gloire`)
})
