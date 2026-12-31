import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import {
  ACHIEVEMENTS, ACHIEVEMENT_RARITIES, newlyUnlocked, achievementEffects, progress,
} from '../../src/lib/achievements.js'
import { TREE } from '../../src/lib/tree.js'
import { formatBonus } from '../../src/lib/format.js'
import { attendre } from '../_commun/navigateur.js'

const FAMILLES = {
  Paysans: ['troupe-paysan', (n) => ({ counts: { paysan: n } })],
  Soldats: ['troupe-soldat', (n) => ({ counts: { soldat: n } })],
  Chevaliers: ['troupe-chevalier', (n) => ({ counts: { chevalier: n } })],
  Champions: ['troupe-champion', (n) => ({ counts: { champion: n } })],
  Paladins: [null, (n) => ({ counts: { paladin: n } })],
  'Zone atteinte': ['profondeur', (n) => ({ deepestEver: n })],
  Boss: ['boss', (n) => ({ bossKills: n })],
  Vagues: ['vagues', (n) => ({ wavesTotal: n })],
  Critiques: ['crit', (n) => ({ critCount: n })],
  'Compétences': ['actifs', (n) => ({ activesCast: n })],
  Reliques: ['reliques', (n) => ({ relicsFound: n })],
  'Légendaires': ['legendaires', (n) => ({ legendaryFound: n })],
  Forges: ['forge', (n) => ({ forgeCount: n })],
  Fusions: ['fusion', (n) => ({ fuseCount: n })],
  'Or amassé': ['or', (n) => ({ goldTotal: n })],
  Croisades: ['croisade', (n) => ({ prestigeCount: n })],
  'Légendes': ['legende', (n) => ({ legendeCount: n })],
  'Nœuds d\'Arbre': ['arbre', (n) => ({ treeNodes: n })],
  'Points de Panthéon': ['pantheon', (n) => ({ pantheonSpent: n })],
  'Améliorations': ['ameliorations', (n) => ({ upgradeLevels: n })],
  'Familles complètes': ['familles-completes', (n) => ({ famillesCompletes: n })],
  'Troupes légendaires': ['troupes-legendaires', (n) => ({ troupesLegendaires: n })],
}

