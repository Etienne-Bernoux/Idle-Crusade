import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { delaiTicks, choisirVisiteur, revenuParSeconde, butinOie, actifsPrets } from '../../src/lib/visiteur.js'
import { ACTIVE_IDS, activeById } from '../../src/lib/actives.js'
import { attendre } from '../_commun/navigateur.js'

const BATTEMENT_MS = 800
const RECOMPENSE = 8
const IDS = { oie: 'oie', corbeau: 'corbeau', 'héron': 'heron' }
const SANS_ARMEE = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }

const competence = (nom) => ACTIVE_IDS.find(id => activeById(id).name === nom)

When('le visiteur suivant est attendu avec un sort de {nombre}', function (sort) {
  this.attente = delaiTicks(sort, BATTEMENT_MS)
})

Then('le visiteur arrive au bout de {int} minutes', function (minutes) {
  assert.equal(this.attente * BATTEMENT_MS, minutes * 60000)
})

When('le visiteur passe cent fois, à tous les sorts possibles', function () {
  this.passages = Array.from({ length: 100 }, (_, i) => choisirVisiteur((i + 0.5) / 100))
})

Then('les visiteurs venus se répartissent ainsi :', function (table) {
  const lus = table.hashes().map(({ visiteur }) => ({
    visiteur, passages: String(this.passages.filter(id => id === IDS[visiteur]).length),
  }))
  assert.deepEqual(lus, table.hashes())
})

Given('le visiteur juge une armée qui frappe {nombre} face à des ennemis de {nombre} points de vie valant {nombre} or',
  function (coup, pv, or) {
    this.revenu = revenuParSeconde([{ coup, pv, or }], BATTEMENT_MS)
  })

Then('l\'oie paie {nombre} or', function (or) {
  assert.equal(butinOie(this.revenu, RECOMPENSE), or)
})

Given('le corbeau trouve {string} à recharger et {string} en cours', function (attente, encours) {
  this.pouvoirs = {
    [competence(attente)]: { active: false, ready: false },
    [competence(encours)]: { active: true, ready: false },
  }
})

When('le corbeau est attrapé', function () {
  this.pouvoirs = actifsPrets(this.pouvoirs)
})

Then('le corbeau laisse {string} et {string} prêtes', function (premier, second) {
  assert.deepEqual([premier, second].map(nom => this.pouvoirs[competence(nom)].ready), [true, true])
})

Then('le corbeau laisse {string} en cours', function (nom) {
  assert.equal(this.pouvoirs[competence(nom)].active, true)
})

Given('le visiteur trouve un camp sans armée avec {nombre} or', function (or) {
  this.partie = { gold: or, counts: SANS_ARMEE }
})

Given('le visiteur trouve un camp de {int} paysans', function (paysans) {
  this.partie = { gold: 0, counts: { ...SANS_ARMEE, paysan: paysans } }
})

async function annoncer(monde, nom) {
  await monde.page.evaluate((id) => {
    history.replaceState(null, '', '?verif=1')
    window.__visiteur = id
  }, IDS[nom])
}

const aLEcran = (monde, nom) => attendre(monde,
  async () => (await monde.page.locator(`[data-visiteur="${IDS[nom]}"]`).count()) === 1,
  `aucun visiteur « ${nom} » à l'écran`)

const bourse = async (page) => Number((await page.textContent('.resource.gold .value')).replace(/\D/g, ''))

When('le visiteur {string} se présente', async function (nom) {
  await annoncer(this, nom)
  await aLEcran(this, nom)
})

Then('le visiteur {string} est à l\'écran', async function (nom) {
  await aLEcran(this, nom)
})

When('le visiteur est attrapé', async function () {
  const visiteur = this.page.locator('.visiteur')
  const entre = () => visiteur.evaluate(e => getComputedStyle(e).opacity > 0.5 && e.getBoundingClientRect().left > 0)
  await attendre(this, entre, 'le visiteur n\'entre pas dans l\'écran')
  await visiteur.click({ force: true })
})

Then('le visiteur s\'en va', async function () {
  await this.page.waitForFunction(() => !document.querySelector('.visiteur'), null, { timeout: 20000 })
})

Then('le visiteur n\'a rien laissé', async function () {
  assert.equal(await bourse(this.page), 0)
  assert.equal(await this.page.locator('.visiteur-pop, .relic-item').count(), 0)
})

When('le visiteur {string} est annoncé pendant que le combat continue', async function (nom) {
  await annoncer(this, nom)
  const avant = await bourse(this.page)
  await this.page.waitForFunction((depart) => {
    const texte = document.querySelector('.resource.gold .value').textContent
    return Number(texte.replace(/\D/g, '')) > depart
  }, avant, { timeout: 25000 })
})

Then('le visiteur reste absent', async function () {
  assert.equal(await this.page.locator('.visiteur').count(), 0)
})

Then('le visiteur a porté la bourse à {nombre} or', async function (or) {
  await attendre(this, async () => (await bourse(this.page)) === or, `la bourse ne vaut pas ${or}`)
})

Then('le visiteur attendu voit {string} indisponible', async function (nom) {
  const bouton = this.page.getByRole('button', { name: nom })
  await attendre(this, () => bouton.isDisabled(), `« ${nom} » est encore disponible`)
})

Then('le visiteur a rendu {string} disponible', async function (nom) {
  const bouton = this.page.getByRole('button', { name: nom })
  await attendre(this, () => bouton.isEnabled(), `« ${nom} » n'est pas disponible`)
})

Then('le visiteur a laissé {int} relique à l\'inventaire', async function (nombre) {
  const reliques = this.page.locator('.relic-item')
  await attendre(this, async () => (await reliques.count()) === nombre, `l'inventaire n'a pas ${nombre} relique`)
})
