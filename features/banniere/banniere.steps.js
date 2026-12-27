import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { etendardActif } from '../../src/lib/banniere.js'
import { SERMENTS } from '../../src/lib/serments.js'
import { attendre } from '../_commun/navigateur.js'

const ARMEE = { paysan: 40, soldat: 12, chevalier: 6, champion: 2, paladin: 0 }
const SANS_ARMEE = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }
const RECORDS = [['pelerin', 13], ['mains', 15], ['solde', 17]]

const sceaux = (nombre) => Object.fromEntries(RECORDS.slice(0, nombre))
const bouton = (page) => page.locator('.standard-geste')
const boite = (page) => bouton(page).evaluate(e => {
  const r = e.getBoundingClientRect()
  return [r.x, r.y, r.width, r.height].map(Math.round)
})
const sauts = (page) => page.evaluate(() =>
  [...document.querySelectorAll('.army-rank')].filter(e => e.getAnimations().some(a => a.constructor.name === 'Animation')).length)
const chiffres = (page) => page.evaluate(() => ({
  or: document.querySelector('.resource.gold .value').textContent,
  ennemi: document.querySelector('.hp-label').textContent,
  competences: [...document.querySelectorAll('.active-btn')].map(b => b.disabled),
}))

Then('la bannière des records {int}, {int} et {int} montre le {string}', function (pelerin, mains, solde, nom) {
  const actif = etendardActif({ pelerin, mains, solde })
  assert.equal(SERMENTS[actif.id].sceau, nom)
})

Given('la bannière d\'une armée portant {int} Sceaux', function (nombre) {
  this.partie = { counts: ARMEE, sceaux: sceaux(nombre) }
})

Given('la bannière d\'un camp sans armée', function () {
  this.partie = { gold: 0, counts: SANS_ARMEE, sceaux: sceaux(1) }
})

Given('la bannière d\'une armée sous le Serment de la Solde', function () {
  this.partie = { counts: ARMEE, sceaux: { solde: 10 }, serment: { id: 'solde', cible: 15 } }
})

Given('la bannière est vue avec les animations réduites', async function () {
  await this.page.emulateMedia({ reducedMotion: 'reduce' })
})

Then('la bannière montre {int} étendards et un seul bouton', async function (nombre) {
  await attendre(this, async () => (await this.page.locator('.standard').count()) === nombre, `pas ${nombre} étendards`)
  assert.equal(await bouton(this.page).count(), 1)
})

Then('la bannière occupe la même place qu\'avec un seul étendard', async function () {
  const [x, , largeur, hauteur] = await boite(this.page)
  assert.ok(largeur >= 44 && hauteur >= 44, `${largeur} x ${hauteur}`)
  const seul = await this.page.evaluate(() => {
    const autres = [...document.querySelectorAll('.standard:not(.actif)')]
    autres.forEach(e => { e.style.display = 'none' })
    const r = document.querySelector('.standard-geste').getBoundingClientRect()
    autres.forEach(e => { e.style.display = '' })
    return Math.round(r.x)
  })
  assert.equal(x, seul)
})

Then('la bannière n\'a ni étendard ni bouton', async function () {
  assert.equal(await this.page.locator('.standard').count(), 0)
  assert.equal(await bouton(this.page).count(), 0)
})

When('la bannière est touchée', async function () {
  await bouton(this.page).click()
})

When('la bannière est touchée dix fois de suite', async function () {
  this.avant = await chiffres(this.page)
  for (let i = 0; i < 10; i++) await bouton(this.page).click()
})

When('la bannière est activée au clavier sous le nom {string}', async function (nom) {
  const cible = this.page.getByRole('button', { name: nom })
  await cible.focus()
  await this.page.keyboard.press('Enter')
})

Then('la bannière a fait sauter l\'armée', async function () {
  await attendre(this, async () => (await sauts(this.page)) > 0, 'aucun rang n\'a sauté')
})

Then('la bannière n\'a changé ni l\'or, ni l\'ennemi, ni les compétences', async function () {
  await this.page.waitForTimeout(1200)
  assert.deepEqual(await chiffres(this.page), this.avant)
})

Then('la bannière répond encore', async function () {
  await this.page.waitForTimeout(700)
  await bouton(this.page).click()
  const anime = () => this.page.locator('.standard.actif').evaluate(e => e.getAnimations().some(a => a.constructor.name === 'Animation'))
  await attendre(this, anime, 'l\'étendard ne bouge plus')
})

Then('la bannière luit sans que l\'armée saute', async function () {
  const effets = await this.page.locator('.standard.actif').evaluate(e => e.getAnimations()
    .filter(a => a.constructor.name === 'Animation')
    .flatMap(a => a.effect.getKeyframes()).map(k => Object.keys(k)).flat())
  assert.ok(effets.includes('filter') && !effets.includes('transform'), effets.join())
  assert.equal(await sauts(this.page), 0)
})
