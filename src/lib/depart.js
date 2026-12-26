import { BRANCHES, nodeById, buyAllAffordable, isBranchComplete, echoCost } from './tree.js'
import { ECHO_DESC } from './tree-view.js'
import { averageHit } from './combat.js'

export const STALL_SECONDS = 300

export function secondsToKill(hp, damagePerTick, tickMs) {
  if (!(damagePerTick > 0)) return 0
  return hp / damagePerTick * tickMs / 1000
}

export function sansActifs(args, fx) {
  if (!fx) return args
  return {
    ...args,
    critChancePct: args.critChancePct - fx.critBonus,
    ignoreArmor: false,
    globalMult: args.globalMult / fx.dmgMult,
  }
}

export function stallSeconds({ hpLeft, args, fx, hasArmy, tickMs }) {
  return secondsToKill(hpLeft, hasArmy ? averageHit(sansActifs(args, fx)) : 0, tickMs)
}

function spend(gloire, owned, echoes) {
  const tree = buyAllAffordable(owned, gloire)
  let rest = tree.gloire
  const echoBranches = BRANCHES
    .filter(b => isBranchComplete(b.id, tree.owned))
    .map(b => ({ branch: b, cost: echoCost(echoes[b.id] ?? 0) }))
    .sort((a, b) => a.cost - b.cost)
    .filter(({ cost }) => {
      if (cost > rest) return false
      rest -= cost
      return true
    })
  return { nodeIds: tree.bought, echoBranches }
}

export function croisadeBuys(gloire, pending, owned = [], echoes = {}) {
  const banked = spend(gloire, owned, echoes)
  const total = spend(gloire + pending, owned, echoes)
  const branchOf = (id) => BRANCHES.find(b => b.id === id)

  const nodes = total.nodeIds.map(id => {
    const n = nodeById(id)
    return {
      id,
      name: n.name,
      desc: n.desc,
      sprite: n.sprite ?? branchOf(n.branch)?.sprite ?? '★',
      color: branchOf(n.branch)?.color ?? '#d4af37',
      cost: n.cost,
      echo: false,
      nouveau: !banked.nodeIds.includes(id),
    }
  })

  const echos = total.echoBranches.map(({ branch, cost }) => ({
    id: `echo-${branch.id}`,
    name: `Écho ${branch.name}`,
    desc: `${ECHO_DESC[branch.id]}, sans fin`,
    sprite: branch.sprite,
    color: branch.color,
    cost,
    echo: true,
    nouveau: !banked.echoBranches.some(e => e.branch.id === branch.id),
  }))

  return [...nodes, ...echos]
}

export function nextHerald({ current = null, seconds = 0, croisadeCount = 0, bankedCount = 0, legendePoints = 0 }) {
  const threshold = current ? STALL_SECONDS / 2 : STALL_SECONDS
  if (!(seconds > threshold)) return null
  if (croisadeCount > 0) return 'croisade'
  if (legendePoints >= 1 && bankedCount === 0) return 'legende'
  return null
}
