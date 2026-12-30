import { TICK_MS } from './combat.js'

export const BATTEMENT_MS = TICK_MS
export const FENETRE_MS = 180
export const PARFAIT_MS = 70
export const RECHARGE_MS = 650
export const ECART_MIN_MS = 300
export const RETARD_MAX_MS = 250

export const FORCE_RYTHME = 3
export const FORCE_PARFAIT = 1.25
export const PART_ARMEE = [5, 8, 12, 16, 20]

export const POINTS_PAR_CRAN = 4
export const GAIN_RYTHME = 1
export const GAIN_PARFAIT = 2

export const CRANS = [
  { cran: 1, id: 'tambour', name: 'Le Tambour', sprite: '🥁', zone: 0, desc: 'Ta frappe grandit avec ton armée' },
  { cran: 2, id: 'pas', name: "Le Pas de l'armée", sprite: '⚔️', zone: 3, tousLes: 4, armeePct: 30, desc: 'Ton armée charge un coup de plus' },
  { cran: 3, id: 'onde', name: "L'Onde de choc", sprite: '💥', zone: 8, tousLes: 8, armeePct: 60, desc: "Une onde traverse l'armure" },
  { cran: 4, id: 'transe', name: 'La Transe', sprite: '👑', zone: 13, critPts: 10, desc: "+10 % de critique pour toute l'armée" },
]

export const RYTHME_NEUF = { points: 0, serie: 0, dernierClic: null, dernierBattement: null }

export function decalage(instant, repere) {
  const ecart = instant - repere
  return ecart - Math.round(ecart / BATTEMENT_MS) * BATTEMENT_MS
}

export function instantDuGeste(horodatage, maintenant) {
  const retard = maintenant - horodatage
  return retard >= 0 && retard < RETARD_MAX_MS ? horodatage : maintenant
}

export const cransOuverts = record => CRANS.filter(c => record >= c.zone)
export const cransGagnes = (avant, apres) => CRANS.filter(c => avant < c.zone && apres >= c.zone)
export const pointsMax = record => cransOuverts(record).length * POINTS_PAR_CRAN
export const cranDe = points => Math.floor(points / POINTS_PAR_CRAN)
export const bonusCritique = points => CRANS.reduce((s, c) => s + (cranDe(points) >= c.cran ? c.critPts ?? 0 : 0), 0)

export function jugerFrappe(rythme, instant, repere, record = 0, remplissage = 1) {
  const ecart = decalage(instant, repere)
  const battement = instant - ecart
  const depuis = rythme.dernierClic === null ? Infinity : Math.max(0, instant - rythme.dernierClic)
  const force = Math.min(1, depuis / RECHARGE_MS)
  const dejaFrappe = rythme.dernierBattement !== null && battement - rythme.dernierBattement < BATTEMENT_MS / 2
  if (Math.abs(ecart) > FENETRE_MS || depuis < ECART_MIN_MS || dejaFrappe) {
    const points = Math.max(0, rythme.points - Math.max(1, cranDe(rythme.points)))
    return { verdict: 'rate', ecart, force, effets: [], rythme: { ...rythme, points, serie: 0, dernierClic: instant } }
  }
  const parfait = Math.abs(ecart) <= PARFAIT_MS
  const points = Math.min(pointsMax(record), rythme.points + (parfait ? GAIN_PARFAIT : GAIN_RYTHME) * remplissage)
  const serie = rythme.serie + 1
  return {
    verdict: parfait ? 'parfait' : 'rythme',
    ecart,
    force,
    effets: CRANS.filter(c => c.tousLes && cranDe(points) >= c.cran && serie % c.tousLes === 0),
    rythme: { points, serie, dernierClic: instant, dernierBattement: battement },
  }
}

export function laisserFiler(rythme, repere, battements = 1, silence = 2) {
  if (!rythme.points || rythme.dernierBattement === null) return rythme
  const manques = Math.round((repere - rythme.dernierBattement) / BATTEMENT_MS) - silence
  const perdus = Math.min(battements, manques)
  return perdus > 0 ? { ...rythme, points: Math.max(0, rythme.points - perdus), serie: 0 } : rythme
}

export const suspendre = (rythme, repere) => rythme.dernierBattement === null ? rythme : { ...rythme, dernierBattement: repere }

export function poidsDuCoup({ verdict, force = 1, points = 0 }) {
  if (verdict === 'rate') return { base: force, armee: 0 }
  const elan = force * (verdict === 'parfait' ? FORCE_PARFAIT : 1)
  return { base: FORCE_RYTHME * elan, armee: PART_ARMEE[cranDe(points)] / 100 * elan }
}

export function coupEnRythme(args, frappe, poids) {
  const troopDps = Object.fromEntries(Object.entries(args.troopDps).map(([id, dps]) => [id, dps * poids.armee]))
  return { ...args, heroDps: frappe * poids.base, troopDps }
}

export function degatsDuClic({ base, armee = 0, ...coup }) {
  const poids = poidsDuCoup(coup)
  return Math.max(1, Math.round(base * poids.base + armee * poids.armee))
}
