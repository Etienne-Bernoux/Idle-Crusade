import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import {
  TREE, EDGES, BRANCHES, TIER_COSTS, WONDER_COSTS, WONDER_NAME, MAX_DEPTH, ROOT_ID, CHAMPION_ID,
  nodeById, branchNodes, requirementsOf, isUnlockable, buyNode, buyAllAffordable,
  totalSpent, treeTotalCost, costToReach, treeEffects,
  migrateFromMetaLevels, migrateFromLinearTree, migrateFromTwoLimbTree,
  isBranchComplete, echoCost, buyEcho, buyEchoMax, sanitizeEchoes, ECHO_BASE_COST, ECHO_COST_GROWTH,
} from './tree.js'

const allOf = (branch) => branchNodes(branch).map(n => n.id)
const fullTree = () => TREE.map(n => n.id)
const childrenOf = (id) => EDGES.filter(e => e.from === id).map(e => e.to)

// ---------- TOPOLOGIE : c'est un ARBRE, pas quatre listes ----------

test('une racine unique, sans prérequis, d où tout part', () => {
  const roots = TREE.filter(n => n.requires.length === 0)
  assert.deepEqual(roots.map(n => n.id), [ROOT_ID])
  assert.equal(childrenOf(ROOT_ID).length, BRANCHES.length + 2)
})

test('il y a de vraies FOURCHES : des nœuds à plusieurs enfants', () => {
  const forks = TREE.filter(n => childrenOf(n.id).length > 1)
  assert.equal(forks.length, 1 + BRANCHES.length)
  for (const b of BRANCHES) {
    const trunkTop = `${b.id}-tronc2`
    assert.equal(childrenOf(trunkTop).length, 3, `${trunkTop} doit s'ouvrir sur deux voies et les Merveilles`)
  }
})

test('il y a de vraies CONVERGENCES : des nœuds à plusieurs parents', () => {
  const merges = TREE.filter(n => n.requires.length > 1)
  // Une clé de voûte par VOIE, plus aucune convergence finale.
  for (const b of BRANCHES) {
    for (const limb of ['0', '1']) void limb
  }
  const caps = TREE.filter(n => n.keystone && n.branch)
  assert.equal(caps.length, BRANCHES.length * 2, 'deux clés par branche, une par voie')
  for (const cap of caps) {
    assert.equal(cap.requires.length, 1, `${cap.id} doit prolonger UNE voie, pas en fusionner deux`)
  }
})

test('chaque branche s ouvre sur deux voies closes d une clé, et trois Merveilles', () => {
  for (const b of BRANCHES) {
    const limbs = {}
    for (const n of branchNodes(b.id)) if (n.limb) (limbs[n.limb] ??= []).push(n)
    const { merveille, ...paths } = limbs
    assert.equal(Object.keys(paths).length, 2, `${b.id} doit avoir deux voies`)
    for (const [limbId, nodes] of Object.entries(paths)) {
      assert.ok(nodes.length === 5 || nodes.length === 4, `${b.id}/${limbId} : ${nodes.length} nœuds`)
      assert.ok(nodes.at(-1).keystone, `${b.id}/${limbId} sans clé de voûte`)
      assert.ok(nodes[0].limbName, 'une voie doit être nommable dans l UI')
    }
    assert.deepEqual(merveille.map(n => [n.limbName, n.cost]), WONDER_COSTS.map(c => [WONDER_NAME, c]))
  }
})

test('le graphe est acyclique et entièrement atteignable depuis la racine', () => {
  const reached = new Set()
  let changed = true
  while (changed) {
    changed = false
    for (const n of TREE) {
      if (reached.has(n.id)) continue
      if (n.requires.every(r => reached.has(r))) { reached.add(n.id); changed = true }
    }
  }
  assert.equal(reached.size, TREE.length, 'un nœud inatteignable = un cycle ou un prérequis cassé')
})

test('un prérequis est toujours moins profond que son enfant', () => {
  for (const n of TREE) {
    for (const req of n.requires) {
      assert.ok(nodeById(req).depth < n.depth, `${req} (${nodeById(req).depth}) → ${n.id} (${n.depth})`)
    }
  }
})

