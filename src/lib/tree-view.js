import { TREE, BRANCHES, isUnlockable, isBranchComplete, echoCost, costToReach, ECHO_PCT } from './tree.js'

export const RING_MIN = 104
export const RING = 58
export const NODE_R = 23
export const TREE_PAD = 44
export const ECHO_RING = 8
const X_SPAN = 4
const MIN_RING = 3

const COMMON_COLOR = '#d4af37'
const ECHO_DESC = {
  guerre: `+${ECHO_PCT}% dégâts`,
  fortune: `+${ECHO_PCT}% d'or`,
  reliques: `+${ECHO_PCT}% aux effets des reliques`,
  croisade: `+${ECHO_PCT}% de Gloire gagnée`,
}

const radiusOf = y => (y <= 0 ? 0 : RING_MIN + (y - 1) * RING)
const angleOf = x => (x / X_SPAN) * Math.PI - Math.PI / 2
const place = (x, y) => ({ cx: Math.cos(angleOf(x)) * radiusOf(y), cy: Math.sin(angleOf(x)) * radiusOf(y) })
const colorOf = branchId => BRANCHES.find(b => b.id === branchId)?.color ?? COMMON_COLOR

export const echoId = branchId => `echo-${branchId}`

export function nodeState(node, owned) {
  if (owned.includes(node.id)) return 'owned'
  if (isUnlockable(node.id, owned)) return 'open'
  const oneStepAway = node.requires.every(id => owned.includes(id) || isUnlockable(id, owned))
  return oneStepAway ? 'mystery' : 'hidden'
}

const limbEnds = branchId => TREE.filter(n => n.branch === branchId && !TREE.some(m => m.requires.includes(n.id)))
const axisOf = branchId => TREE.find(n => n.id === `${branchId}-tronc2`).x

function echoNode(branch, owned, echoes, gloire) {
  const level = echoes[branch.id] ?? 0
  const cost = echoCost(level)
  const open = isBranchComplete(branch.id, owned)
  const state = open ? 'open' : limbEnds(branch.id).some(n => owned.includes(n.id)) ? 'mystery' : 'hidden'
  return {
    id: echoId(branch.id), branch: branch.id, echo: true, level, cost, reach: cost, state,
    name: `Écho ${branch.name}`, desc: `${ECHO_DESC[branch.id]}, sans fin`, sprite: branch.sprite, color: branch.color,
    affordable: open && gloire >= cost, y: ECHO_RING, ...place(axisOf(branch.id), ECHO_RING),
  }
}

export function treeView(owned = [], echoes = {}, gloire = 0) {
  const nodes = TREE.map(n => {
    const state = nodeState(n, owned)
    return {
      ...n, ...place(n.x, n.y), state, color: colorOf(n.branch),
      affordable: state === 'open' && gloire >= n.cost,
      reach: costToReach(n.id, owned),
    }
  }).concat(BRANCHES.map(b => echoNode(b, owned, echoes, gloire)))
  const seen = nodes.filter(n => n.state !== 'hidden')
  const byId = Object.fromEntries(seen.map(n => [n.id, n]))
  const links = TREE.flatMap(n => n.requires.map(from => [from, n.id]))
    .concat(BRANCHES.flatMap(b => limbEnds(b.id).map(n => [n.id, echoId(b.id)])))
  const edges = links.filter(([from, to]) => byId[from] && byId[to]).map(([from, to]) => {
    const [a, b] = [byId[from], byId[to]]
    return {
      from, to, x1: a.cx, y1: a.cy, x2: b.cx, y2: b.cy, color: b.color,
      owned: a.state === 'owned' && (b.state === 'owned' || b.level > 0),
      open: a.state === 'owned' && b.state === 'open',
    }
  })
  const ring = Math.max(MIN_RING, ...seen.map(n => n.y))
  return { nodes: seen, edges, half: radiusOf(ring) + TREE_PAD, echoRing: seen.some(n => n.echo) ? radiusOf(ECHO_RING) : 0 }
}

export function nextNode(view) {
  const open = view.nodes.filter(n => n.state === 'open')
  const nodes = open.filter(n => !n.echo)
  return (nodes.length ? nodes : open).reduce((best, n) => (!best || n.cost < best.cost ? n : best), null)
}
