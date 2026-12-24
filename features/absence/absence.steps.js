import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { attendre, apresRechargement } from '../_commun/navigateur.js'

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

When('le rattrapage suit {int} minute(s) de sommeil de l\'onglet', async function (minutes) {
  await this.page.clock.install()
  await apresRechargement(this, () => this.page.reload())
  await this.page.clock.pauseAt(Date.now() + 500)
  this.avantSommeil = await bourse(this.page)
  await this.page.clock.fastForward(minutes * 60000)
})

Then('le rattrapage annonce en un seul message tout l\'or gagné', async function () {
  const messages = this.page.locator('.pop.gold-pop')
  await attendre(this, async () => (await messages.count()) === 1, 'le rattrapage n\'annonce pas un message unique')
  const gagne = (await bourse(this.page)) - this.avantSommeil
  assert.ok(gagne > 0)
  assert.equal(chiffres(await messages.textContent()), gagne)
})

Then('le rattrapage a dépassé la zone {string}', async function (nom) {
  const lue = async () => (await this.page.textContent('.zone-name')).trim() !== nom
  await attendre(this, lue, `la zone affichée est toujours « ${nom} »`)
})

Then('le rattrapage a rangé des reliques à l\'inventaire', async function () {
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