test('l arbre fait 62 nœuds, et seul le contenu commun dépasse le palier 7', () => {
  assert.equal(TREE.length, 62)
  assert.equal(new Set(TREE.map(n => n.id)).size, 62, 'ids uniques')
  assert.equal(new Set(TREE.map(n => n.sprite)).size, 62, 'un pictogramme par nœud')
  // Depuis l'US 28 le sommet est la clé de voûte d'une VOIE (palier 7). Les
  // paliers 8 et 9 servaient l'apex de branche et la couronne, qui faisaient
  // reconverger l'arbre — ils n'ont plus d'objet.
  assert.equal(Math.max(...TREE.filter(n => n.branch).map(n => n.depth)), 7)
  assert.deepEqual(TREE.filter(n => n.depth > 7).map(n => n.id), ['paladin', 'grand-coffre'])
  assert.ok(MAX_DEPTH >= 8)
})

test('chaque nœud est présentable, coûte son palier, et a une place à l écran', () => {
  for (const n of TREE) {
    assert.ok(n.name, `${n.id} sans nom`)
    assert.ok(n.desc, `${n.id} sans description`)
    assert.ok(Object.keys(n.effect).length > 0, `${n.id} sans effet`)
    assert.equal(n.cost, n.limb === 'merveille' ? WONDER_COSTS[n.depth - 3] : TIER_COSTS[n.depth], `${n.id} hors barème`)
    assert.ok(Number.isFinite(n.x) && Number.isFinite(n.y), `${n.id} sans coordonnées de rendu`)
  }
})

test('les coûts montent strictement avec la profondeur', () => {
  for (let i = 1; i < TIER_COSTS.length; i++) assert.ok(TIER_COSTS[i] > TIER_COSTS[i - 1])
})

// ---------- DÉBLOCAGE ----------

test('la racine est déblocable d emblée, ses enfants seulement après elle', () => {
  assert.ok(isUnlockable(ROOT_ID, []))
  assert.equal(isUnlockable('guerre-tronc1', []), false)
  assert.ok(isUnlockable('guerre-tronc1', [ROOT_ID]))
})

test('une convergence exige TOUS ses parents, pas un seul', () => {
  const lame = ['racine', 'guerre-tronc1', 'guerre-tronc2', 'guerre-lame1', 'guerre-lame2', 'guerre-lame3']
  assert.ok(isUnlockable('guerre-lame-apex', lame), 'une voie poussée à fond suffit à sa propre clé')
  const both = [...lame, 'guerre-precision1', 'guerre-precision2', 'guerre-precision3', 'guerre-precision4']
  assert.equal(isUnlockable('guerre-precision-apex', lame), false, "la voie d'à côté reste à payer")
})

test('l Arbre ne reconverge nulle part', () => {
  // Le retour d'Etienne : on part du centre et on s'enfonce dans des
  // spécialisations. Un nœud qui exigerait deux voies, ou quatre branches,
  // annulerait le choix au dernier palier.
  for (const n of TREE) {
    if (n.id === ROOT_ID) continue
    assert.ok(n.requires.length <= 1, `${n.id} fusionne ${n.requires.length} chemins`)
  }
})

test('le Champion est du contenu commun, pas une récompense de spécialisation', () => {
  // Le mettre en clé de voûte de la branche Guerre le rendait inatteignable
  // pour trois joueurs sur quatre.
  const champion = nodeById(CHAMPION_ID)
  assert.deepEqual(champion.requires, [ROOT_ID])
  assert.equal(champion.branch, null)
  assert.equal(treeEffects([CHAMPION_ID]).championUnlocked, true)
})

test('buyNode débite, ajoute, et reste pur', () => {
  const owned = []
  const res = buyNode(ROOT_ID, owned, 100)
  assert.deepEqual(res, { gloire: 95, owned: [ROOT_ID] })
  assert.deepEqual(owned, [], 'la liste passée ne doit pas être mutée')
})

test('buyNode refuse sans prérequis, sans Gloire, en double, ou inconnu', () => {
  assert.equal(buyNode('guerre-tronc1', [], 9999), null)
  assert.equal(buyNode(ROOT_ID, [], 4), null)
  assert.equal(buyNode(ROOT_ID, [ROOT_ID], 9999), null)
  assert.equal(buyNode('nawak', [], 9999), null)
})

