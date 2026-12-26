import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { CARTES, CARTE_IDS, tirerCartes, montants, sanitizeConseil } from '../../src/lib/conseil.js'
import { formatNumber } from '../../src/lib/format.js'
import { attendre } from '../_commun/navigateur.js'
import { lireNombre } from '../_commun/monde.js'

const MINUTE = 60 * 1000
const HEURE = 60 * MINUTE
const GAINS = { gold: 'or', gloire: 'Gloire', relique: 'relique', paysans: 'paysans' }
const SANS_ARMEE = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }

const carteNommee = (titre) => CARTE_IDS.find(id => CARTES[id].titre === titre)
const espaces = (texte) => texte.replace(/[\u00a0\u202f]/g, ' ')

function texteGain(effet) {
  const [[cle, valeur]] = Object.entries(effet)
  if (cle === 'relique') return valeur > 1 ? `${valeur} reliques` : 'une relique'
  return `${formatNumber(valeur)} ${GAINS[cle]}`
}

When('le Conseil se réunit après {int} minutes d\'absence', function (minutes) {
  this.cartes = tirerCartes(minutes * MINUTE, Math.random, 0)
})

When('le Conseil se réunit après {int} minutes d\'absence avec un sort de {nombre}', function (minutes, sort) {
  this.cartes = tirerCartes(minutes * MINUTE, () => sort, 0)
})

Given('le Conseil réuni après {int} minutes d\'absence', function (minutes) {
  this.cartes = tirerCartes(minutes * MINUTE, Math.random, 0)
})

When('les cartes ont attendu {int} heures', function (heures) {
  this.cartes = sanitizeConseil(this.cartes, heures * HEURE)
})

Then('les cartes du Conseil sont au nombre de {int}', function (nombre) {
  assert.equal(this.cartes.length, nombre)
})

Then('aucune carte n\'est présentée deux fois', function () {
  assert.equal(new Set(this.cartes.map(c => c.id)).size, this.cartes.length)
})

Then('le choix se présente ainsi sur chaque carte :', function (table) {
  const lignes = CARTE_IDS.map(id => CARTES[id]).map(c => ({
    carte: c.titre,
    'premier choix': c.a.label,
    gain: GAINS[c.a.gain],
    'second choix': c.b.label,
    'autre gain': GAINS[c.b.gain],
  }))
  assert.deepEqual(lignes, table.hashes())
})

Given('le Conseil juge dans une zone où l\'ennemi ordinaire vaut {nombre} or, avec {nombre} Gloire à gagner et {nombre} paysans',
  function (or, gloire, paysans) {
    this.contexteConseil = { zoneGold: or, pendingGloire: gloire, paysans }
  })

Then('le choix {string} de la carte {string} rapporte {string}', function (choix, titre, gain) {
  const id = carteNommee(titre)
  const cote = ['a', 'b'].find(c => CARTES[id][c].label === choix)
  assert.equal(espaces(texteGain(montants(id, this.contexteConseil)[cote])), gain)
})

const absent = (heures) => ({ savedAt: Date.now() - heures * HEURE, counts: SANS_ARMEE, gold: 0 })
const enAttente = (titre) => ({ id: carteNommee(titre), expiresAt: Date.now() + HEURE })

Given('le Conseil attend un joueur parti depuis {int} heures', function (heures) {
  this.partie = absent(heures)
})

Given('le Conseil attend un joueur parti depuis {int} heures, avec la carte {string} déjà en attente',
  function (heures, titre) {
    this.partie = { ...absent(heures), conseil: [enAttente(titre)] }
  })

Given('le Conseil attend avec la carte {string} et un camp sans armée à {nombre} or', function (titre, or) {
  this.partie = { counts: SANS_ARMEE, gold: or, conseil: [enAttente(titre)] }
})

When('le premier choix de la première carte est pris', async function () {
  await this.page.locator('.conseil-carte').first().locator('.conseil-choix button').first().click()
})

Then('le Conseil montre {int} carte(s) à l\'écran', async function (nombre) {
  const cartes = this.page.locator('.conseil-carte')
  await attendre(this, async () => (await cartes.count()) === nombre, `le Conseil ne montre pas ${nombre} carte(s)`)
})

Then('le Conseil signale {int} carte(s) en haut de l\'écran', async function (nombre) {
  const badge = this.page.locator('.header-btn', { hasText: 'Conseil' }).locator('.badge')
  const lu = async () => (await badge.count()) === 1 && (await badge.textContent()).trim() === String(nombre)
  await attendre(this, lu, `l'en-tête n'annonce pas ${nombre} carte(s)`)
})

Then('la carte {string} n\'apparaît qu\'une fois', async function (titre) {
  assert.equal(await this.page.locator('.conseil-titre', { hasText: titre }).count(), 1)
})

const chiffres = async (locator) => Number((await locator.textContent()).replace(/\D/g, ''))

const LECTURES = {
  or: (page) => chiffres(page.locator('.resource.gold .value')),
  Gloire: (page) => chiffres(page.locator('.resource.gloire .value')),
  paysans: (page) => chiffres(page.locator('.unit', { hasText: 'Paysan' }).locator('.unit-count')),
  reliques: async (page) => {
    const sauvee = await page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))
    return sauvee.inventory.length
  },
}

Then('le Conseil fait passer {string} à {nombre}', async function (ressource, total) {
  const lu = async () => (await LECTURES[ressource](this.page)) === total
  await attendre(this, lu, `« ${ressource} » ne vaut pas ${total}`)
})

Given('le Conseil tient un sort favorable', async function () {
  await this.page.evaluate(() => { Math.random = () => 0.999 })
})

Then('le Conseil a porté au compte des succès {nombre} or amassé et {int} relique légendaire', async function (or, legendaires) {
  const sauvee = await this.page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))
  assert.deepEqual([sauvee.goldTotal, sauvee.legendaryFound], [or, legendaires])
})

Given('le Conseil attend face au boss avec la carte {string} et un camp sans armée à {nombre} or', function (titre, or) {
  this.partie = {
    counts: SANS_ARMEE, gold: or, conseil: [enAttente(titre)],
    wave: 10, enemyName: 'Roi Gobelin', enemyHp: 700,
  }
})

Given('le Conseil attend avec la carte {string}, qui expire dans {int} secondes', function (titre, secondes) {
  this.partie = { conseil: [{ id: carteNommee(titre), expiresAt: Date.now() + secondes * 1000 }] }
})

Then('le Conseil n\'est plus proposé en haut de l\'écran', async function () {
  const bouton = this.page.locator('.header-btn', { hasText: 'Conseil' })
  await attendre(this, async () => (await bouton.count()) === 0, 'la carte expirée est restée')
})

Then('le Conseil montre le gain {string}', async function (gain) {
  const lu = async () => (await this.page.locator('.conseil-bilan').count()) === 1
    && espaces(await this.page.locator('.conseil-bilan').innerText()).includes(gain)
  await attendre(this, lu, `le Conseil ne montre pas « ${gain} »`)
})
