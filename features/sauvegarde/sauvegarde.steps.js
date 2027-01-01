import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { exportSave, parseImport, describeSave, savedEnemyHp, slotKey } from '../../src/lib/save.js'
import { savedWave, bossSnapshot, restoreBoss, cooldownsLeft, restoreCooldowns } from '../../src/lib/resume.js'
import { ACTIVE_IDS, activeById, activeTimings } from '../../src/lib/actives.js'
import { TELEGRAPHS } from '../../src/lib/boss.js'
import { BASE_INVENTORY_CAP, RELIQUES } from '../../src/lib/reliques.js'
import { TREE, nodeById, treeEffects } from '../../src/lib/tree.js'
import { rescueSlots, setSingleBuy } from '../../src/lib/rescue.js'
import { attendre, apresRechargement } from '../_commun/navigateur.js'

const CHAMPS = {
  Or: ['gold'],
  Zone: ['currentZone'],
  Vague: ['wave'],
  Record: ['deepestEver'],
  Gloire: ['gloire'],
  Croisades: ['prestigeCount'],
  'Légendes': ['legendeCount'],
  Paysans: ['counts', 'paysan'],
  Paladins: ['counts', 'paladin'],
}
const NOEUDS_DISPARUS = {
  'Clé de voûte de Guerre': 'guerre-cle',
  'Croisade Sanglante': 'guerre-apex',
  'Couronne de Croisade': 'couronne',
}

const CHEMINS_RETIRES = {
  'Fureur Ultime': ['guerre', 'lame'],
  'Or du Sang': ['fortune', 'pillage'],
  'Fonte Sacrée': ['reliques', 'reliquaire'],
  'Héritage': ['croisade', 'heritage'],
}

const relique = (nom) => Object.keys(RELIQUES).find(id => RELIQUES[id].name === nom)
const competence = (nom) => ACTIVE_IDS.find(id => activeById(id).name === nom)
const annonce = (nom) => Object.keys(TELEGRAPHS).find(id => TELEGRAPHS[id].name === nom)
const lireChamp = (partie, champ) => CHAMPS[champ].reduce((valeur, cle) => valeur?.[cle], partie)

function composer(table) {
  const partie = { counts: {} }
  for (const [champ, texte] of table.raw()) {
    if (champ === 'Succès') {
      partie.achievements = Array.from({ length: Number(texte) }, (_, i) => `succes-${i}`)
      continue
    }
    const [cle, sousCle] = CHAMPS[champ]
    if (sousCle) partie[cle][sousCle] = Number(texte)
    else partie[cle] = Number(texte)
  }
  return partie
}

let lancements = 0
const lancerLeJeu = () => import(`../../src/lib/save.js?lancement=${++lancements}`)
const rouvrir = async () => (await lancerLeJeu()).loadSave()
const deposer = (donnees) => localStorage.setItem(slotKey(1), JSON.stringify(donnees))

async function enregistrer(partie) {
  (await lancerLeJeu()).saveNow(partie)
}

Given('une partie où j\'ai :', function (table) {
  this.jeu = composer(table)
})

Given('une partie avec {string} équipée à +{int} et {string} à l\'inventaire', function (portee, niveau, rangee) {
  this.jeu = {
    equipped: { banniere: { uid: 1, defId: relique(portee), rarity: 'rare', level: niveau } },
    inventory: [{ uid: 2, defId: relique(rangee), rarity: 'commun', level: 0 }],
  }
})

Given('aucune sauvegarde sur l\'appareil', function () {
  assert.equal(localStorage.getItem(slotKey(1)), null)
})

Given('une sauvegarde illisible sur l\'appareil', function () {
  localStorage.setItem(slotKey(1), '{"gold": 12')
})

When('la partie est sauvegardée puis rouverte', async function () {
  if (this.jeu) await enregistrer(this.jeu)
  this.rouverte = await rouvrir()
})

When('la partie est rouverte, sauvegardée puis rouverte encore', async function () {
  await enregistrer(await rouvrir())
})

Then('la partie rouverte contient :', function (table) {
  const lue = table.raw().map(([champ]) => [champ, lireChamp(this.rouverte, champ)])
  assert.deepEqual(lue, table.raw().map(([champ, texte]) => [champ, Number(texte)]))
})

Then('la partie rouverte a {string} équipée à +{int} et {string} à l\'inventaire', function (portee, niveau, rangee) {
  const { equipped, inventory } = this.rouverte
  assert.deepEqual([equipped.banniere.defId, equipped.banniere.level], [relique(portee), niveau])
  assert.deepEqual(inventory.map(r => r.defId), [relique(rangee)])
})

Then('la partie rouverte est neuve', async function () {
  assert.equal(await rouvrir(), null)
})

Given('une sauvegarde arrêtée à la vague {int} de la zone {int}', function (vague, zone) {
  this.jeu = { currentZone: zone, wave: vague }
})