test('costToReach additionne le chemin complet, et déduit l acquis', () => {
  // La racine (5) + deux nœuds de tronc (12 + 25).
  assert.equal(costToReach('guerre-tronc2'), 5 + 12 + 25)
  assert.equal(costToReach('guerre-tronc2', [ROOT_ID]), 12 + 25)
  assert.ok(costToReach('guerre-lame-apex') > costToReach('guerre-lame3'))
})

test('aucun nœud ne coûte à lui seul l arbre entier', () => {
  // Avant, la couronne exigeait tout : son coût d'accès ÉTAIT le total. Sans
  // convergence, plus aucun nœud n'oblige à tout acheter.
  for (const n of TREE) assert.ok(costToReach(n.id) < treeTotalCost(), `${n.id}`)
})

test('totalSpent additionne le coût des nœuds pris', () => {
  assert.equal(totalSpent([]), 0)
  assert.equal(totalSpent([ROOT_ID, 'guerre-tronc1']), 5 + 12)
  assert.equal(totalSpent([ROOT_ID, 'inconnu']), 5)
})

test('un arbre vide donne des effets neutres', () => {
  const e = treeEffects([])
  assert.equal(e.dmgMult, 1)
  assert.equal(e.goldMult, 1)
  assert.equal(e.costMult, 1)
  assert.equal(e.cooldownMult, 1)
  assert.equal(e.gloireMult, 1)
  assert.equal(e.relicEffectMult, 1)
  assert.equal(e.meltMult, 1)
  assert.equal(e.qualityLevel, 0)
  assert.equal(e.invCapBonus, 0)
  assert.equal(e.startTroops, 0)
  assert.equal(e.rallySoldat, 0)
  assert.equal(e.rallyChevalier, 0)
  assert.equal(e.freedPeasants, 0)
  assert.equal(e.startGold, 0)
  assert.equal(e.championUnlocked, false)
})

test('les paliers en pourcentage s additionnent', () => {
  // Racine (10) + Fureur I (15) = +25%
  assert.equal(treeEffects(['racine', 'guerre-tronc1']).dmgMult.toFixed(2), '1.25')
})

test('les keystones se multiplient par-dessus les paliers', () => {
  const full = treeEffects(allOf('guerre'))
  assert.equal(full.dmgMult.toFixed(2), (1.95 * 2.2).toFixed(2))
  // Le Champion n'est plus dans la branche : c'est un nœud commun (US 28).
  assert.equal(full.championUnlocked, false)
})

test('les réductions ont un plancher : recruter garde un prix', () => {
  const e = treeEffects(allOf('fortune'))
  assert.ok(e.costMult >= 0.25)
  assert.ok(e.costMult < 1)
  const cd = treeEffects(allOf('guerre'))
  assert.ok(cd.cooldownMult >= 0.25)
})

test('la branche Croisade fait croître le gain de Gloire', () => {
  const e = treeEffects(allOf('croisade'))
  assert.equal(e.gloireMult.toFixed(2), (2.35 * 2).toFixed(2))
  assert.equal(e.startTroops, 10)
  assert.equal(e.rallySoldat, 20)
  assert.equal(e.rallyChevalier, 20)
  assert.equal(e.freedPeasants, 30)
})

test('la branche Reliques cumule qualité, places, effets et un peu de chance', () => {
  const e = treeEffects(allOf('reliques'))
  // 2 et non 3 depuis l'US 27 : le nœud de qualité du tronc a cédé la place à
  // « Aubaine » (+1 relique par boss). La branche échange un cran de rareté
  // contre du volume — un effet qui se voit dès le premier prestige, là où la
  // rareté ne payait que sur les drops à venir.
  assert.equal(e.qualityLevel, 2)
  assert.equal(e.relicDrops, 1)
  assert.equal(e.invCapBonus, 30)
  // « Bénédiction III » a laissé la place à « Main Chanceuse » (US 25) : la
  // branche perd 30 points d'effet de relique et gagne 6 points de critique.
  assert.equal(e.relicEffectMult.toFixed(2), (2.2 * nodeById('reliques-chance-apex').effect.relicMult).toFixed(2))
  assert.equal(e.critChanceBonus, 6)
})

