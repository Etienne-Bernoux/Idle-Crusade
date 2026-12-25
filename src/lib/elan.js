export const ELANS = {
  marche: { nom: 'Jour de marché', sprite: '🐓', stat: 'Or', goldMult: 5, dmgMult: 1, dureeMs: 24000 },
  ban: { nom: 'Ban de guerre', sprite: '🦅', stat: 'Armée', goldMult: 1, dmgMult: 4, dureeMs: 16000 },
}

const SANS_ELAN = { goldMult: 1, dmgMult: 1 }

export function elanTicks(id, tickMs) {
  return Math.round(ELANS[id].dureeMs / tickMs)
}

export function elanNeuf(id, tickMs) {
  return { id, ticks: elanTicks(id, tickMs) }
}

export function elanEffets(elan) {
  if (!elan) return SANS_ELAN
  const { goldMult, dmgMult } = ELANS[elan.id]
  return { goldMult, dmgMult }
}

export function elanSuivant(elan) {
  return elan && elan.ticks > 1 ? { ...elan, ticks: elan.ticks - 1 } : null
}

export function elanRepris(brut, tickMs, surgePct = 0) {
  if (!brut || !Object.hasOwn(ELANS, brut.id)) return null
  const ticks = Math.min(Math.round(elanTicks(brut.id, tickMs) * (1 + surgePct / 100)), Math.floor(brut.ticks))
  return ticks > 0 ? { id: brut.id, ticks } : null
}