Then('la partie reprend à la vague {int}', function (vague) {
  assert.equal(savedWave(this.jeu, this.jeu.currentZone), vague)
})

Given('une sauvegarde arrêtée face à un {string} à {int} points de vie sur {int}', function (nom, pv, pvMax) {
  assert.ok(pv < pvMax)
  this.jeu = { enemyName: nom, enemyHp: pv }
})

Then('la partie reprend face à un {string} à {int} points de vie sur {int}', function (nom, pv, pvMax) {
  assert.equal(savedEnemyHp(this.jeu, { name: nom, hpMax: pvMax }) ?? pvMax, pv)
})

Given('une sauvegarde où {string} se recharge encore {int} secondes', function (nom, secondes) {
  const id = competence(nom)
  this.jeu = { cooldowns: cooldownsLeft({ [id]: secondes * 1000 }, { [id]: { ready: false } }, 0) }
})

Then('la partie reprend avec {string} prête dans {int} secondes', function (nom, secondes) {
  const durees = Object.fromEntries(ACTIVE_IDS.map(id => [id, activeTimings(id).cooldownMs]))
  const reprises = restoreCooldowns(this.jeu.cooldowns, durees)
  assert.equal(reprises[competence(nom)].remainingMs, secondes * 1000)
})

Given('une sauvegarde arrêtée sur l\'annonce {string} à {int} coups de la fin', function (nom, coups) {
  this.jeu = bossSnapshot({
    isBoss: true, fired: [0], missed: [], telegraph: annonce(nom), ticksLeft: coups, activeState: {},
  })
})

Then('la partie reprend sur l\'annonce {string} à {int} coups de la fin', function (nom, coups) {
  const { telegraph, ticksLeft } = restoreBoss(this.jeu, 0.7)
  assert.deepEqual([telegraph, ticksLeft], [annonce(nom), coups])
})

Given('une sauvegarde de l\'époque de la Forge avec :', function (table) {
  const niveaux = table.raw().map(([nom, niveau]) => [nom.toLowerCase(), Number(niveau)])
  deposer({ version: 1, gloire: 0, metaLevels: Object.fromEntries(niveaux) })
})

Given('une sauvegarde de l\'époque de l\'Arbre en colonnes avec les {int} premiers nœuds de Guerre', function (nombre) {
  deposer({ version: 2, gloire: 0, treeNodes: Array.from({ length: nombre }, (_, i) => `guerre-${i + 1}`) })
})

Given('une sauvegarde de l\'époque de la Couronne qui possède {string}', function (nom) {
  deposer({ version: 3, gloire: 0, treeNodes: [NOEUDS_DISPARUS[nom]] })
})

Given('une sauvegarde de l\'époque de la Couronne avec la Voie du Cor entière', function () {
  deposer({ version: 3, gloire: 0, treeNodes: [1, 2, 3, 4].map(n => `guerre-cor${n}`) })
})

Given('une sauvegarde de l\'époque des deux voies qui possède le chemin de {string}', function (nom) {
  const [branche, voie] = CHEMINS_RETIRES[nom]
  const suite = [1, 2, 3, 4].map(n => `${branche}-${voie}${n}`)
  this.gardes = ['racine', `${branche}-tronc1`, `${branche}-tronc2`, ...suite.slice(0, 3)]
  deposer({ version: 4, gloire: 0, treeNodes: [...this.gardes, suite[3]] })
})

Then('la partie rouverte garde les {int} autres nœuds du chemin', async function (nombre) {
  const { treeNodes } = await rouvrir()
  assert.deepEqual([treeNodes, treeNodes.length], [this.gardes, nombre])
})

Then('la partie rouverte a {int} Gloire à dépenser', async function (gloire) {
  assert.equal((await rouvrir()).gloire, gloire)
})

Then('la partie rouverte possède {string} et {string}', async function (premier, second) {
  assert.deepEqual((await rouvrir()).treeNodes.map(id => nodeById(id).name), [premier, second])
})

Given('une partie qui porte une mythique à +{int} et garde {int} légendaires', function (niveau, nombre) {
  const arme = { uid: 1, defId: 'hache_brisee', rarity: 'mythique', level: niveau, equippedAt: 1000 }
  const inventory = Array.from({ length: nombre }, (_, i) => ({ uid: 2 + i, defId: 'oriflamme', rarity: 'legendaire', level: 0 }))
  this.jeu = { gold: 1, inventory, equipped: { arme, armure: null, banniere: null, amulette: null }, nextReliqueUid: 2 + nombre }
})

Then('la partie rouverte porte la même mythique et garde ses {int} légendaires', function (nombre) {
  assert.deepEqual(this.rouverte.equipped.arme, this.jeu.equipped.arme)
  assert.equal(this.rouverte.inventory.length, nombre)
  assert.deepEqual(this.rouverte.inventory, this.jeu.inventory)
})

When('le code de cette partie est copié puis collé', function () {
  this.lecture = parseImport(exportSave(this.jeu))
  this.rouverte = this.lecture.data
})