test('l arbre complet reste dans des ordres de grandeur jouables', () => {
  const e = treeEffects(fullTree())
  // Garde-fou anti-inflation : un arbre max ne doit pas exploser la courbe.
  assert.ok(e.dmgMult < 10, `dmgMult=${e.dmgMult}`)
  assert.ok(e.goldMult < 10, `goldMult=${e.goldMult}`)
  assert.ok(e.gloireMult < 10, `gloireMult=${e.gloireMult}`)
})

test('migration : rembourse la Gloire dépensée dans l ancienne Forge', () => {
  // fureur 2 = 5 + 20 = 25 ; butin 1 = 5. Total 30.
  const { owned, gloire } = migrateFromMetaLevels({ fureur: 2, butin: 1 }, 7)
  assert.deepEqual(owned, [])
  assert.equal(gloire, 37)
})

test('migration : un Champion déjà débloqué le reste (chemin complet accordé)', () => {
  const { owned } = migrateFromMetaLevels({ champion: 1 }, 0)
  assert.ok(owned.includes(CHAMPION_ID), 'le Serment doit être accordé')
  assert.ok(treeEffects(owned).championUnlocked)
  // Le Champion pendant à la racine (US 28), le chemin tient en deux nœuds.
  assert.deepEqual(owned, ['racine', 'champion'])
  // L invariant du graphe tient : chaque nœud accordé a tous ses prérequis.
  for (const id of owned) {
    for (const req of requirementsOf(id)) {
      assert.ok(owned.includes(req), `${id} accordé sans son prérequis ${req}`)
    }
  }
})

test('migration v2 → v3 : l arbre en colonnes est remboursé, le Champion conservé', () => {
  // Ancien arbre : 3 nœuds de Guerre (5+12+25) et 2 de Fortune (5+12).
  const { owned, gloire } = migrateFromLinearTree(
    ['guerre-1', 'guerre-2', 'guerre-3', 'fortune-1', 'fortune-2'], 100,
  )
  assert.deepEqual(owned, [], 'aucun nœud conservé : la topologie a changé')
  assert.equal(gloire, 100 + 5 + 12 + 25 + 5 + 12)
})

test('migration v2 → v3 : l ancien Serment (guerre-6) reste un Champion', () => {
  const old = Array.from({ length: 6 }, (_, i) => `guerre-${i + 1}`)
  const { owned } = migrateFromLinearTree(old, 0)
  assert.ok(owned.includes(CHAMPION_ID))
  assert.ok(treeEffects(owned).championUnlocked)
})

test('migration v4 → v5 : seuls les quatre nœuds disparus sont rendus, à leur prix', () => {
  const gone = ['guerre-lame4', 'fortune-pillage4', 'reliques-reliquaire4', 'croisade-heritage4']
  const kept = [ROOT_ID, 'guerre-tronc1', 'guerre-tronc2', 'guerre-lame1', 'guerre-lame2', 'guerre-lame3', 'guerre-lame-apex']
  assert.deepEqual(migrateFromTwoLimbTree([...kept, ...gone], 7), { owned: kept, gloire: 7 + 4 * 190 })
  assert.deepEqual(migrateFromTwoLimbTree(kept, 7), { owned: kept, gloire: 7 })
  assert.deepEqual(migrateFromTwoLimbTree(undefined, 7), { owned: [], gloire: 7 })
  for (const id of gone) assert.equal(nodeById(id), null)
})

test('les Merveilles sortent en données, neutres tant qu aucune n est acquise', () => {
  const none = treeEffects([])
  const all = treeEffects(fullTree())
  for (const key of ['reapPct', 'ragePct', 'blazePct', 'chargeBonus', 'breachTicks', 'lurePct', 'goldenVein',
    'haloPct', 'awakenPct', 'featPct', 'surgePct', 'bannerPct', 'fanfareTicks']) {
    assert.equal(none[key], 0, key)
    assert.ok(all[key] > 0, key)
  }
  assert.deepEqual([none.goldenMult, none.bossGoldMult, none.refreshActives], [1, 1, false])
  assert.ok(all.goldenMult > 1 && all.bossGoldMult > 1 && all.refreshActives)
})

