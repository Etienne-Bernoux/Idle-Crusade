export const GOLDEN_CHANCE = 0.05
export const RAGE_STEP_PCT = 3
export const CHARGE_MS = 45000
export const FANFARE_FIGHT_MS = 12000

const DOUBLES = ['legendaire', 'mythique']
const legendaryWeight = relique => (DOUBLES.includes(relique.rarity) ? 2 : 1)

export function wornReliques(equipped, slots) {
  return slots.map(slot => equipped[slot]).filter(Boolean)
}

export function haloMult(haloPct, worn) {
  return 1 + haloPct * worn.reduce((sum, r) => sum + legendaryWeight(r), 0) / 100
}

export function bannerMult(bannerPct, zones) {
  return 1 + bannerPct * zones / 100
}

export function rageMult(ragePct, strikes) {
  return 1 + Math.min(ragePct, RAGE_STEP_PCT * strikes) / 100
}

export function blazeMult(blazePct, runningActives) {
  return runningActives >= 2 ? 1 + blazePct / 100 : 1
}

export function chargeTicks(tickMs) {
  return Math.round(CHARGE_MS / tickMs)
}

export function awakenedHp(hp, awakenPct, wornCount) {
  return Math.round(hp * (1 - awakenPct * wornCount / 100))
}

export function reapedHp(hp, reapPct, surplus) {
  return hp - Math.min(Math.floor(hp * reapPct / 100), Math.max(0, Math.floor(surplus)))
}

export function drawGolden(meta, vein, random = Math.random) {
  if (meta.goldenMult <= 1) return { golden: false, vein: 0 }
  if (vein > 0) return { golden: true, vein: vein - 1 }
  return random() < GOLDEN_CHANCE ? { golden: true, vein: meta.goldenVein } : { golden: false, vein: 0 }
}

export function featMult(featPct, bosses) {
  return 1 + featPct * bosses / 100
}

export function stretchSurge(elan, surgePct) {
  return elan && surgePct ? { ...elan, ticks: Math.round(elan.ticks * (1 + surgePct / 100)) } : elan
}

export function fanfareSurge(elan, meta, fightTicks, tickMs) {
  if (!meta.fanfareTicks || fightTicks * tickMs < FANFARE_FIGHT_MS) return elan
  const ban = stretchSurge({ id: 'ban', ticks: meta.fanfareTicks }, meta.surgePct)
  return !elan || (elan.id === ban.id && elan.ticks < ban.ticks) ? ban : elan
}
