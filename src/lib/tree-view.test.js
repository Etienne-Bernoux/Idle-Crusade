import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TREE, BRANCHES, branchNodes, buyAllAffordable, isUnlockable, treeTotalCost, nodeById } from './tree.js'
import { treeView, nodeState, nextNode, echoId, branchView, focusOf, tabOf, TRUNK, NODE_R } from './tree-view.js'

const ids = (view, state) => view.nodes.filter(n => n.state === state).map(n => n.id)
const allOf = branch => ['racine', ...branchNodes(branch).map(n => n.id)]

test('un Arbre vierge ne montre que la racine et l ombre de ses voisins', () => {
  const view = treeView([], {}, 0)
  assert.deepEqual(ids(view, 'open'), ['racine'])
  assert.equal(ids(view, 'mystery').length, BRANCHES.length + 2)
  assert.equal(view.nodes.length, 1 + BRANCHES.length + 2)
})

test('acquérir un nœud révèle son voisin et devine le suivant', () => {
  const owned = ['racine', 'guerre-tronc1']
  assert.equal(nodeState(nodeById('guerre-tronc2'), owned), 'open')
  assert.equal(nodeState(nodeById('guerre-lame1'), owned), 'mystery')
  assert.equal(nodeState(nodeById('guerre-lame2'), owned), 'hidden')
})

test('aucun nœud achetable n est jamais caché, à aucune étape de l Arbre', () => {
  for (let gloire = 0; gloire <= treeTotalCost(); gloire += 97) {
    const { owned, gloire: left } = buyAllAffordable([], gloire)
    const seen = treeView(owned, {}, left)
    const open = new Set(ids(seen, 'open'))
    for (const n of TREE) if (isUnlockable(n.id, owned)) assert.ok(open.has(n.id), `${n.id} caché à ${gloire} Gloire`)
  }
})

test('le cadre grandit avec l Arbre', () => {
  const sizes = [[], ['racine', 'guerre-tronc1', 'guerre-tronc2', 'guerre-lame1'], TREE.map(n => n.id)].map(o => treeView(o).half)
  assert.ok(sizes[0] < sizes[1] && sizes[1] < sizes[2], sizes.join(' '))
})

test('les nœuds montrés ne se touchent jamais', () => {
  const { nodes } = treeView(TREE.map(n => n.id))
  assert.equal(nodes.length, TREE.length + BRANCHES.length)
  for (const a of nodes) for (const b of nodes) {
    if (a.id < b.id) assert.ok(Math.hypot(a.cx - b.cx, a.cy - b.cy) >= 2 * NODE_R + 4, `${a.id} touche ${b.id}`)
  }
})

test('l Écho s annonce au bout d une voie et s ouvre avec la branche', () => {
  const stateOf = owned => treeView(owned).nodes.find(n => n.id === echoId('guerre'))?.state
  const complete = allOf('guerre')
  assert.equal(stateOf(['racine']), undefined)
  assert.equal(stateOf(complete.slice(0, -1)), 'mystery')
  assert.equal(stateOf(complete), 'open')
  const view = treeView(complete, { guerre: 2 }, 2250)
  const echo = view.nodes.find(n => n.id === echoId('guerre'))
  assert.deepEqual([echo.level, echo.cost, echo.affordable], [2, 2250, true])
  assert.equal(view.edges.filter(e => e.to === echo.id).length, 3)
})

test('le prochain nœud est le moins cher à portée de main, puis un Écho', () => {
  assert.equal(nextNode(treeView([])).id, 'racine')
  assert.equal(nextNode(treeView(['racine'])).cost, 12)
  const full = TREE.map(n => n.id)
  assert.equal(nextNode(treeView(full, { guerre: 1, fortune: 1, croisade: 1 })).id, echoId('reliques'))
})

const TABS = [TRUNK, ...BRANCHES.map(b => b.id)]

test('au téléphone, les cinq onglets montrent exactement les nœuds de l étoile', () => {
  for (const owned of [[], ['racine'], allOf('guerre'), TREE.map(n => n.id)]) {
    const view = treeView(owned)
    const shown = new Set(TABS.flatMap(tab => branchView(view, tab).nodes.map(n => n.id)))
    assert.deepEqual([...shown].sort(), view.nodes.map(n => n.id).sort())
  }
})

test('au téléphone, une branche pousse vers le haut et chaque ligne relie deux nœuds montrés', () => {
  const view = treeView(TREE.map(n => n.id))
  let edges = 0
  for (const tab of TABS) {
    const branch = branchView(view, tab)
    edges += branch.edges.length
    for (const e of branch.edges) assert.ok(e.b.top < e.a.top, `${e.to} n est pas au dessus de ${e.from}`)
    const slots = branch.nodes.map(n => `${n.row}/${n.col}`)
    assert.equal(new Set(slots).size, slots.length, `deux nœuds au même endroit dans ${tab}`)
    assert.ok(branch.nodes.every(n => n.top >= 0 && n.top < branch.height))
  }
  assert.equal(edges, view.edges.length)
})

test('au téléphone, la branche grandit quand un nœud se révèle, sans déplacer ce qui est dessous', () => {
  const [before, after] = [['racine'], ['racine', 'guerre-tronc1']].map(o => branchView(treeView(o), 'guerre'))
  assert.ok(after.height > before.height)
  const fromGround = (branch, id) => branch.height - branch.nodes.find(n => n.id === id).top
  assert.equal(fromGround(before, 'guerre-tronc1'), fromGround(after, 'guerre-tronc1'))
})

test('un onglet s ouvre sur son nœud ouvert le moins cher, sinon sur son mystère', () => {
  const focus = (owned, tab) => focusOf(branchView(treeView(owned), tab).nodes.filter(n => tabOf(n) === tab)).id
  assert.equal(focus(['racine', 'guerre-tronc1', 'guerre-tronc2', 'guerre-lame1'], 'guerre'), 'guerre-precision1')
  assert.equal(focus([], 'fortune'), 'fortune-tronc1')
  assert.equal(focus(TREE.map(n => n.id), 'croisade'), echoId('croisade'))
  assert.equal(focus(TREE.map(n => n.id), TRUNK), 'racine')
})

test('l Echo ne propose un lot qu a partir de deux niveaux a portee', () => {
  const owned = TREE.map(n => n.id)
  const lot = gloire => treeView(owned, {}, gloire).nodes.find(n => n.id === echoId('guerre')).lot
  assert.equal(lot(999), null)
  assert.equal(lot(2499), null)
  assert.deepEqual([lot(2500).levels, lot(2500).cost], [2, 2500])
})
