import { drawGolden } from './wonders.js'
import { clampFinite } from './economy.js'

export const HORDE_MIN_WAVES = 2
export const HORDE_SPRITES = 5

export function hordeSize({ legendeCount, damage, hpMax, wave, waves }) {
  const remaining = waves - wave
  return legendeCount >= 1 && damage >= hpMax && remaining >= HORDE_MIN_WAVES ? remaining : 0
}

export function hordeHolds(horde, { legendeCount, wave, waves }) {
  return !!horde && legendeCount >= 1 && wave >= 2 && wave + horde.vagues === waves
}

export function hordeFoes(mobs, after, count) {
  return Array.from({ length: count }, (_, i) => mobs[((after + 1 + i) % mobs.length + mobs.length) % mobs.length])
}

export function drawHordeGolden(meta, vein, count, random = Math.random) {
  const dorees = []
  let rest = vein
  for (let i = 0; i < count; i++) {
    const draw = drawGolden(meta, rest, random)
    if (draw.golden) dorees.push(i)
    rest = draw.vein
  }
  return { dorees, vein: rest }
}

export function hordeEnemy(foes, dorees = [], goldenMult = 1) {
  return {
    ...foes[0],
    hpMax: clampFinite(foes.reduce((sum, foe) => sum + foe.hpMax, 0)),
    gold: foes.reduce((sum, foe, i) => sum + foe.gold * (dorees.includes(i) ? goldenMult : 1), 0),
    goldUnite: foes[0].gold,
    horde: foes.length,
    dorees: dorees.filter(i => i < foes.length),
    pack: foes.slice(0, HORDE_SPRITES),
  }
}

export function sanitizeHorde(raw) {
  if (!Number.isInteger(raw?.vagues) || raw.vagues < HORDE_MIN_WAVES) return null
  const dorees = Array.isArray(raw.dorees)
    ? raw.dorees.filter(i => Number.isInteger(i) && i >= 0 && i < raw.vagues)
    : null
  return { vagues: raw.vagues, dorees }
}
