import { Before, After, AfterAll, setDefaultTimeout } from '@cucumber/cucumber'
import assert from 'node:assert/strict'

const VUE = { width: 1280, height: 900 }

setDefaultTimeout(30000)

let socle = null
let chrome = null

Before({ tags: '@navigateur' }, async function () {
  socle ??= await import('../../scripts/verif/_socle.mjs')
  chrome ??= await socle.chromium.launch({ channel: 'chrome', headless: true })
})

After({ tags: '@navigateur' }, async function () {
  await this.contexte?.close()
  assert.deepEqual(this.erreurs, [], 'le jeu a signalé des erreurs dans la console')
})

AfterAll(async () => {
  await chrome?.close()
})

export async function ouvrirLeJeu(monde) {
  monde.contexte = await chrome.newContext({ viewport: monde.vue ?? VUE })
  await monde.contexte.addInitScript((sauvegarde) => {
    if (sessionStorage.getItem('semee')) return
    sessionStorage.setItem('semee', '1')
    localStorage.setItem('croisade.save', sauvegarde)
  }, JSON.stringify(socle.SAVE(monde.partie)))
  monde.page = await monde.contexte.newPage()
  monde.page.on('pageerror', e => monde.erreurs.push(String(e)))
  await monde.page.goto(socle.URL_JEU, { waitUntil: 'domcontentloaded' })
  await monde.page.waitForSelector('.game')
}

export async function attendre(monde, condition, message) {
  assert.ok(await socle.jusqua(monde.page, condition), message)
}

export async function apresRechargement(monde, action) {
  await Promise.all([monde.page.waitForNavigation(), action()])
  await monde.page.waitForSelector('.game')
}

export async function ouvrirOnglet(monde, nom) {
  await monde.page.getByRole('tab', { name: nom, exact: true }).click()
  await monde.page.getByRole('tab', { name: nom, exact: true, selected: true }).waitFor()
}

export async function ouvrirLeSac(monde) {
  if (await monde.page.locator('.bag-screen').count()) return
  await monde.page.locator('.bag-open').click()
  await monde.page.waitForSelector('.bag-screen')
}
