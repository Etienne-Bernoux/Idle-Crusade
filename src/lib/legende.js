// La Légende — deuxième couche de prestige.
//
// Raison d'être, mesurée (cf. docs/plans/2026-07-29-001) : le contenu croît
// d'environ ×5 par zone, la puissance ×1,5. Aucun réglage ne rattrape un écart
// exponentiel ; il fallait une source de puissance exponentielle.
//
// Le principe tient en une ligne : une monnaie qui croît LINÉAIREMENT avec la
// profondeur, dont chaque point donne un effet MULTIPLICATIF. Linéaire ×
// multiplicatif = exponentiel. C'est exactement ce qui manquait aux Échos, dont
// les +25% s'additionnaient et dont la puissance restait donc linéaire.
//
// Corollaire assumé : le coût d'un niveau est PLAT (1 point). La décision du
// joueur est l'allocation entre les voies, pas l'épargne. Une courbe de coût
// ramènerait une croissance polynomiale, c'est-à-dire le problème d'origine.

// Profondeur à atteindre pour entrer dans la Légende. Assez tard pour que la
// Croisade ait été comprise et pratiquée, assez tôt pour arriver avant le mur
// (mesuré vers la zone 18).
export const LEGENDE_MIN_ZONE = 10

// Points gagnés par zone au-delà du seuil.
//
// Calibré au simulateur (`--legende`), pas déduit. Ce qui casse le mur n'est pas
// qu'un cycle couvre à lui seul le contenu qu'il ouvre — c'est que les points
// s'ACCUMULENT d'une Légende à l'autre pendant que leur effet se multiplie.
//
// L'accélération est inhérente : les points croissent avec la profondeur ET leur
// effet est multiplicatif. On la veut douce au début, franche ensuite.
export const LEGENDE_PER_ZONE = 2

// Multiplicateur par niveau, commun à toutes les voies : la comparaison entre
// voies doit porter sur ce qu'elles multiplient, jamais sur un taux caché.
export const PANTHEON_MULT = 1.2
export const PANTHEON_MULT_SACRE = 1.3
export const SACRE_COST = 1000

export function buySacre(owned, points) {
  if (owned || points < SACRE_COST) return null
  return { points: points - SACRE_COST }
}

export function pantheonRate(sacre) {
  return sacre ? PANTHEON_MULT_SACRE : PANTHEON_MULT
}

export const PANTHEON = [
  { id: 'fureur',  name: 'Fureur Éternelle',  sprite: '⚔',  effect: 'dmgMult',   desc: 'dégâts' },
  { id: 'opulence', name: 'Opulence Éternelle', sprite: '🪙', effect: 'goldMult',  desc: 'or gagné' },
  { id: 'faveur',  name: 'Faveur Éternelle',  sprite: '💎', effect: 'relicMult', desc: 'effets des reliques' },
  { id: 'renom',   name: 'Renom Éternel',     sprite: '🏆', effect: 'gloireMult', desc: 'Gloire gagnée' },
]

export const PANTHEON_BUY_MODES = [
  { id: 'x1', label: '×1', qty: 1 },
  { id: 'x10', label: '×10', qty: 10 },
  { id: 'x100', label: '×100', qty: 100 },
  { id: 'max', label: 'MAX', qty: null },
]

const byId = Object.fromEntries(PANTHEON.map(v => [v.id, v]))

export function pantheonById(id) {
  return byId[id] ?? null
}

// Gain d'une entrée en Légende. Linéaire en profondeur : c'est le point entier
// du système, une formule sous-racine ou logarithmique le casserait.
export function legendeGain(deepestZone, perZone = LEGENDE_PER_ZONE) {
  return Math.max(0, Math.floor(deepestZone) - (LEGENDE_MIN_ZONE - 1)) * perZone
}

export function canEnterLegende(deepestZone) {
  return Math.floor(deepestZone) >= LEGENDE_MIN_ZONE
}

export function legendeKnown(count, deepest) {
  return count > 0 || deepest >= LEGENDE_MIN_ZONE - 2
}

export function emptyPantheon() {
  return PANTHEON.reduce((acc, v) => ({ ...acc, [v.id]: 0 }), {})
}

// Niveau d'une voie, tolérant à une save qui ne la connaît pas encore.
export function levelOf(levels = {}, id) {
  const n = levels?.[id]
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
}

export function buyPantheon(levels = {}, id, points, n = 1) {
  if (!byId[id] || n < 1 || points < n) return null
  return { levels: { ...levels, [id]: levelOf(levels, id) + n }, points: points - n }
}

export function buyPantheonMax(levels = {}, id, points) {
  return buyPantheon(levels, id, points, Math.floor(points))
}

export function respecPantheon(levels = {}, points) {
  const spent = totalSpent(levels)
  if (spent < 1) return null
  return { levels: emptyPantheon(), points: points + spent }
}

// Effets agrégés. Chaque voie est un multiplicateur pur : contrat identique aux
// autres agrégateurs du projet (les multiplicateurs se multiplient).
export function pantheonEffects(levels = {}, mult = PANTHEON_MULT) {
  const out = { dmgMult: 1, goldMult: 1, relicMult: 1, gloireMult: 1 }
  for (const v of PANTHEON) out[v.effect] = Math.pow(mult, levelOf(levels, v.id))
  return out
}

// Total investi, pour l'affichage et pour un éventuel remboursement de save.
export function totalSpent(levels = {}) {
  return PANTHEON.reduce((s, v) => s + levelOf(levels, v.id), 0)
}
