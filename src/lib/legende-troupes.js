export const TROOP_LEGEND_COST = 100
export const JACQUERIE_EVERY = 5
export const CHARGE_WAVES = 5
export const LANCES_PCT = 8

export const TROOP_LEGENDS = [
  { id: 'jacquerie', troop: 'paysan', name: 'La Jacquerie', skin: 'Meneur de la Jacquerie', skinKey: 'paysan_legende', cost: TROOP_LEGEND_COST, ready: true,
    desc: `Toutes les ${JACQUERIE_EVERY} vagues, une foule aux fourches et aux torches piétine la vague entière.` },
  { id: 'lances', troop: 'soldat', name: 'La Pluie de lances', skin: 'Lancier du Ciel', skinKey: 'soldat_legende', cost: TROOP_LEGEND_COST, ready: true,
    desc: `Dès qu'un boss annonce une attaque, des lances tombent du ciel et lui arrachent ${LANCES_PCT}\u202f% de sa vie. Elles ne l'achèvent jamais.` },
  { id: 'charge', troop: 'chevalier', name: 'La Grande Charge', skin: 'Cavalier de la Grande Charge', skinKey: 'chevalier_legende', cost: TROOP_LEGEND_COST, ready: true,
    desc: `À l'entrée d'une zone, les chevaliers chargent à cheval : jusqu'à ${CHARGE_WAVES} vagues tombent d'un coup.` },
  { id: 'geant', troop: 'champion', name: 'Le Géant', skin: 'Titan', skinKey: 'champion_legende', cost: TROOP_LEGEND_COST, ready: false,
    desc: 'Le champion grandit plus haut que le boss et lui arrache une part de sa vie.' },
  { id: 'jugement', troop: 'paladin', name: 'Le Jugement', skin: 'Archange du Jugement', skinKey: 'paladin_legende', cost: TROOP_LEGEND_COST, ready: false,
    desc: 'Après un boss raté, le ciel s\'ouvre, brûle l\'écran et relève l\'armée.' },
]

const byId = Object.fromEntries(TROOP_LEGENDS.map(l => [l.id, l]))

export function troopLegendById(id) {
  return byId[id] ?? null
}

export function sanitizeTroopLegends(raw) {
  if (!Array.isArray(raw)) return []
  return TROOP_LEGENDS.filter(l => raw.includes(l.id)).map(l => l.id)
}

export function buyTroopLegend(owned, id, points) {
  const legend = troopLegendById(id)
  if (!legend?.ready || owned.includes(id) || points < legend.cost) return null
  return { owned: [...owned, id], points: points - legend.cost }
}

export function legendarySkins(troops, owned, spriteUrls) {
  const out = { ...troops }
  for (const { id, troop, skinKey } of TROOP_LEGENDS) {
    const url = spriteUrls[skinKey]
    if (owned.includes(id) && url) out[troop] = { ...out[troop], spriteUrl: url, finalSpriteUrl: url }
  }
  return out
}

function leads(owned, id, fighting) {
  return owned.includes(id) && fighting[troopLegendById(id).troop] > 0
}

function torn(hp, hpMax, pct) {
  return hp > 1 ? Math.max(1, hp - Math.round(hpMax * pct / 100)) : null
}

export function lancesRain({ owned, fighting, hp, hpMax }) {
  return leads(owned, 'lances', fighting) ? torn(hp, hpMax, LANCES_PCT) : null
}

export function jacquerieTramples({ owned, fighting, wave, waves }) {
  return leads(owned, 'jacquerie', fighting) && wave < waves && wave % JACQUERIE_EVERY === 0
}

export function chargedWaves({ owned, fighting, wave, waves }) {
  if (wave !== 1 || !leads(owned, 'charge', fighting)) return 0
  return Math.max(0, Math.min(CHARGE_WAVES, waves - 1))
}
