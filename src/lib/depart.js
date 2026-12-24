import { TREE, BRANCHES, isUnlockable, isBranchComplete, echoCost } from './tree.js'

export const STALL_SECONDS = 300

export function secondsToKill(hp, damagePerTick, tickMs) {
  if (!(damagePerTick > 0)) return 0
  return hp / damagePerTick * tickMs / 1000
}

export function croisadeBuys(gloire, pending, owned = [], echoes = {}) {
  const gained = (cost) => cost > gloire && cost <= gloire + pending
  const branchOf = (id) => BRANCHES.find(b => b.id === id)

  const nodes = TREE
    .filter(n => isUnlockable(n.id, owned) && gained(n.cost))
    .map(n => ({
      id: n.id,
      name: n.name,
      sprite: n.sprite ?? branchOf(n.branch)?.sprite ?? '★',
      color: branchOf(n.branch)?.color ?? '#d4af37',
      cost: n.cost,
      echo: false,
    }))

  const echos = BRANCHES
    .filter(b => isBranchComplete(b.id, owned) && gained(echoCost(echoes[b.id] ?? 0)))
    .map(b => ({
      id: `echo-${b.id}`,
      name: `Écho ${b.name}`,
      sprite: b.sprite,
      color: b.color,
      cost: echoCost(echoes[b.id] ?? 0),
      echo: true,
    }))

  return [...nodes, ...echos].sort((a, b) => b.cost - a.cost)
}

export function nextHerald({ current = null, seconds = 0, croisadeCount = 0, legendePoints = 0 }) {
  const threshold = current ? STALL_SECONDS / 2 : STALL_SECONDS
  if (!(seconds > threshold)) return null
  if (croisadeCount > 0) return 'croisade'
  if (legendePoints >= 1) return 'legende'
  return null
}
