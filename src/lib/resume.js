import { zoneAt } from './content.js'
import { biomeEffects, resolveBiome } from './biomes.js'
import { voieEffects, resolveVoie } from './route.js'
import { TELEGRAPHS, TELEGRAPH_THRESHOLDS, TELEGRAPH_TICKS, isCountered } from './boss.js'
import { ACTIVE_IDS } from './actives.js'

export function savedWave(data, zoneIndex) {
  const deepest = Math.max(0, Math.floor(data.deepestEver ?? data.zonesCleared ?? 0))
  const biome = resolveBiome(data.biome, deepest, data.legendBiomes)
  const waveMult = biomeEffects(biome).waveMult * voieEffects(resolveVoie(data.voie)).waveMult
  return Math.min(Math.max(1, data.wave ?? 1), zoneAt(zoneIndex, biome, waveMult).waves)
}

export function bossSnapshot({ isBoss, fired, missed, telegraph, ticksLeft, activeState }) {
  if (!isBoss) return { bossFired: null, bossMissed: null, bossPending: null, bossTicksLeft: 0 }
  const pending = telegraph && !isCountered(telegraph, activeState) ? telegraph : null
  return { bossFired: fired, bossMissed: missed, bossPending: pending, bossTicksLeft: pending ? Math.max(1, ticksLeft) : 0 }
}

const listOf = (value, valid) => Array.isArray(value) && value.every(valid) ? [...value] : null
const isTelegraph = (id) => Object.hasOwn(TELEGRAPHS, id)

export function restoreBoss(data, hpRatio, maxTicks = TELEGRAPH_TICKS) {
  const isThreshold = (i) => Number.isInteger(i) && i >= 0 && i < TELEGRAPH_THRESHOLDS.length
  const passed = TELEGRAPH_THRESHOLDS.flatMap((t, i) => hpRatio <= t ? [i] : [])
  const ticks = data?.bossTicksLeft
  const pending = isTelegraph(data?.bossPending)
    && Number.isInteger(ticks) && ticks >= 1 && ticks <= maxTicks
  return {
    fired: listOf(data?.bossFired, isThreshold) ?? passed,
    missed: listOf(data?.bossMissed, isTelegraph) ?? [],
    telegraph: pending ? data.bossPending : null,
    ticksLeft: pending ? ticks : 0,
  }
}

export function cooldownsLeft(ends, activeState, now) {
  return Object.fromEntries(ACTIVE_IDS
    .filter(id => activeState[id]?.ready === false && ends[id] > now)
    .map(id => [id, Math.ceil(ends[id] - now)]))
}

export function restoreCooldowns(saved, durations) {
  return Object.fromEntries(ACTIVE_IDS
    .filter(id => Number.isFinite(saved?.[id]) && saved[id] > 0)
    .map(id => {
      const remainingMs = Math.min(saved[id], durations[id])
      return [id, { remainingMs, elapsedMs: durations[id] - remainingMs }]
    }))
}
