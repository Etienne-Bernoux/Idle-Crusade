import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import {
  BATTEMENT_MS, CRANS, RYTHME_NEUF, cransOuverts, degatsDuClic, jugerFrappe, laisserFiler,
} from '../../src/lib/rythme.js'
import { frappeDamage } from '../../src/lib/frappe.js'
import { attendre } from '../_commun/navigateur.js'

const VERDICTS = { parfait: 'parfait', 'en rythme': 'rythme', 'raté': 'rate' }
const RECORD_COMPLET = 13

const clic = (monde, ecart) => {
  monde.battement = (monde.battement ?? 0) + 1
  const instant = monde.battement * BATTEMENT_MS + ecart
  monde.coup = jugerFrappe(monde.rythme ?? RYTHME_NEUF, instant, 0, monde.record ?? RECORD_COMPLET)
  monde.rythme = monde.coup.rythme
  monde.effets = [...(monde.effets ?? []), ...monde.coup.effets.map(e => e.name)]
}

const total = (instants) => {
  const base = frappeDamage(0)
  return instants.reduce(({ rythme, degats }, instant) => {
    const coup = jugerFrappe(rythme, instant, 0, RECORD_COMPLET)
    return { rythme: coup.rythme, degats: degats + degatsDuClic({ ...coup, points: coup.rythme.points, base, armee: 1000 }) }
  }, { rythme: RYTHME_NEUF, degats: 0 }).degats
}

const toutesLes = (intervalle) => Array.from({ length: Math.floor(10000 / intervalle) }, (_, i) => (i + 1) * intervalle)

const viser = (monde, ecart) => monde.page.evaluate(({ ecart, battement }) => new Promise(resolve => {
  const phase = document.querySelector('.tambour .anneau').getAnimations()[0].startTime
  const passe = (performance.now() - phase - ecart) % battement
  setTimeout(resolve, battement - passe + (battement - passe < 40 ? battement : 0))
}), { ecart, battement: BATTEMENT_MS })

const affichee = (monde) => monde.page.getAttribute('.tambour', 'aria-label')

When('le tambour reçoit un clic à {int} ms du battement', function (ecart) {
  clic(this, ecart)
})

When('le tambour reçoit {int} clics parfaits de suite', function (nombre) {
  for (let i = 0; i < nombre; i++) clic(this, 0)
})

Given('une cadence de {int} point(s)', function (points) {
  this.battement = 0
  this.rythme = { points, serie: 0, dernierClic: 0, dernierBattement: 0 }
})

When('le tambour bat {int} fois sans clic', function (battements) {
  for (let i = 1; i <= battements; i++) this.rythme = laisserFiler(this.rythme, i * BATTEMENT_MS)
})

When('le tambour rattrape {int} battements d\'un coup', function (battements) {
  this.rythme = laisserFiler(this.rythme, battements * BATTEMENT_MS, battements)
})

Then('le rythme juge ce clic {string}', function (verdict) {
  assert.equal(this.coup.verdict, VERDICTS[verdict])
})

Then('la cadence est de {int} point(s)', function (points) {
  assert.equal(this.rythme.points, points)
})

Then('le tambour compte {int} cran(s) ouvert(s)', function (nombre) {
  assert.equal(cransOuverts(this.record).length, nombre)
})

Then('le rythme porte un clic {string} à {nombre} dégâts, avec {nombre} dégâts d\'armée et une cadence de {int} points',
  function (verdict, degats, armee, points) {
    assert.equal(degatsDuClic({ verdict: VERDICTS[verdict], points, base: frappeDamage(0), armee }), degats)
  })

Then('le rythme tenu dix secondes dépasse un clic toutes les {int} ms', function (intervalle) {
  const tenu = total(toutesLes(BATTEMENT_MS))
  const martele = total(toutesLes(intervalle))
  assert.ok(tenu > martele, `${tenu} en rythme contre ${martele} en martelant`)
})

Then('le cran du tambour {string} s\'ouvre avec le boss de la zone {int} et annonce {string}', function (nom, zone, effet) {
  const cran = CRANS.find(c => c.name === nom)
  assert.deepEqual([cran.zone, cran.desc], [zone, effet])
})

Then('le tambour a lancé {int} fois {string}', function (fois, nom) {
  assert.equal(this.effets.filter(e => e === nom).length, fois)
})

Given('un tambour qui a déjà battu le boss de la zone {int}', function (zone) {
  this.partie = {
    currentZone: zone + 1, zonesUnlocked: zone + 1, deepestEver: zone, legendeDeepest: zone, gold: 0,
    counts: { paysan: 1, soldat: 0, chevalier: 0, champion: 0, paladin: 0 },
  }
})

When('je suis le rythme {int} fois en cliquant', async function (fois) {
  for (let i = 0; i < fois; i++) {
    await viser(this, 0)
    await this.page.locator('.enemy-sprite').click({ force: true, noWaitAfter: true })
  }
})

When('je tiens la cadence {int} fois à la barre d\'espace', async function (fois) {
  for (let i = 0; i < fois; i++) {
    await viser(this, 0)
    await this.page.keyboard.press('Space')
  }
})

When('je garde la barre d\'espace enfoncée sans suivre le rythme', async function () {
  await viser(this, BATTEMENT_MS / 2)
  for (let i = 0; i < 40; i++) {
    await this.page.keyboard.down('Space')
    await this.page.waitForTimeout(60)
  }
  await this.page.keyboard.up('Space')
})

When('je lâche le rythme', async function () {
  await attendre(this, async () => (await affichee(this)).startsWith('Cadence 0 '), 'la cadence ne retombe pas')
})

Then('la cadence affichée est de {int} sur {int}', async function (points, maximum) {
  await attendre(this, async () => (await affichee(this)) === `Cadence ${points} sur ${maximum}`,
    `la cadence n'est pas à ${points} sur ${maximum}`)
})