const troupes = (...noms) => ({ counts: Object.fromEntries(noms.map(nom => [nom, 1])) })
const SITUATIONS = {
  'quatre sortes de troupes': troupes('paysan', 'soldat', 'chevalier', 'champion'),
  'cinq sortes de troupes': troupes('paysan', 'soldat', 'chevalier', 'champion', 'paladin'),
  'trois reliques équipées': { equippedCount: 3 },
  'quatre reliques équipées': { equippedCount: 4 },
  'aucune relique au plafond': { maxForged: 0 },
  'une relique au plafond': { maxForged: 1 },
  'une voie du Panthéon à 9': { pantheonMin: 9, pantheonMax: 10 },
  'les quatre voies à 10': { pantheonMin: 10, pantheonMax: 10 },
  'une voie du Panthéon à 99': { pantheonMax: 99 },
  'une voie du Panthéon à 100': { pantheonMax: 100 },
  'quatre biomes joués': { biomesSeen: 4 },
  'cinq biomes joués': { biomesSeen: 5 },
  'aucune Croisade depuis le Néant': { neantCrusades: 0 },
  'une Croisade depuis le Néant': { neantCrusades: 1 },
  'la zone 9 sans nœud': { deepestNoTree: 9 },
  'la zone 10 sans nœud': { deepestNoTree: 10 },
  'aucune famille éveillée': { familleEveillee: 0 },
  'une famille éveillée': { familleEveillee: 1 },
  'vingt-trois sortes de reliques': { sortesReliques: 23 },
  'vingt-quatre sortes de reliques': { sortesReliques: 24 },
  'aucune mythique': { mythiques: 0 },
  'une mythique possédée': { mythiques: 1 },
  'trois mythiques portées': { mythiquesPortees: 3 },
  'quatre mythiques portées': { mythiquesPortees: 4 },
  'aucun coup de Max assez grand': { exploits: [] },
  'cinq niveaux forgés d un coup': { exploits: ['forge-max'] },
  'aucune troupe légendaire au sommet': { legendaireAuSommet: 0 },
  'une troupe légendaire au sommet': { legendaireAuSommet: 1 },
  'la foule jamais vue': { exploits: [] },
  'la foule vue': { exploits: ['pouvoir:jacquerie'] },
  'les lances jamais vues': { exploits: [] },
  'les lances vues': { exploits: ['pouvoir:lances'] },
  'la charge jamais vue': { exploits: [] },
  'la charge vue': { exploits: ['pouvoir:charge'] },
  'le géant jamais vu': { exploits: [] },
  'le géant vu': { exploits: ['pouvoir:geant'] },
  'le jugement jamais vu': { exploits: [] },
  'le jugement vu': { exploits: ['pouvoir:jugement'] },
  'le départ choisi pas acheté': { departAchete: false },
  'le départ choisi acheté': { departAchete: true },
  'le Sacre pas acheté': { sacre: false },
  'le Sacre acheté': { sacre: true },
  'un départ en zone 29': { departZone: 29 },
  'un départ en zone 30': { departZone: 30 },
  'aucune Croisade partie de loin': { exploits: [] },
  'une Croisade partie de loin': { exploits: ['croisade-lointaine'] },
  'aucune redistribution': { exploits: [] },
  'une redistribution': { exploits: ['redistribution'] },
  'aucun boss sous l armée comptée': { exploits: [] },
  'un boss sous l armée comptée': { exploits: ['regle:armee'] },
  'aucun boss sous le sablier': { exploits: [] },
  'un boss sous le sablier': { exploits: ['regle:sablier'] },
  'aucun oiseau lâché': { exploits: [] },
  'un oiseau lâché': { exploits: ['oiseau-lache'] },
  'un record de tir à 1999': { tirRecord: 1999 },
  'un record de tir à 2000': { tirRecord: 2000 },
  'aucun Sceau': { sceauxGagnes: 0 },
  'un Sceau gagné': { sceauxGagnes: 1 },
  'deux Sceaux en or': { sceauxEnOr: 2 },
  'trois Sceaux en or': { sceauxEnOr: 3 },
  'l\'Arbre entier': { treeNodes: TREE.length },
  'tout l\'Arbre sauf un nœud': { treeNodes: TREE.length - 1 },
}

const espaces = (texte) => texte.replace(/[\u00a0\u202f]/g, ' ')
const liste = (texte) => texte.split(' ; ').filter(Boolean)
const nomCourt = (a) => espaces(a.short ?? a.name)
const PALIER = /\d+(?:[ ,]\d+)*(?: (?:M|Md|T|P|E|Z)(?!\p{L}))?/u

function succes(nom) {
  const trouve = ACHIEVEMENTS.find(a => nomCourt(a) === nom)
  assert.ok(trouve, `le succès « ${nom} » n'existe pas`)
  return trouve
}

function evaluer(monde, etat) {
  monde.etat = etat
  monde.gagnes = newlyUnlocked(etat, monde.acquis ?? [])
}

Then('les succès {string} tombent aux paliers {string}', function (nom, attendus) {
  const [famille] = FAMILLES[nom]
  const paliers = ACHIEVEMENTS.filter(a => a.family === famille).map(a => nomCourt(a).match(PALIER)[0])
  assert.deepEqual(paliers, liste(attendus))
})

Given('le succès {string} pas encore obtenu', function (nom) {
  this.vise = succes(nom)
  this.acquis = []
})

Then('le succès annonce {string}', function (texte) {
  assert.equal(espaces(this.vise.desc), texte)
})

When('le compteur de succès {string} est à {int}', function (nom, valeur) {
  evaluer(this, FAMILLES[nom][1](valeur))
})

When('la situation du succès est {string}', function (situation) {
  assert.ok(SITUATIONS[situation], `situation inconnue : ${situation}`)
  evaluer(this, SITUATIONS[situation])
})