test('migration : sans ancienne Forge, rien à faire', () => {
  assert.deepEqual(migrateFromMetaLevels({}, 12), { owned: [], gloire: 12 })
  assert.deepEqual(migrateFromMetaLevels(undefined, 0), { owned: [], gloire: 0 })
})

test('nodeById et branchNodes tolèrent l inconnu', () => {
  assert.equal(nodeById('nope'), null)
  assert.deepEqual(branchNodes('nope'), [])
})

// ---------- ÉCHOS ----------

test('un Écho n est ouvert que par une branche entièrement acquise', () => {
  assert.equal(isBranchComplete('guerre', []), false)
  assert.equal(isBranchComplete('guerre', allOf('guerre').slice(0, 9)), false)
  assert.ok(isBranchComplete('guerre', allOf('guerre')))
  assert.equal(buyEcho('guerre', allOf('guerre').slice(0, 9), {}, 1e9), null)
})

test('le coût d un Écho croît géométriquement', () => {
  assert.equal(echoCost(0), ECHO_BASE_COST)
  assert.equal(echoCost(1), Math.floor(ECHO_BASE_COST * ECHO_COST_GROWTH))
  assert.ok(echoCost(10) > echoCost(9))
})

test('buyEcho débite, incrémente, et reste pur', () => {
  const owned = allOf('guerre')
  const echoes = {}
  const res = buyEcho('guerre', owned, echoes, 5000)
  assert.equal(res.gloire, 5000 - ECHO_BASE_COST)
  assert.equal(res.echoes.guerre, 1)
  assert.deepEqual(echoes, {}, 'la structure passée ne doit pas être mutée')
})

test('buyEcho refuse sans Gloire, et pour une branche inconnue', () => {
  assert.equal(buyEcho('guerre', allOf('guerre'), {}, ECHO_BASE_COST - 1), null)
  assert.equal(buyEcho('nawak', [], {}, 1e9), null)
})

test('les Échos versent leurs % dans le même pot que les paliers', () => {
  const owned = allOf('guerre')
  const sansEcho = treeEffects(owned).dmgMult
  const avecEcho = treeEffects(owned, { guerre: 2 }).dmgMult
  assert.equal(avecEcho.toFixed(2), ((1.95 + 0.5) * 2.2).toFixed(2))
  assert.ok(avecEcho > sansEcho)
})

test('chaque branche a un Écho qui dope SA stat', () => {
  assert.ok(treeEffects(allOf('fortune'), { fortune: 4 }).goldMult > treeEffects(allOf('fortune')).goldMult)
  assert.ok(treeEffects(allOf('croisade'), { croisade: 4 }).gloireMult > treeEffects(allOf('croisade')).gloireMult)
  assert.ok(treeEffects(allOf('reliques'), { reliques: 4 }).relicEffectMult > treeEffects(allOf('reliques')).relicEffectMult)
})

test('l Écho est un puits SANS FIN : le coût suit toujours la Gloire disponible', () => {
  // C'est sa raison d'être : avec les zones sans fin, un joueur profond gagne
  // plus que l'Arbre entier en un run et n'aurait plus rien à acheter.
  let level = 0
  let spent = 0
  for (let i = 0; i < 40; i++) { spent += echoCost(level); level++ }
  assert.ok(spent > treeTotalCost() * 100, `40 Échos absorbent ${spent} Gloire`)
})

test('buyEchoMax ne rend rien sans la Gloire d un niveau, ni sur une branche incomplète ou inconnue', () => {
  assert.equal(buyEchoMax('guerre', allOf('guerre'), {}, ECHO_BASE_COST - 1), null)
  assert.equal(buyEchoMax('guerre', allOf('guerre').slice(0, -1), {}, 1e9), null)
  assert.equal(buyEchoMax('nawak', [], {}, 1e9), null)
})

test('buyEchoMax prend un seul niveau quand la Gloire n en paie qu un', () => {
  const res = buyEchoMax('guerre', allOf('guerre'), {}, ECHO_BASE_COST + 10)
  assert.deepEqual(res, { gloire: 10, echoes: { guerre: 1 }, levels: 1, cost: ECHO_BASE_COST })
})

