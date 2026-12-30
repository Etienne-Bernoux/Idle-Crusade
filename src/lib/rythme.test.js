import test from 'node:test'
import assert from 'node:assert/strict'
import { TICK_MS } from './combat.js'
import { FRAPPE_MAX, frappeDamage } from './frappe.js'
import {
  BATTEMENT_MS, FENETRE_MS, PARFAIT_MS, ECART_MIN_MS, RECHARGE_MS, FORCE_RYTHME, FORCE_PARFAIT, PART_ARMEE, CRANS, RYTHME_NEUF,
  decalage, instantDuGeste, cransOuverts, cransGagnes, pointsMax, cranDe, bonusCritique, jugerFrappe, laisserFiler, suspendre, coupEnRythme, degatsDuClic,
} from './rythme.js'

const jouer = (instants, record = 0, depart = RYTHME_NEUF) => instants.reduce((coups, t) => {
  const coup = jugerFrappe(coups.at(-1)?.rythme ?? depart, t, 0, record)
  return [...coups, coup]
}, [])
const battements = (n, ecart = 0) => Array.from({ length: n }, (_, i) => (i + 1) * BATTEMENT_MS + ecart)
const verdicts = coups => coups.map(c => c.verdict)
const plein = record => ({ ...RYTHME_NEUF, points: pointsMax(record), dernierBattement: 0, dernierClic: 0 })

test('le tambour bat avec l armée', () => assert.equal(BATTEMENT_MS, TICK_MS))

test('le décalage est signé et se compte au battement le plus proche', () => {
  assert.equal(decalage(1000, 200), 0)
  assert.equal(decalage(1050, 200), 50)
  assert.equal(decalage(950, 200), -50)
  assert.equal(decalage(200 + 800 * 75 - 30, 200), -30)
  assert.equal(decalage(100, 200), -100)
})

test('le geste est jugé à son horodatage, sauf s il est invraisemblable', () => {
  assert.equal(instantDuGeste(990, 1000), 990)
  assert.equal(instantDuGeste(400, 1000), 1000)
  assert.equal(instantDuGeste(1001, 1000), 1000)
})

test('la fenêtre sépare parfait, en rythme et raté', () => {
  const verdict = ecart => jugerFrappe(RYTHME_NEUF, 8000 + ecart, 0).verdict
  for (const signe of [-1, 1]) {
    assert.equal(verdict(signe * PARFAIT_MS), 'parfait')
    assert.equal(verdict(signe * (PARFAIT_MS + 1)), 'rythme')
    assert.equal(verdict(signe * FENETRE_MS), 'rythme')
    assert.equal(verdict(signe * (FENETRE_MS + 1)), 'rate')
  }
})

test('la cadence monte de un, de deux si le coup est parfait, et s arrête au dernier cran ouvert', () => {
  assert.equal(jouer(battements(3, 100)).at(-1).rythme.points, 3)
  assert.equal(jouer(battements(2)).at(-1).rythme.points, 4)
  assert.equal(jouer(battements(30), 2).at(-1).rythme.points, 4)
  assert.equal(jouer(battements(30), 3).at(-1).rythme.points, 8)
  assert.equal(jouer(battements(30), 13).at(-1).rythme.points, 16)
})

test('un raté fait perdre autant de points que le cran atteint, jamais tout', () => {
  const rate = points => jugerFrappe({ ...plein(13), points }, 1200, 0, 13).rythme.points
  assert.deepEqual([16, 12, 8, 4, 2, 0].map(rate), [12, 9, 6, 3, 1, 0])
})

test('le silence laisse un battement de grâce puis fait tomber un point par battement', () => {
  const apres = n => Array.from({ length: n }, (_, i) => (i + 1) * BATTEMENT_MS)
    .reduce((r, repere) => laisserFiler(r, repere), plein(13)).points
  assert.deepEqual([0, 1, 2, 3, 4, 18, 40].map(apres), [16, 16, 16, 15, 14, 0, 0])
})

test('un rattrapage fait tomber la cadence d autant de battements, sans jamais en donner', () => {
  assert.equal(laisserFiler(plein(13), 10 * BATTEMENT_MS, 10).points, 8)
  assert.equal(laisserFiler(plein(13), 5000 * BATTEMENT_MS, 5000).points, 0)
  assert.equal(laisserFiler(RYTHME_NEUF, 5000, 6), RYTHME_NEUF)
})

test('les Tambours font attendre quatre battements de silence avant le premier point perdu', () => {
  const apres = n => Array.from({ length: n }, (_, i) => (i + 1) * BATTEMENT_MS)
    .reduce((r, repere) => laisserFiler(r, repere, 1, 4), plein(13)).points
  assert.deepEqual([3, 4, 5, 6].map(apres), [16, 16, 15, 14])
  assert.equal(laisserFiler(plein(13), 10 * BATTEMENT_MS, 10, 4).points, 10)
})

test('les Tambours complets remplissent l anneau deux fois plus vite, sans dépasser le cran ouvert ni adoucir un raté', () => {
  const coup = (rythme, instant, record = 13) => jugerFrappe(rythme, instant, 0, record, 2)
  assert.equal(coup(RYTHME_NEUF, BATTEMENT_MS + 100).rythme.points, 2)
  assert.equal(coup(RYTHME_NEUF, BATTEMENT_MS).rythme.points, 4)
  assert.equal(coup({ ...RYTHME_NEUF, points: 3 }, BATTEMENT_MS, 0).rythme.points, 4)
  assert.equal(coup({ ...plein(13), points: 12 }, 1200).rythme.points, jugerFrappe({ ...plein(13), points: 12 }, 1200, 0, 13).rythme.points)
})

