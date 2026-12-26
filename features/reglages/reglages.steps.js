import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { SON_IDS, clampVolume, creerLecteur } from '../../src/lib/audio.js'
import { saveSound, loadSound } from '../../src/lib/save.js'
import { lireNombre } from '../_commun/monde.js'
import { attendre } from '../_commun/navigateur.js'

const EFFETS = {
  frappe: 'frappe',
  'frappe en rythme': 'tambour',
  'coup critique': 'critique',
  'mort d\'un ennemi': 'mobMort',
  'mort d\'un boss': 'bossMort',
  recrutement: 'recrutement',
  'relique trouvée': 'relique',
  'relique légendaire': 'legendaire',
  'succès obtenu': 'succes',
  'coup de marteau': 'marteau',
  'attaque annoncée': 'telegraphe',
  'faille ouverte': 'faille',
  'départ en Croisade': 'prestige',
}
const PANNES = {
  absents: { chercher: async () => ({ ok: false }) },
  'bloqués': { chercher: async () => { throw new Error('bloqué') } },
  illisibles: { decoder: (_, ok, ko) => ko(new Error('illisible')) },
}

const fichierLu = async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) })
const tour = () => new Promise(r => setImmediate(r))

function fauxNavigateur({ decoder = (octets, ok) => ok('fichier'), etat = 'running' } = {}) {
  const joues = []
  const rampe = (notes) => ({
    setValueAtTime: (v) => notes.push(v),
    exponentialRampToValueAtTime: (v) => notes.push(v),
  })
  const noeud = (origine) => () => {
    const notes = []
    return {
      notes,
      gain: rampe(notes),
      frequency: rampe([]),
      connect(suivant) {
        this.sortie = suivant
        return suivant
      },
      start() {
        joues.push({ origine, force: Math.max(...this.sortie.notes) })
      },
      stop() {},
    }
  }
  const contexte = {
    joues,
    currentTime: 0,
    state: etat,
    destination: {},
    decodeAudioData: decoder,
    resume() {
      contexte.state = 'running'
    },
    createGain: noeud(),
    createOscillator: noeud('jeu'),
    createBufferSource: noeud('fichier'),
  }
  return contexte
}

async function preparer(monde, { chercher = fichierLu, ...navigateur } = {}) {
  monde.navigateurSonore = fauxNavigateur(navigateur)
  const urls = Object.fromEntries(SON_IDS.map(id => [id, id]))
  monde.lecteur = creerLecteur(() => monde.navigateurSonore, { urls, chercher })
  monde.lecteur.reveiller()
  await tour()
}

function emettre(monde, moment, reglages = { soundOn: true, volume: 1 }) {
  assert.ok(EFFETS[moment], `bruitage inconnu : ${moment}`)
  const avant = monde.navigateurSonore.joues.length
  monde.lecteur.jouer(EFFETS[moment], reglages)
  return monde.navigateurSonore.joues.slice(avant)
}

const sonore = (coche) => coche === 'activé'
const texteVolume = (texte) => Number.isNaN(lireNombre(texte)) ? texte : lireNombre(texte)

Given('un volume sauvegardé à {string}', function (texte) {
  this.volume = clampVolume(texteVolume(texte))
})

Given('aucun réglage de volume', function () {
  this.volume = clampVolume(undefined)
})

Then('le volume repris est {int} %', function (pourcent) {
  assert.equal(Math.round(this.volume * 100), pourcent)
})

Given('un réglage sonore {string} au volume de {int} %', function (coche, pourcent) {
  this.reglages = { soundOn: sonore(coche), volume: pourcent / 100 }
})

When('le réglage est sauvegardé puis relu', function () {
  saveSound(this.reglages)
  this.relu = loadSound()
})

Then('le réglage relu est {string} au volume de {int} %', function (coche, pourcent) {
  assert.deepEqual([this.relu.soundOn, clampVolume(this.relu.volume)], [sonore(coche), pourcent / 100])
})

Then('le réglage sonore laisse la frappe s\'entendre', async function () {
  await preparer(this)
  assert.equal(emettre(this, 'frappe', this.reglages).length, 1)
})

Then('le réglage sonore laisse la frappe muette', async function () {
  await preparer(this)
  assert.equal(emettre(this, 'frappe', this.reglages).length, 0)
})

Given('des fichiers sonores chargés', async function () {
  await preparer(this)
})

Given('des fichiers sonores absents', async function () {
  await preparer(this, PANNES.absents)
})

Given('des fichiers sonores bloqués', async function () {
  await preparer(this, PANNES['bloqués'])
})

Given('des fichiers sonores illisibles', async function () {
  await preparer(this, PANNES.illisibles)
})

Then('l\'effet sonore {string} vient de son fichier', function (moment) {
  assert.deepEqual(emettre(this, moment).map(j => j.origine), ['fichier'])
})

Then('l\'effet sonore {string} est fabriqué par le jeu', function (moment) {
  assert.deepEqual(emettre(this, moment).map(j => j.origine), ['jeu'])
})

Then('l\'effet sonore {string} au volume de {int} % sort à {int} % de la puissance', function (moment, volume, force) {
  const [joue] = emettre(this, moment, { soundOn: true, volume: volume / 100 })
  assert.equal(Math.round(joue.force * 100), force)
})

Then('l\'effet sonore {string} sonne moins fort que {string}', function (bas, haut) {
  assert.ok(emettre(this, bas)[0].force < emettre(this, haut)[0].force)
})

Given('un volume mis en veille par le navigateur', function () {
  this.navigateurSonore = fauxNavigateur({ etat: 'suspended' })
  this.lecteur = creerLecteur(() => this.navigateurSonore)
})

When('le joueur fait un premier geste sonore', function () {
  this.lecteur.reveiller()
})

Then('le volume du navigateur est réveillé', function () {
  assert.equal(this.navigateurSonore.state, 'running')
})

Given('un navigateur sans sortie sonore', function () {
  this.lecteur = creerLecteur(() => {
    throw new Error('interdit')
  })
})

Then('le volume reste muet sur la frappe', function () {
  this.lecteur.reveiller()
  assert.equal(this.lecteur.jouer('frappe', { soundOn: true, volume: 1 }), false)
})

Given('un réglage sonore de départ activé à {int} %', function (pourcent) {
  this.partie = { soundOn: true, volume: pourcent / 100 }
})

When('le volume est poussé à {int} %', async function (pourcent) {
  await this.page.fill('.settings-ligne input[type=range]', String(pourcent / 100))
})

When('le réglage {string} est décoché', async function (nom) {
  await this.page.getByRole('checkbox', { name: nom }).uncheck()
})

Then('le réglage {string} reste décoché', async function (nom) {
  assert.equal(await this.page.getByRole('checkbox', { name: nom }).isChecked(), false)
})

Then('le volume affiché est {string}', async function (texte) {
  const valeur = this.page.locator('.settings-vol-val')
  await attendre(this, async () => (await valeur.textContent()).trim() === texte, `le volume affiché n'est pas « ${texte} »`)
})

Then('le volume est grisé', async function () {
  assert.equal(await this.page.locator('.settings-ligne input[type=range]').isDisabled(), true)
})

When('le réglage ouvert est quitté à la touche Échap', async function () {
  await this.page.keyboard.press('Escape')
})

Then('le réglage n\'est plus à l\'écran', async function () {
  await attendre(this, async () => (await this.page.locator('.modal').count()) === 0, 'la fenêtre reste ouverte')
})