When('le code de cette partie est collé sans sa deuxième moitié', function () {
  const code = exportSave(this.jeu)
  this.lecture = parseImport(code.slice(0, code.length / 2))
})

When('le code collé est {string}', function (texte) {
  this.lecture = parseImport(texte)
})

When('le code collé a été retouché avec de l\'or écrit en lettres', function () {
  this.lecture = parseImport(exportSave({ gold: 'abc', inventory: 5, currentZone: 2 }))
})

Then('le code est refusé avec {string}', function (message) {
  assert.deepEqual(this.lecture, { ok: false, reason: message })
})

Then('le code annonce la zone {int}, le record {int}, {int} Croisade(s), {int} Légende(s) et {int} succès',
  function (zone, record, croisades, legendes, succes) {
    assert.deepEqual(describeSave(this.lecture.data), { zone, record, croisades, legendes, succes })
  })

Given('la partie {int} est arrivée en zone {int}', async function (numero, zone) {
  (await lancerLeJeu()).switchSlot(numero)
  await enregistrer({ currentZone: zone })
})

When('la partie {int} est choisie', async function (numero) {
  (await lancerLeJeu()).switchSlot(numero)
})

Then('les parties se présentent ainsi :', async function (table) {
  const lignes = (await lancerLeJeu()).slotSummaries().map(p => ({
    partie: `Partie ${p.slot}`,
    'état': p.resume ? `Zone ${p.resume.zone}` : 'Nouvelle partie',
    'en cours': p.active ? 'oui' : 'non',
  }))
  assert.deepEqual(lignes, table.hashes())
})

Given('la partie en cours est en zone {int} avec {nombre} or et {int} paysans', function (zone, or, paysans) {
  this.partie = {
    currentZone: zone, zonesUnlocked: zone, zonesCleared: zone - 1, deepestEver: zone, gold: or, counts: { paysan: paysans },
  }
})

When('la partie {int} est effacée', async function (numero) {
  (await lancerLeJeu()).eraseSlot(numero)
})

When('la partie {int} est effacée après confirmation', async function (numero) {
  await this.page.click(`.partie-effacer[aria-label="Effacer la partie ${numero}"]`)
  await apresRechargement(this, () => this.page.click(`.partie-confirmation button:has-text("Effacer la partie ${numero}")`))
})

When('la partie {int} est ouverte depuis les Réglages', async function (numero) {
  await apresRechargement(this, () => this.page.click(`.partie:has-text("Partie ${numero}")`))
})

When('le code d\'une partie en zone {int} avec {int} paysans est collé dans les Réglages', async function (zone, paysans) {
  const code = exportSave({ currentZone: zone, zonesUnlocked: zone, deepestEver: zone, counts: { paysan: paysans }, soundOn: false })
  await this.page.locator('.settings-code').last().fill(code)
})

Then('la partie {int} affiche {string}', async function (numero, texte) {
  const carte = this.page.locator('.partie', { hasText: `Partie ${numero}` })
  assert.ok((await carte.textContent()).includes(texte), `« ${texte} » manque à la partie ${numero}`)
})

Then('la partie à l\'écran se joue à {string}', async function (nom) {
  const lue = async () => (await this.page.textContent('.zone-name')).trim() === nom
  await attendre(this, lue, `la zone affichée n'est pas « ${nom} »`)
})

Then('la partie à l\'écran compte {int} paysans', async function (nombre) {
  const paysans = this.page.locator('.unit', { hasText: 'Paysan' }).locator('.unit-count')
  await attendre(this, async () => (await paysans.textContent()).includes(String(nombre)), `il n'y a pas ${nombre} paysans`)
})

Given('une partie qui possède les nœuds {string}', function (noms) {
  this.jeu = { gloire: 0, treeNodes: noms.split(', ').map(nom => TREE.find(n => n.name === nom).id) }
})

Then('la partie rouverte tient {int} reliques au sac', function (places) {
  assert.equal(BASE_INVENTORY_CAP + treeEffects(this.rouverte.treeNodes).invCapBonus, places)
})

When('le code de secours de cette partie est copié puis collé', async function () {
  await enregistrer(this.jeu)
  this.rouverte = parseImport(rescueSlots()[0].text).data
})

Then('la partie {int} est donnée telle quelle sur la page de secours', function (numero) {
  const { state, text } = rescueSlots()[numero - 1]
  assert.deepEqual([state, text], ['broken', localStorage.getItem(slotKey(numero))])
})

Given('une partie réglée sur l\'achat MAX avec {int} or', async function (or) {
  await enregistrer({ gold: or, buyMode: 'max' })
})

When('la partie repasse à ×1 depuis la page de secours', function () {
  assert.equal(setSingleBuy(1), true)
})

Then('la partie rouverte achète en ×1 et garde {int} or', async function (or) {
  const { buyMode, gold } = await rouvrir()
  assert.deepEqual([buyMode, gold], ['x1', or])
})