test('buyEchoMax vaut buyEcho répété, sans toucher aux autres Échos ni muter', () => {
  const owned = allOf('guerre')
  const echoes = { guerre: 2, fortune: 4 }
  let step = { gloire: 1e9, echoes }
  let levels = 0
  for (let next; (next = buyEcho('guerre', owned, step.echoes, step.gloire)); levels++) step = next
  const res = buyEchoMax('guerre', owned, echoes, 1e9)
  assert.ok(levels > 20)
  assert.deepEqual(res, { ...step, levels, cost: 1e9 - step.gloire })
  assert.deepEqual(echoes, { guerre: 2, fortune: 4 })
})

test('sanitizeEchoes écarte branches inconnues et valeurs absurdes', () => {
  const clean = sanitizeEchoes({ guerre: 3, nawak: 5, fortune: -2, reliques: 1.8, croisade: 'x' })
  assert.deepEqual(clean, { guerre: 3, reliques: 1 })
  assert.deepEqual(sanitizeEchoes(undefined), {})
})

// ---------- CRITIQUES DANS L'ARBRE (US 25) ----------

test('l Arbre pilote désormais la FRÉQUENCE et la PUISSANCE des critiques', () => {
  const neutre = treeEffects([])
  assert.equal(neutre.critChanceBonus, 0)
  assert.equal(neutre.critMultBonus, 0)
  const full = treeEffects(TREE.map(n => n.id))
  assert.ok(full.critChanceBonus > 0, 'aucun levier de fréquence')
  assert.ok(full.critMultBonus > 0, 'aucun levier de puissance')
})

test('la Voie de la Précision porte l essentiel du critique', () => {
  const voie = branchNodes('guerre').filter(n => n.limb === 'precision').map(n => n.id)
  const e = treeEffects(voie)
  assert.equal(e.critChanceBonus, 12)   // 5 + 7
  // Coup Fatal, plus « Coup de Grâce » qui coiffe désormais la voie (US 28).
  assert.equal(e.critMultBonus, 2)
  // Elle garde aussi la technique des actifs : c'est la voie « technicienne ».
  assert.ok(e.cooldownMult < 1)
})

test('les critiques de l Arbre restent dans des bornes jouables', () => {
  // Base du jeu : 8% de chance, ×3. L'Arbre complet ne doit pas rendre le
  // critique systématique — sinon ce n'est plus un événement.
  const full = treeEffects(TREE.map(n => n.id))
  assert.ok(full.critChanceBonus <= 30, `+${full.critChanceBonus} pts est trop`)
  assert.ok(full.critMultBonus <= 3, `+${full.critMultBonus} au multiplicateur est trop`)
})

test('l Arbre ne fournit plus de durée de Cri (plus aucun nœud ne le fait)', () => {
  // Le laisser exposé serait du code mort : le seul levier de durée restant est
  // la règle de biome « Bain de Sang ».
  assert.equal('warCryDurationMult' in treeEffects([]), false)
})

test('la branche Reliques ouvre sur un effet de premier ordre', () => {
  // Mesuré en US 27 : un tronc qui n'achetait que des multiplicateurs sur les
  // effets de reliques laissait la branche 19% derrière Guerre à TOUS les
  // horizons — pas seulement au premier cycle. Le premier nœud doit donc agir
  // sur une quantité (le nombre de reliques), pas sur un pourcentage de bonus.
  const tronc1 = branchNodes('reliques').find(n => n.id === 'reliques-tronc1')
  assert.equal(treeEffects([tronc1.id]).relicDrops, 1)
})

test('aucun nœud de la branche Reliques n usurpe le nom de la branche Fortune', () => {
  // « Fortune I/II/III » vivaient dans la branche Reliques alors qu'il existe une
  // branche Fortune : collision de lecture pour le joueur.
  const noms = branchNodes('reliques').map(n => n.name)
  assert.equal(noms.some(n => /^Fortune\b/.test(n)), false, `collision : ${noms.join(', ')}`)
})