Then('le succès n\'est pas obtenu', function () {
  assert.equal(this.gagnes.includes(this.vise.id), false)
})

Then('le succès est obtenu', function () {
  assert.equal(this.gagnes.includes(this.vise.id), true)
})

Then('les succès obtenus sont {string}', function (noms) {
  assert.deepEqual(this.gagnes, liste(noms).map(nom => succes(nom).id))
})

Then('le succès {string} est avancé à {int} sur {int}', function (nom, actuel, cible) {
  assert.deepEqual(succes(nom).progress({ counts: {}, ...this.etat }), { current: actuel, target: cible })
})

Given('les succès obtenus {string}', function (noms) {
  this.acquis = liste(noms).map(nom => succes(nom).id)
})

Given('tous les succès obtenus', function () {
  this.acquis = ACHIEVEMENTS.map(a => a.id)
})

Then('le compteur des succès affiche {string}', function (texte) {
  const { done, total } = progress(this.acquis)
  assert.equal(`${done} / ${total}`, texte)
})

Then('les succès multiplient les dégâts par {nombre}, l\'or par {nombre}, les reliques par {nombre} et la Gloire par {nombre}',
  function (degats, or, reliques, gloire) {
    const effets = achievementEffects(this.acquis)
    const lus = [effets.dmgMult, effets.goldMult, effets.relicMult, effets.gloireMult].map(v => Number(v.toFixed(6)))
    assert.deepEqual(lus, [degats, or, reliques, gloire])
  })

Then('le résumé des succès affiche {string}', function (attendu) {
  const effets = achievementEffects(this.acquis)
  const resume = [['dégâts', effets.dmgMult], ['or', effets.goldMult], ['reliques', effets.relicMult], ['Gloire', effets.gloireMult]]
    .map(([nom, v]) => `×${formatBonus(v)} ${nom}`)
  assert.deepEqual(resume, liste(attendu))
})

Then('{int} succès sont de rareté {string} et affichent {string}', function (nombre, rarete, bonus) {
  const [id, { mult }] = Object.entries(ACHIEVEMENT_RARITIES).find(([, r]) => r.label === rarete)
  assert.equal(ACHIEVEMENTS.filter(a => a.rarity === id).length, nombre)
  assert.equal(`×${mult.toFixed(3).replace('.', ',')}`, bonus)
})

Then('les succès à un s\'intitulent {string}', function (noms) {
  assert.deepEqual(ACHIEVEMENTS.map(nomCourt).filter(nom => /^1 (?!\d)/.test(nom)), liste(noms))
})

Then('le succès {string} est de rareté {string}', function (nom, rarete) {
  assert.equal(ACHIEVEMENT_RARITIES[succes(nom).rarity].label, rarete)
})

Given('une armée de {int} paysans pour les succès', function (paysans) {
  this.partie = { gold: 5000, counts: { paysan: paysans } }
})

Then('le bouton des succès affiche {string}', async function (compte) {
  const badge = this.page.locator('.header-btn', { hasText: 'Succès' }).locator('.badge')
  await attendre(this, async () => (await badge.textContent()).trim() === compte, `le compteur de succès n'est pas « ${compte} »`)
})

Then('le succès annoncé à l\'écran est {string}', async function (nom) {
  const annonce = this.page.locator('.achievement-toast-title')
  await attendre(this, async () => (await annonce.count()) === 1 && (await annonce.textContent()) === nom,
    `le succès « ${nom} » n'est pas annoncé`)
})

Then('la fenêtre des succès annonce {string}', async function (texte) {
  await this.page.locator('.header-btn', { hasText: 'Succès' }).click()
  const fenetre = this.page.locator('.modal')
  await attendre(this, async () => espaces(await fenetre.textContent()).includes(texte),
    `la fenêtre des succès ne dit pas « ${texte} »`)
  await this.page.locator('.modal .modal-btn', { hasText: 'Fermer' }).click()
})

Then('aucun succès n\'est annoncé à l\'écran', async function () {
  assert.equal(await this.page.locator('.achievement-toast').count(), 0)
})
