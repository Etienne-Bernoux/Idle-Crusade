export const VISITEUR_DELAI_MIN_MS = 4 * 60 * 1000
export const VISITEUR_DELAI_MAX_MS = 8 * 60 * 1000
export const VISITEUR_DUREE_MS = 12000
export const OIE_SECONDES = 120
export const OIE_PLANCHER_VICTIMES = 5
export const PREMIER_VISITEUR_MS = 90 * 1000
export const PREMIER_VISITEUR = 'aigle'
export const COLOMBE_SECONDES = 15
export const COLOMBE_MAX = 5

export const VISITEURS = {
  oie: { poids: 35, sprite: '🪿', label: 'Attraper l\'oie dodue' },
  corbeau: { poids: 20, sprite: '🐦‍⬛', charge: '✉️', label: 'Attraper le corbeau messager' },
  heron: { poids: 10, sprite: '🦩', label: 'Attraper le héron d\'or' },
  coq: { poids: 15, sprite: '🐓', charge: '🪙', elan: 'marche', label: 'Attraper le coq du marché' },
  aigle: { poids: 12, sprite: '🦅', charge: '⚔️', elan: 'ban', label: 'Attraper l\'aigle de guerre' },
  colombe: { poids: 8, sprite: '🕊️', chaine: true, label: 'Attraper la colombe' },
}

export function visiteurForce(demande, prod, recherche) {
  if (prod && new URLSearchParams(recherche).get('verif') !== '1') return null
  return Object.hasOwn(VISITEURS, demande) ? demande : null
}

export function delaiTicks(alea, tickMs) {
  const ms = VISITEUR_DELAI_MIN_MS + alea * (VISITEUR_DELAI_MAX_MS - VISITEUR_DELAI_MIN_MS)
  return Math.round(ms / tickMs)
}

export function attenteTicks(alea, tickMs, lurePct = 0, attenteMult = 1) {
  return Math.round(delaiTicks(alea, tickMs) * (1 - lurePct / 100) * attenteMult)
}

export function choisirVisiteur(alea, exclus = []) {
  const ids = Object.keys(VISITEURS).filter(id => !exclus.includes(id))
  let reste = alea * ids.reduce((s, id) => s + VISITEURS[id].poids, 0)
  for (const id of ids) {
    reste -= VISITEURS[id].poids
    if (reste < 0) return id
  }
  return ids[ids.length - 1] ?? null
}

export function premierDelaiTicks(tickMs) {
  return Math.round(PREMIER_VISITEUR_MS / tickMs)
}

export function dureeVisiteurMs(id, rang = 1, mult = 1) {
  return Math.round((VISITEURS[id].chaine ? 7000 - 600 * (rang - 1) : VISITEUR_DUREE_MS) * mult)
}

export function butinColombe(revenu, recompense, rang) {
  if (revenu > 0 && Number.isFinite(revenu)) return Math.max(1, Math.floor(revenu * COLOMBE_SECONDES * rang))
  return Math.max(1, Math.floor(recompense)) * rang
}

export function revenuParSeconde(cibles, tickMs) {
  if (!cibles.length || cibles.some(c => !(c.coup > 0))) return 0
  const or = cibles.reduce((s, c) => s + c.or, 0)
  const ticks = cibles.reduce((s, c) => s + Math.max(1, Math.ceil(c.pv / c.coup)), 0)
  return or / (ticks * tickMs / 1000)
}

export function butinOie(revenu, recompense) {
  if (revenu > 0 && Number.isFinite(revenu)) return Math.max(1, Math.floor(revenu * OIE_SECONDES))
  return Math.max(1, Math.floor(recompense)) * OIE_PLANCHER_VICTIMES
}

export function actifsPrets(etat) {
  return Object.fromEntries(Object.entries(etat).map(([id, a]) => [id, { ...a, ready: true }]))
}
