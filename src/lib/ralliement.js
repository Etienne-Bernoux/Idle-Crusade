import { TROOPS, TROOP_ORDER } from './content.js'
import { formatNumber } from './format.js'

const CORPS = [
  { id: 'soldat', key: 'rallySoldat', sprite: '⛺' },
  { id: 'chevalier', key: 'rallyChevalier', sprite: '🏰' },
]

const corpsRallies = (meta, ouverte) => CORPS
  .filter(c => meta[c.key] > 0 && ouverte(TROOPS[c.id].unlockZone))
  .map(({ id, key, sprite }) => ({ id, sprite, nombre: meta[key] }))

const enroler = (counts, arrivees) => Object.fromEntries(TROOP_ORDER.map(id =>
  [id, arrivees.filter(a => a.id === id).reduce((n, a) => n + a.nombre, counts[id] ?? 0)]))

export function armeeDeDepart(zone, meta) {
  return enroler({ paysan: meta.startTroops }, corpsRallies(meta, unlockZone => unlockZone <= zone))
}

export function rallier(counts, zone, meta) {
  const liberes = meta.freedPeasants > 0 ? [{ id: 'paysan', sprite: '🐉', nombre: meta.freedPeasants }] : []
  const arrivees = [...corpsRallies(meta, unlockZone => unlockZone === zone), ...liberes]
  return { counts: enroler(counts, arrivees), arrivees }
}

export function annonceDeRalliement({ id, sprite, nombre }) {
  const libres = id === 'paysan' ? ' libérés' : ''
  return { sprite, text: `${formatNumber(nombre)} ${TROOPS[id].name.toLowerCase()}s${libres} te rejoignent !` }
}
