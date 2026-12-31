import { LEGEND_LEVEL, TRAINING, levelOf } from './upgrades.js'

export const TROOP_LEGEND_COST = 100
export const JACQUERIE_EVERY = 5
export const CHARGE_WAVES = 5
export const LANCES_PCT = 8
export const GEANT_AT_PCT = 60
export const GEANT_PCT = 25

export const TROOP_LEGENDS = [
  { id: 'jacquerie', troop: 'paysan', name: 'La Jacquerie', skin: 'Meneur de la Jacquerie', skinKey: 'paysan_legende', cost: TROOP_LEGEND_COST,
    desc: `Toutes les ${JACQUERIE_EVERY} vagues, une foule aux fourches et aux torches piétine la vague entière.` },
  { id: 'lances', troop: 'soldat', name: 'La Pluie de lances', skin: 'Lancier du Ciel', skinKey: 'soldat_legende', cost: TROOP_LEGEND_COST,
    desc: `Dès qu'un boss annonce une attaque, des lances tombent du ciel et lui arrachent ${LANCES_PCT}\u202f% de sa vie. Elles ne l'achèvent jamais.` },
  { id: 'charge', troop: 'chevalier', name: 'La Grande Charge', skin: 'Cavalier de la Grande Charge', skinKey: 'chevalier_legende', cost: TROOP_LEGEND_COST,
    desc: `À l'entrée d'une zone, les chevaliers chargent à cheval : jusqu'à ${CHARGE_WAVES} vagues tombent d'un coup.` },
  { id: 'geant', troop: 'champion', name: 'Le Géant', skin: 'Titan', skinKey: 'champion_legende', cost: TROOP_LEGEND_COST,
    desc: `Quand un boss tombe à ${GEANT_AT_PCT}\u202f% de sa vie, le champion grandit plus haut que lui et lui en arrache ${GEANT_PCT}\u202f%. Une fois par boss.` },
  { id: 'jugement', troop: 'paladin', name: 'Le Jugement', skin: 'Archange du Jugement', skinKey: 'paladin_legende', cost: TROOP_LEGEND_COST,
    desc: 'Quand le sablier se vide sur un boss, le ciel s\'ouvre : le boss garde ses blessures et l\'armée oublie ses annonces ratées. Une fois par boss.' },
]

const byId = Object.fromEntries(TROOP_LEGENDS.map(l => [l.id, l]))

export function troopLegendById(id) {
  return byId[id] ?? null
}

export function legendOfTroop(troopId) {
  return TROOP_LEGENDS.find(l => l.troop === troopId)
}

export function sanitizeTroopLegends(raw) {
  if (!Array.isArray(raw)) return []
  return TROOP_LEGENDS.filter(l => raw.includes(l.id)).map(l => l.id)
}

export function trainingCap(troopId, owned) {
  return owned.includes(legendOfTroop(troopId).id) ? LEGEND_LEVEL : TRAINING.maxLevel
}

export function buyTroopLegend(owned, id, points) {
  const legend = troopLegendById(id)
  if (!legend || owned.includes(id) || points < legend.cost) return null
  return { owned: [...owned, id], points: points - legend.cost }
}

export function legendarySkins(troops, owned, spriteUrls, trained) {
  const out = { ...troops }
  for (const { id, troop, skinKey } of TROOP_LEGENDS) {
    const url = spriteUrls[skinKey]
    if (owned.includes(id) && url && legendAwake(id, trained)) out[troop] = { ...out[troop], finalSpriteUrl: url }
  }
  return out
}

export function legendAwake(id, trained) {
  return levelOf(trained, troopLegendById(id).troop) >= LEGEND_LEVEL
}

export function fourthStar(troopId, owned, trained, known) {
  const { id } = legendOfTroop(troopId)
  if (owned.includes(id)) return legendAwake(id, trained) ? 'awake' : 'asleep'
  return known ? 'missing' : null
}

function leads(owned, id, fighting, trained) {
  return owned.includes(id) && fighting[troopLegendById(id).troop] > 0 && legendAwake(id, trained)
}

function torn(hp, hpMax, pct) {
  return hp > 1 ? Math.max(1, hp - Math.round(hpMax * pct / 100)) : null
}

export function lancesRain({ owned, fighting, trained, hp, hpMax }) {
  return leads(owned, 'lances', fighting, trained) ? torn(hp, hpMax, LANCES_PCT) : null
}

export function geantCrushes({ owned, fighting, trained, hp, hpMax, crushed }) {
  if (crushed || !leads(owned, 'geant', fighting, trained) || hp > hpMax * GEANT_AT_PCT / 100) return null
  return torn(hp, hpMax, GEANT_PCT)
}

export function jugementRises({ owned, fighting, trained, judged }) {
  return !judged && leads(owned, 'jugement', fighting, trained)
}

export function jacquerieTramples({ owned, fighting, trained, wave, waves }) {
  return leads(owned, 'jacquerie', fighting, trained) && wave < waves && wave % JACQUERIE_EVERY === 0
}

export function chargedWaves({ owned, fighting, trained, wave, waves }) {
  if (wave !== 1 || !leads(owned, 'charge', fighting, trained)) return 0
  return Math.max(0, Math.min(CHARGE_WAVES, waves - 1))
}
