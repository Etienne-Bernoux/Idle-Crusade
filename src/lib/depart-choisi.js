import { TROOPS, TROOP_ORDER } from './content.js'
import { MARGE_RECORD } from './avant-garde.js'
import { PRESTIGE_MIN_ZONES } from './prestige.js'

export const DEPART_COST = 100

export function buyDepart(owned, points) {
  if (owned || points < DEPART_COST) return null
  return { points: points - DEPART_COST }
}

export function zoneMaxDepart(record = 0) {
  return Math.max(1, Math.floor(Number(record) || 0) - MARGE_RECORD)
}

export function bornerDepart(zone, record = 0) {
  return Math.max(1, Math.min(Math.floor(Number(zone) || 1), zoneMaxDepart(record)))
}

export function troupesOuvertes(zone) {
  return TROOP_ORDER.filter(id => !TROOPS[id].requiresMeta && TROOPS[id].unlockZone <= zone)
}

export function bossRestants(zonesCleared, depart = 1) {
  if (depart <= 1) return 0
  return Math.max(0, PRESTIGE_MIN_ZONES - (zonesCleared - (depart - 1)))
}

export function profondeurComptee(zonesCleared, depart = 1) {
  return bossRestants(zonesCleared, depart) ? zonesCleared - (depart - 1) : zonesCleared
}

export function retourOuvert(achete, depart) {
  return achete && depart > 1
}
