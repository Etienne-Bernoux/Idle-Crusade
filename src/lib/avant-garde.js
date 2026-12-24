import { THEME_COUNT, zoneAt } from './content.js'
import { PRESTIGE_MIN_ZONES } from './prestige.js'

export const MARGE_RECORD = 5

export function zoneDeDepart(record = 0) {
  const cible = Math.floor(Number(record) || 0) - MARGE_RECORD
  if (cible < 1) return 1
  return Math.floor((cible - 1) / THEME_COUNT) * THEME_COUNT + 1
}

export function croisadeOuverte(zonesCleared, depart = 1) {
  return zonesCleared - (depart - 1) >= PRESTIGE_MIN_ZONES
}

export function departSauve(valeur, zonesCleared = 0) {
  const depart = Math.floor(Number(valeur) || 1)
  return Math.max(1, Math.min(depart, Math.floor(Number(zonesCleared) || 0) + 1))
}

export function butinSaute(depart, biomeId = 'croisade') {
  let or = 0
  for (let n = 1; n < depart; n++) {
    const zone = zoneAt(n, biomeId)
    for (let vague = 1; vague < zone.waves; vague++) or += zone.mobs[(vague - 1) % zone.mobs.length].gold
    or += zone.boss.gold
  }
  return or
}
