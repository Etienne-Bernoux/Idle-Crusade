import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { etendardActif } from '../../src/lib/banniere.js'
import { SERMENTS } from '../../src/lib/serments.js'
import { TREE } from '../../src/lib/tree.js'
import { zoneAt } from '../../src/lib/content.js'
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

const OISEAUX = { aigle: 'pelerin', corbeau: 'mains', coq: 'solde' }

const sauvee = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))
const gardien = (oiseau) => ({ counts: ARMEE, sceaux: { [OISEAUX[oiseau]]: 15 }, oiseauGarde: oiseau })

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

Given('la bannière d\'une armée qui garde déjà l\'oiseau {string}', function (oiseau) {
  this.partie = gardien(oiseau)
})

Given('la bannière d\'une armée portant le Sceau de la Solde en argent', function () {
  this.partie = { counts: ARMEE, sceaux: { solde: 15 } }
})

Given('la bannière d\'une armée qui garde l\'oiseau {string} devant un départ', function (oiseau) {
  this.partie = {
    ...gardien(oiseau), treeNodes: TREE.map(n => n.id),
    currentZone: 6, zonesUnlocked: 6, zonesCleared: 5, wavesCleared: 70, deepestEver: 18, legendeDeepest: 18, prestigeCount: 7,
  }
})

Given('la bannière d\'une armée devant le choix d\'un Serment', function () {
  this.partie = {
    counts: ARMEE, treeNodes: TREE.map(n => n.id),
    currentZone: 6, zonesUnlocked: 6, zonesCleared: 5, wavesCleared: 70, deepestEver: 18, legendeDeepest: 18, prestigeCount: 7,
  }
})

When('la bannière est touchée deux fois de suite', async function () {
  await bouton(this.page).click()
  await bouton(this.page).click()
})

Then('la bannière porte l\'oiseau {string}', async function (oiseau) {
  await attendre(this, async () => (await this.page.locator(`.standard.actif .perchoir[data-oiseau="${oiseau}"]`).count()) === 1,
    `pas de ${oiseau} sur la bannière`)
})

Then('la bannière est libre', async function () {
  await attendre(this, async () => (await this.page.locator('.perchoir').count()) === 0 && (await sauvee(this.page)).oiseauGarde == null,
    'un oiseau est resté sur la bannière')
})

Then('la bannière n\'a lancé aucun élan', async function () {
  assert.equal(await this.page.locator('[data-elan]').count(), 0)
})

Then('la bannière a lancé l\'élan {string}', async function (nom) {
  const elan = this.page.getByRole('timer', { name: nom })
  await attendre(this, async () => (await elan.count()) === 1, `l'élan « ${nom} » n'est pas lancé`)
})

Then('la bannière apprend au Pèlerin l\'aigle, aux Mains nues le corbeau et à la Solde le coq, sans déborder à 375 px', async function () {
  await this.page.setViewportSize({ width: 375, height: 740 })
  await this.page.locator('.section-serments summary').click()
  const lignes = await this.page.locator('.serment-oiseau').allTextContents()
  assert.deepEqual(lignes.map(l => l.match(/garder (.+) sur ta bannière/)[1]), ['l\'aigle', 'le corbeau', 'le coq'])
  const deborde = await this.page.evaluate(() => [...document.querySelectorAll('.serment-oiseau')]
    .some(e => e.getBoundingClientRect().right > innerWidth || e.scrollWidth > e.clientWidth + 1))
  assert.ok(!deborde)
})

const FORTE = { paysan: 400, soldat: 200, chevalier: 100, champion: 40, paladin: 10 }

function devantBoss(zone, record, counts = FORTE) {
  const { boss, waves } = zoneAt(zone, 'croisade', 1)
  return {
    counts, sceaux: { pelerin: record }, oiseauGarde: 'aigle',
    currentZone: zone, zonesUnlocked: zone, zonesCleared: zone - 1, deepestEver: 18,
    wave: waves, enemyName: boss.name, enemyHp: 1,
  }
}

Given('la bannière garde un aigle avec un Sceau en bois, devant le boss de la zone {int}', function (zone) {
  this.partie = devantBoss(zone, 13)
})

Given('la bannière garde un aigle avec un Sceau en argent, devant le boss de la zone {int}', function (zone) {
  this.partie = devantBoss(zone, 14)
})

Given('la bannière d\'un camp sans armée devant un boss presque vaincu', function () {
  this.partie = { ...devantBoss(3, 13, SANS_ARMEE), oiseauGarde: null }
})

Given('la bannière garde un aigle avec un Sceau en bois, à quelques ennemis du boss', function () {
  const { waves } = zoneAt(3, 'croisade', 1)
  this.partie = { ...devantBoss(3, 13), wave: waves - 3, enemyName: undefined, enemyHp: undefined }
})

Given('la bannière garde un aigle dont le Sceau du Pèlerin porte le record {int}', function (record) {
  this.partie = { counts: ARMEE, sceaux: { pelerin: record }, oiseauGarde: 'aigle' }
})

Given('la bannière est vue sur un téléphone', function () {
  this.vue = { width: 375, height: 740 }
})

When('la bannière voit le boss achevé d\'une Frappe', async function () {
  await this.page.locator('.enemy-sprite').click({ force: true })
})

When('la bannière est laissée le temps de plusieurs battements', async function () {
  await this.page.evaluate(() => {
    const fin = performance.now() + 9000
    while (performance.now() < fin) {}
  })
})

Then('la bannière passe à la zone {int}', async function (zone) {
  await attendre(this, async () => (await sauvee(this.page)).currentZone === zone, `la zone ${zone} n'est pas atteinte`)
})

Then('la bannière n\'annonce aucun envol', async function () {
  assert.equal(await this.page.getByText('envolé').count(), 0)
})

Then('la bannière laisse les chemins du carrefour tapables sans défiler', async function () {
  await this.page.locator('.carrefour-voie').first().waitFor()
  await this.page.waitForTimeout(500)
  const rates = await this.page.evaluate(() => [...document.querySelectorAll('.carrefour-voie')].filter(b => {
    const r = b.getBoundingClientRect()
    return r.bottom > innerHeight || !b.contains(document.elementFromPoint(r.left + r.width / 2, r.bottom - 6))
  }).length)
  assert.equal(rates, 0)
})

Then('la bannière fait voler l\'aigle avec {int} gerbes de plumes, sans capter le doigt', async function (gerbes) {
  await this.page.waitForSelector('.envol', { state: 'attached' })
  assert.equal(await this.page.locator('.envol').count(), 1)
  assert.equal(await this.page.locator('.gerbe').count(), gerbes)
  assert.equal(await this.page.locator('.envol .messager').evaluate(e => getComputedStyle(e).pointerEvents), 'none')
})

Then('la bannière finit par ranger sa scène', async function () {
  await attendre(this, async () => (await this.page.locator('.envol').count()) === 0, 'la scène reste dans la page')
})

Then('la bannière ne montre aucune scène d\'envol', async function () {
  assert.equal(await this.page.locator('.envol, .charge').count(), 0)
})

Given('la bannière d\'une armée sous le Serment de la Solde, avec le Sceau du Pèlerin', function () {
  this.partie = { counts: ARMEE, sceaux: { pelerin: 13 }, serment: { id: 'solde', cible: 10 } }
})

Then('la bannière ne réaffiche pas {string} trois secondes plus tard', async function (texte) {
  await this.page.waitForTimeout(3000)
  assert.equal(await this.page.getByText(texte).count(), 0, `« ${texte} » est revenu à l'écran`)
})