test('une pause du combat suspend la cadence', () => {
  const repris = suspendre(plein(13), 9 * BATTEMENT_MS)
  assert.equal(laisserFiler(repris, 10 * BATTEMENT_MS).points, 16)
})

test('un seul coup compte par battement', () => {
  const [premier, second] = jouer([800 - FENETRE_MS, 800 + FENETRE_MS])
  assert.equal(premier.verdict, 'rythme')
  assert.equal(second.verdict, 'rate')
  assert.ok(2 * FENETRE_MS > ECART_MIN_MS)
})

test('un double clic plus serré que l écart minimal rate', () => {
  assert.deepEqual(verdicts(jouer([600, 800])), ['rate', 'rate'])
})

test('tenir le rythme en étant tantôt en avance tantôt en retard garde toute la force', () => {
  const coups = jouer([700, 1650, 2300, 3300, 3950])
  assert.ok(!verdicts(coups).includes('rate'))
  coups.forEach(c => assert.equal(c.force, 1))
})

function total(ecartMs, { record, armee, phase, duree = 60 * BATTEMENT_MS }) {
  let rythme = RYTHME_NEUF
  let somme = 0
  let prochain = BATTEMENT_MS
  for (let t = phase; t < duree; t += ecartMs) {
    while (prochain <= t) { rythme = laisserFiler(rythme, prochain); prochain += BATTEMENT_MS }
    const coup = jugerFrappe(rythme, t, 0, record)
    rythme = coup.rythme
    somme += degatsDuClic({ ...coup, points: rythme.points, base: 100, armee })
      + coup.effets.reduce((s, e) => s + armee * e.armeePct / 100, 0)
  }
  return somme
}

test('marteler, à toute vitesse et à toute phase, fait moins que tenir le rythme sans être parfait', () => {
  for (const { record, armee } of [{ record: 0, armee: 0 }, { record: 3, armee: 2000 }, { record: 13, armee: 1e6 }]) {
    const tenu = total(BATTEMENT_MS, { record, armee, phase: 100 })
    for (let ecart = 40; ecart <= 700; ecart += 10) {
      for (const phase of [0, 100, 200, 400, 600]) {
        const martele = total(ecart, { record, armee, phase })
        assert.ok(martele < tenu, `un clic toutes les ${ecart} ms, phase ${phase}, record ${record} : ${martele} contre ${tenu}`)
      }
    }
  }
})

test('les crans s ouvrent avec le record de zone', () => {
  assert.deepEqual([0, 2, 3, 7, 8, 12, 13, 60].map(r => cransOuverts(r).length), [1, 1, 2, 2, 3, 3, 4, 4])
  assert.deepEqual(cransGagnes(2, 3).map(c => c.id), ['pas'])
  assert.deepEqual(cransGagnes(3, 4), [])
  assert.deepEqual(cransGagnes(0, 20).map(c => c.id), ['pas', 'onde', 'transe'])
})

test('chaque cran atteint porte son effet, au bon coup de la série', () => {
  const effets = record => jouer(battements(24, 100), record).map((c, i) => [i + 1, ...c.effets.map(e => e.id)]).filter(x => x.length > 1)
  assert.deepEqual(effets(2), [])
  assert.deepEqual(effets(3), [[8, 'pas'], [12, 'pas'], [16, 'pas'], [20, 'pas'], [24, 'pas']])
  assert.deepEqual(effets(8), [[8, 'pas'], [12, 'pas'], [16, 'pas', 'onde'], [20, 'pas'], [24, 'pas', 'onde']])
  assert.deepEqual([0, 4, 12, 15, 16].map(bonusCritique), [0, 0, 0, 0, 10])
})

test('un clic hors rythme vaut la Frappe d avant, et se recharge entre deux clics', () => {
  const base = frappeDamage(0, 1)
  assert.equal(degatsDuClic({ verdict: 'rate', base }), 8)
  assert.equal(degatsDuClic({ verdict: 'rate', base, armee: 1e6 }), 8)
  assert.equal(jugerFrappe({ ...RYTHME_NEUF, dernierClic: 1000 }, 1000 + RECHARGE_MS / 2, 0).force, 0.5)
  assert.equal(degatsDuClic({ verdict: 'rate', base, force: 0 }), 1)
})

test('en rythme, le clic suit l armée, et ne dépasse jamais un quart de son coup en plus de la Frappe', () => {
  const degats = (points, verdict = 'rythme', armee = 1000) => degatsDuClic({ verdict, points, base: 8, armee })
  assert.deepEqual([0, 4, 8, 12, 16].map(p => degats(p)), [74, 104, 144, 184, 224])
  assert.equal(degats(16, 'parfait'), 280)
  assert.equal(degats(16, 'rythme', 0), 24)
  assert.equal(PART_ARMEE.length, CRANS.length + 1)
  assert.ok(PART_ARMEE.at(-1) * FORCE_PARFAIT <= 25)
})

test('sans armée, un clic parfait à la Frappe maximale reste sous cent paysans', () => {
  const dps = frappeDamage(FRAPPE_MAX, 1) * FORCE_RYTHME * FORCE_PARFAIT * 1000 / BATTEMENT_MS
  assert.ok(dps < 400, `${dps.toFixed(0)} dps`)
})

test('le cran se lit dans les points', () => assert.deepEqual([0, 3, 4, 15, 16].map(cranDe), [0, 0, 1, 3, 4]))

test('le coup en rythme garde les réglages de l armée et n en prend que sa part', () => {
  const args = { heroDps: 9, troopDps: { paysan: 100, soldat: 50 }, armorPct: 35, globalMult: 2 }
  assert.deepEqual(coupEnRythme(args, 4, { base: 3, armee: 0.1 }),
    { heroDps: 12, troopDps: { paysan: 10, soldat: 5 }, armorPct: 35, globalMult: 2 })
})