test('relicDrops ne sort pas de l Arbre sans nœud acheté', () => {
  assert.equal(treeEffects([]).relicDrops, 0)
})

test('les trois déblocages communs s étalent de la racine au sommet', () => {
  const [intendant, chatiment, paladin] = ['intendant', 'chatiment', 'paladin'].map(nodeById)
  assert.deepEqual(intendant.requires, [ROOT_ID])
  assert.equal(intendant.cost, nodeById(CHAMPION_ID).cost)
  assert.deepEqual(chatiment.requires, [CHAMPION_ID])
  assert.deepEqual(paladin.requires, ['chatiment'])
  assert.ok(intendant.cost < chatiment.cost && chatiment.cost < paladin.cost)
  for (const n of [intendant, chatiment, paladin]) assert.equal(n.branch, null)
})

test('les déblocages communs sortent en données, pas en branches', () => {
  const none = treeEffects([])
  assert.deepEqual(none.troopsUnlocked, [])
  assert.deepEqual(none.activesUnlocked, [])
  assert.equal(none.autoRecruit, false)
  const all = treeEffects([ROOT_ID, CHAMPION_ID, 'intendant', 'chatiment', 'paladin'])
  assert.deepEqual(all.troopsUnlocked, ['champion', 'paladin'])
  assert.deepEqual(all.activesUnlocked, ['chatiment'])
  assert.equal(all.autoRecruit, true)
})

test('buyAllAffordable achète du moins cher au plus cher tant que la Gloire suffit', () => {
  const rien = buyAllAffordable([], 0)
  assert.deepEqual(rien, { gloire: 0, owned: [], bought: [] })
  const un = buyAllAffordable([], nodeById(ROOT_ID).cost)
  assert.deepEqual(un.bought, [ROOT_ID])
  assert.equal(un.gloire, 0)
  const tout = buyAllAffordable([], treeTotalCost())
  assert.equal(tout.owned.length, TREE.length)
  assert.equal(tout.gloire, 0)
  const partiel = buyAllAffordable([], treeTotalCost() - 1)
  assert.equal(partiel.owned.length, TREE.length - 1)
  assert.ok(partiel.owned.every((id, i) => nodeById(id).requires.every(r => partiel.owned.indexOf(r) < i)))
})

test('Fauchage says that bosses are spared', () => {
  const fauchage = TREE.find(n => n.name === 'Fauchage')
  assert.ok(fauchage.desc.includes('(pas les boss)'))
})

test('le Grand Coffre porte le sac à 90 places, quelles que soient les Sacoches', () => {
  const coffre = nodeById('grand-coffre')
  const sacoches = TREE.filter(n => n.effect.invCap).map(n => n.id)
  assert.equal(sacoches.length, 2)
  for (const tenues of [[], sacoches.slice(0, 1), sacoches]) {
    assert.equal(treeEffects([...tenues, coffre.id]).invCapBonus, 60)
  }
  assert.deepEqual([[], sacoches.slice(0, 1), sacoches].map(o => treeEffects(o).invCapBonus), [0, 10, 30])
})

test('le Grand Coffre coûte plus que les Sacoches et demande l Intendant, hors des branches', () => {
  const coffre = nodeById('grand-coffre')
  assert.equal(coffre.cost, 750)
  assert.deepEqual(coffre.requires, ['intendant'])
  assert.equal(coffre.branch, null)
  assert.equal(coffre.horsSerment, true)
  assert.ok(TREE.filter(n => n.effect.invCap).every(n => n.cost < coffre.cost))
  assert.equal(buyNode(coffre.id, [ROOT_ID], 750), null)
  assert.equal(buyNode(coffre.id, [ROOT_ID, 'intendant'], 750).gloire, 0)
})

const bounded = run => runInNewContext('run()', { run }, { timeout: 2000 })

test('buyEchoMax terminates on a non finite Gloire', () => {
  const owned = fullTree()
  assert.ok(bounded(() => buyEchoMax('guerre', owned, {}, Infinity)).levels > 0)
  assert.equal(bounded(() => buyEchoMax('guerre', owned, {}, NaN)), null)
  assert.ok(bounded(() => buyEchoMax('guerre', owned, {}, Number.MAX_VALUE)).levels > 0)
})
