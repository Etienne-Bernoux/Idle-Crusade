import { TREE, BRANCHES, isUnlockable, isBranchComplete, echoCost, costToReach, ECHO_PCT, buyEchoMax } from './tree.js'

export const RING_MIN = 104
export const RING = 58
export const NODE_R = 23
export const TREE_PAD = 44
export const ECHO_RING = 8
const X_SPAN = 4
const MIN_RING = 3

const COMMON_COLOR = '#d4af37'
export const ECHO_DESC = {
  guerre: `+${ECHO_PCT}\u202f% dégâts`,
  fortune: `+${ECHO_PCT}\u202f% d'or`,
  reliques: `+${ECHO_PCT}\u202f% aux effets des reliques`,
  croisade: `+${ECHO_PCT}\u202f% de Gloire gagnée`,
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
  const max = buyEchoMax(branch.id, owned, echoes, gloire)
  const state = open ? 'open' : limbEnds(branch.id).some(n => owned.includes(n.id)) ? 'mystery' : 'hidden'
  return {
    id: echoId(branch.id), branch: branch.id, echo: true, level, cost, reach: cost, state,
    name: `Écho ${branch.name}`, desc: `${ECHO_DESC[branch.id]}, sans fin`, sprite: branch.sprite, color: branch.color,
    affordable: open && gloire >= cost, lot: max?.levels >= 2 ? max : null, y: ECHO_RING, ...place(axisOf(branch.id), ECHO_RING),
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

export const TRUNK = 'tronc'
export const DISC = 56
export const DISC_TOP = 4
const SOLO_ROW = 84
const SHARED_ROW = 120

const sum = list => list.reduce((s, n) => s + n, 0)
const rankOf = id => {
  const { requires } = TREE.find(n => n.id === id)
  return requires.length ? 1 + Math.max(...requires.map(rankOf)) : 0
}

function branchLayout(tab) {
  const slots = TREE.filter(n => (n.branch ?? TRUNK) === tab || !n.requires.length).map(n => ({
    id: n.id, row: rankOf(n.id),
    col: n.branch ? (n.limb ? Math.sign(n.x - axisOf(n.branch)) : 0) : Math.sign(n.x),
  }))
  if (tab !== TRUNK) slots.push({ id: echoId(tab), row: 1 + Math.max(...slots.map(s => s.row)), col: 0 })
  const rows = [...new Set(slots.map(s => s.row))].sort((a, b) => a - b).map(row => slots.filter(s => s.row === row))
  const heights = rows.map(r => (r.length === 1 && r[0].col === 0 ? SOLO_ROW : SHARED_ROW))
  return Object.fromEntries(slots.map(s => [s.id, {
    row: s.row, col: s.col, solo: heights[s.row] === SOLO_ROW, up: sum(heights.slice(0, s.row + 1)),
  }]))
}

const LAYOUTS = Object.fromEntries([TRUNK, ...BRANCHES.map(b => b.id)].map(tab => [tab, branchLayout(tab)]))

export const tabOf = node => node.branch ?? TRUNK

export function branchView(view, tab) {
  const layout = LAYOUTS[tab]
  const shown = view.nodes.filter(n => layout[n.id])
  const height = Math.max(...shown.map(n => layout[n.id].up))
  const nodes = shown.map(n => ({ ...n, ...layout[n.id], top: height - layout[n.id].up }))
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]))
  const edges = view.edges.filter(e => byId[e.from] && byId[e.to]).map(e => ({ ...e, a: byId[e.from], b: byId[e.to] }))
  return { nodes, edges, height }
}

export function focusOf(nodes) {
  const [open, mystery] = ['open', 'mystery'].map(state => nodes.filter(n => n.state === state))
  const pick = (open.length ? open : mystery.length ? mystery : nodes)
  return pick.reduce((best, n) => (!best || n.cost < best.cost ? n : best), null)
}
