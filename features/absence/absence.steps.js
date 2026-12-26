import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { attendre, apresRechargement, ouvrirLeSac } from '../_commun/navigateur.js'

const SANS_ARMEE = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }

const chiffres = (texte) => Number(texte.replace(/\D/g, ''))
const bourse = async (page) => chiffres(await page.textContent('.resource.gold .value'))
const camp = (paysans) => ({ ...SANS_ARMEE, paysan: paysans })

Given('le rattrapage attend un camp de {int} paysans', function (paysans) {
  this.partie = { gold: 0, counts: camp(paysans) }
})

Given('l\'absence a duré {int} heures, jeu fermé, avec {nombre} or et {int} paysan', function (heures, or, paysans) {
  this.partie = { gold: or, counts: camp(paysans), savedAt: Date.now() - heures * 3600000 }
})

When('le rattrapage suit {int} secondes de sommeil de l\'onglet', async function (secondes) {
  await endormir(this, secondes * 1000)
})

When('le rattrapage suit {int} minute(s) de sommeil de l\'onglet', async function (minutes) {
  await endormir(this, minutes * 60000)
})

async function endormir(monde, duree) {
  await monde.page.clock.install()
  await apresRechargement(monde, () => monde.page.reload())
  await monde.page.clock.pauseAt(Date.now() + 500)
  monde.avantSommeil = await bourse(monde.page)
  await monde.page.clock.fastForward(duree)
}

When('le rattrapage suit {int} minutes en arrière-plan, battement après battement', async function (minutes) {
  await this.page.clock.install()
  await apresRechargement(this, () => this.page.reload())
  await this.page.clock.pauseAt(Date.now() + 500)
  this.avantSommeil = await bourse(this.page)
  await cacher(this.page, true)
  await this.page.clock.runFor(minutes * 60000)
  await cacher(this.page, false)
})

const cacher = (page, cache) => page.evaluate((valeur) => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => valeur })
  document.dispatchEvent(new Event('visibilitychange'))
}, cache)

Then('le rattrapage annonce en un seul message tout l\'or gagné', async function () {
  const messages = this.page.locator('.pop.gold-pop')
  await attendre(this, async () => (await messages.count()) === 1, 'le rattrapage n\'annonce pas un message unique')
  const gagne = (await bourse(this.page)) - this.avantSommeil
  assert.ok(gagne > 0)
  assert.equal(chiffres(await messages.textContent()), gagne)
})

Then('le rattrapage résume l\'absence : or gagné, ennemis vaincus', async function () {
  const bilan = this.page.locator('.absence-text')
  await attendre(this, async () => (await bilan.count()) === 1, 'aucun résumé d\'absence')
  const texte = await bilan.textContent()
  const gagne = (await bourse(this.page)) - this.avantSommeil
  assert.ok(gagne > 0, texte)
  assert.match(texte, /Pendant ton absence : \+.+ or, .+ ennemis? vaincus?/)
  assert.equal(chiffres(texte.split(' or,')[0]), gagne)
  assert.equal(await this.page.locator('.pop.gold-pop').count(), 0)
})

Then('le rattrapage laisse son résumé jusqu\'à ce qu\'il soit fermé', async function () {
  await this.page.locator('.absence-close').click()
  await this.page.clock.fastForward(1000)
  await attendre(this, async () => (await this.page.locator('.absence').count()) === 0, 'le résumé reste affiché')
})

Then('le rattrapage n\'affiche aucun résumé d\'absence', async function () {
  assert.equal(await this.page.locator('.absence').count(), 0)
})

Then('le rattrapage a dépassé la zone {string}', async function (nom) {
  const lue = async () => (await this.page.textContent('.zone-name')).trim() !== nom
  await attendre(this, lue, `la zone affichée est toujours « ${nom} »`)
})

Then('le rattrapage a rangé des reliques à l\'inventaire', async function () {
  await ouvrirLeSac(this)
  const reliques = this.page.locator('.relic-item')
  await attendre(this, async () => (await reliques.count()) > 0, 'l\'inventaire est resté vide')
})

Then('le rattrapage n\'a fait attendre aucune décision', async function () {
  await attendre(this, async () => (await bourse(this.page)) > this.avantSommeil, 'le sommeil n\'a pas été rattrapé')
  assert.equal(await this.page.locator('.conseil-carte').count(), 0)
  assert.equal(await this.page.locator('.header-btn', { hasText: 'Conseil' }).count(), 0)
})

Then('l\'absence a laissé la bourse à {nombre} or quand le combat reprend', async function (or) {
  const vie = () => this.page.locator('.hp-label').textContent()
  const intacte = await vie()
  await attendre(this, async () => (await vie()) !== intacte, 'le combat ne reprend pas')
  assert.equal(await bourse(this.page), or)
})
