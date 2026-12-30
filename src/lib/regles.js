import { TROOP_ORDER, cycleOf } from './content.js'
import { tierDps } from './factors.js'

export const ARMEE_COMPTEE = { nom: 'L\'armée comptée', sprite: '🧮', places: 400 }
export const SABLIER = { nom: 'Le sablier', sprite: '⌛', ticks: 15, ticksBoss: 75 }

export const CAMP = { sprite: '🏕️' }
export const TRESOR_DU_TOUR = { nom: 'Trésor du tour', sprite: '👑', elan: 'ban', poids: { commun: 0, rare: 0, legendaire: 1 } }

const PREMIER_TOUR_A_REGLE = 3
const CYCLE_REGLES = [['armee'], ['sablier'], ['armee', 'sablier']]
const DU_PLUS_FORT_AU_PLUS_FAIBLE = [...TROOP_ORDER].reverse()

export function reglesDe(zone, serment = null, { limiteMult = 1, sableMult = 1, placesEnPlus = 0 } = {}) {
  const rang = cycleOf(zone) - PREMIER_TOUR_A_REGLE
  const ids = serment || rang < 0 ? [] : CYCLE_REGLES[rang % CYCLE_REGLES.length]
  return {
    ids,
    limite: ids.includes('armee') ? Math.round(ARMEE_COMPTEE.places * (rang + 1) * limiteMult) + placesEnPlus * (rang + 1) : null,
    sable: ids.includes('sablier') ? { ticks: SABLIER.ticks * sableMult, ticksBoss: SABLIER.ticksBoss * sableMult } : null,
  }
}

const combattent = (counts, repos) => TROOP_ORDER.some(id => counts[id] > 0 && !repos.includes(id))

export function placer(counts, limite, repos = []) {
  if (!limite) return counts
  const auCamp = combattent(counts, repos) ? repos : []
  const alignes = {}
  let libres = limite
  for (const id of DU_PLUS_FORT_AU_PLUS_FAIBLE) {
    alignes[id] = auCamp.includes(id) ? 0 : Math.min(counts[id] ?? 0, libres)
    libres -= alignes[id]
  }
  return alignes
}

export function basculerRepos(counts, repos, id) {
  if (repos.includes(id)) return repos.filter(r => r !== id)
  const suivant = [...repos, id]
  return combattent(counts, suivant) ? suivant : null
}

export function forceAlignee({ troops, counts, limite, repos, upgrades, companions }) {
  return Object.values(tierDps(TROOP_ORDER, troops, counts, upgrades, companions, placer(counts, limite, repos)))
    .reduce((somme, dps) => somme + dps, 0)
}

export function gainDeRecrue(armee, id) {
  const avec = { ...armee.counts, [id]: (armee.counts[id] ?? 0) + 1 }
  return forceAlignee({ ...armee, counts: avec }) - forceAlignee(armee)
}

export function recalerRoles({ critChance, critMult, baseDmgMult }, avant, apres) {
  return {
    critChance: critChance + apres.critChance - avant.critChance,
    critMult: critMult + apres.critMultBonus - avant.critMultBonus,
    baseDmgMult: baseDmgMult * (1 + apres.armyDmgPct / 100) / (1 + avant.armyDmgPct / 100),
  }
}

export function tresorDuBoss(zone, serment = null) {
  return reglesDe(zone, serment).ids.length > 0 && cycleOf(zone + 1) > cycleOf(zone)
}

export function colOuvert(zone, serment = null) {
  return reglesDe(zone, serment).ids.length > 0 && !tresorDuBoss(zone, serment)
}

export function sanitizeRepos(raw, counts = {}) {
  if (!Array.isArray(raw)) return []
  const repos = TROOP_ORDER.filter(id => raw.includes(id))
  return combattent(counts, repos) ? repos : []
}
