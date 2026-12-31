import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  MILESTONES, MILESTONE_MULT, milestoneMult, nextMilestone,
  TRAINING, RANK_LEVELS, RANK_ROLE_MULT, trainingPrice, levelOf, totalLevels, rankAt, rankOf, nextRankLevel,
  trainTroop, trainTroopMax, trainingMult, trainingMultAt, troopDmgMult, roleUpgradeMult, sanitizeTroopUpgrades,
  trainingFromOldLines, migrateTroopUpgrades, doctrinesFromOldLines, sanitizeDoctrines, LEGEND_LEVEL, starsAt,
} from './upgrades.js'

const TROOPS = ['paysan', 'soldat', 'chevalier', 'champion']

test('les paliers doublent le dps à chaque seuil franchi', () => {
  assert.equal(milestoneMult(0), 1)
  assert.equal(milestoneMult(24), 1)
  assert.equal(milestoneMult(25), 2)
  assert.equal(milestoneMult(99), 2)
  assert.equal(milestoneMult(100), 4)
  assert.equal(milestoneMult(400), 8)
  // Au-delà du dernier seuil, plus de gain automatique : la suite s'achète.
  assert.equal(milestoneMult(10000), 8)
})

test('les seuils sont strictement croissants', () => {
  for (let i = 1; i < MILESTONES.length; i++) {
    assert.ok(MILESTONES[i] > MILESTONES[i - 1])
  }
  assert.ok(MILESTONE_MULT > 1)
})

test('nextMilestone annonce le prochain palier, puis null', () => {
  assert.equal(nextMilestone(0), 25)
  assert.equal(nextMilestone(25), 100)
  assert.equal(nextMilestone(399), 400)
  assert.equal(nextMilestone(400), null)
})

test('les rangs tombent à intervalle régulier et le dernier clôt l entraînement', () => {
  assert.deepEqual(RANK_LEVELS, [4, 8, 12])
  assert.equal(RANK_LEVELS.at(-1), TRAINING.maxLevel)
  assert.deepEqual([0, 3, 4, 7, 8, 11, 12].map(rankAt), [0, 0, 1, 1, 2, 2, 3])
  assert.deepEqual([0, 3, 4, 11, 12].map(nextRankLevel), [4, 4, 8, 12, null])
  assert.equal(rankOf({ paysan: 9 }, 'paysan'), 2)
  assert.equal(rankOf({}, 'paysan'), 0)
})

test('le prix grimpe à chaque niveau et dépend de la troupe', () => {
  assert.equal(trainingPrice(0, 10), 1500)
  assert.equal(trainingPrice(0, 1000), 150000)
  for (let l = 1; l < TRAINING.maxLevel; l++) {
    assert.ok(trainingPrice(l, 10) > 2 * trainingPrice(l - 1, 10), `niveau ${l}`)
  }
  assert.equal(trainingPrice(TRAINING.maxLevel, 10), null)
})

test('entraîner débite l or, monte d un niveau et ne mute rien', () => {
  const before = { soldat: 2 }
  const res = trainTroop(before, 'paysan', 2000, 10)
  assert.deepEqual(res, { gold: 500, troopUpgrades: { soldat: 2, paysan: 1 }, evolved: null })
  assert.deepEqual(before, { soldat: 2 })
  assert.equal(totalLevels(res.troopUpgrades), 3)
})

test('entraîner annonce le rang atteint, et seulement au jalon', () => {
  const evolved = Array.from({ length: TRAINING.maxLevel }, (_, l) => trainTroop({ paysan: l }, 'paysan', 1e15, 10).evolved)
  assert.deepEqual(evolved, [null, null, null, 1, null, null, null, 2, null, null, null, 3])
})

test('entraîner est refusé sans or, ou au sommet', () => {
  assert.equal(trainTroop({}, 'paysan', 1499, 10), null)
  assert.equal(trainTroop({ paysan: TRAINING.maxLevel }, 'paysan', 1e15, 10), null)
})

test('chaque niveau renforce, et le niveau qui fait évoluer renforce davantage', () => {
  for (let l = 1; l <= TRAINING.maxLevel; l++) {
    const step = trainingMultAt(l) / trainingMultAt(l - 1)
    const expected = RANK_LEVELS.includes(l) ? TRAINING.rankMult : TRAINING.mult
    assert.ok(Math.abs(step - expected) < 1e-9, `niveau ${l} : ×${step}`)
  }
  assert.ok(TRAINING.rankMult > TRAINING.mult)
})

test('la force combine paliers de recrues et entraînement, pour cette troupe seulement', () => {
  const up = { paysan: 3 }
  assert.equal(troopDmgMult(up, 'paysan', 25), 2 * TRAINING.mult ** 3)
  assert.equal(troopDmgMult(up, 'soldat', 25), 2)
  assert.equal(roleUpgradeMult({ paysan: 12 }, 'paysan'), RANK_ROLE_MULT ** 3)
  assert.equal(roleUpgradeMult({ paysan: 12 }, 'soldat'), 1)
})

test('le gain maximal par troupe reste borné et connu', () => {
  const mult = troopDmgMult({ paysan: TRAINING.maxLevel }, 'paysan', 999)
  assert.ok(mult > 100 && mult < 200, `×${mult}`)
})

test('sanitize écarte troupes inconnues et valeurs absurdes, et borne au sommet', () => {
  const raw = { paysan: 3.7, inconnu: 2, soldat: 99, chevalier: 'douze', champion: { doctrine: 2 } }
  assert.deepEqual(sanitizeTroopUpgrades(raw, TROOPS), { paysan: 3, soldat: LEGEND_LEVEL })
  assert.deepEqual(sanitizeTroopUpgrades({ paysan: -1 }, TROOPS), {})
  assert.deepEqual(sanitizeTroopUpgrades(undefined, TROOPS), {})
})

const oldLines = []
for (let entrainement = 0; entrainement <= 5; entrainement++) {
  for (let equipement = 0; equipement <= 5; equipement++) {
    for (let doctrine = 0; doctrine <= 3; doctrine++) oldLines.push({ entrainement, equipement, doctrine })
  }
}

test('aucune ancienne combinaison ne perd de force, de rang ni de rôle en migrant', () => {
  for (const lines of oldLines) {
    const up = { paysan: trainingFromOldLines(lines) }
    const old = 1.3 ** lines.entrainement * 1.4 ** lines.equipement
    assert.ok(trainingMult(up, 'paysan') >= old - 1e-9, JSON.stringify(lines))
    assert.ok(rankOf(up, 'paysan') >= lines.doctrine, JSON.stringify(lines))
    assert.ok(roleUpgradeMult(up, 'paysan', doctrinesFromOldLines({ paysan: lines })) >= 1.5 ** lines.doctrine - 1e-9, JSON.stringify(lines))
  }
})

test('une Doctrine héritée laisse chaque évolution suivante rapporter le même gain', () => {
  const inherited = { paysan: 1 }
  const at = level => roleUpgradeMult({ paysan: level }, 'paysan', inherited)
  assert.ok(Math.abs(at(4) - 1.5) < 1e-9)
  assert.ok(Math.abs(at(8) / at(4) - RANK_ROLE_MULT) < 1e-9)
  assert.equal(roleUpgradeMult({ soldat: 4 }, 'soldat', inherited), RANK_ROLE_MULT)
})

test('sanitizeDoctrines borne et écarte ce qui n est pas une Doctrine', () => {
  assert.deepEqual(sanitizeDoctrines({ paysan: 9, soldat: -1, inconnu: 2, champion: 'x' }, TROOPS), { paysan: 3 })
  assert.deepEqual(sanitizeDoctrines(undefined, TROOPS), {})
})

test('la migration donne le plus petit niveau qui suffit', () => {
  for (const lines of oldLines) {
    const level = trainingFromOldLines(lines)
    if (level === 0) continue
    const old = 1.3 ** lines.entrainement * 1.4 ** lines.equipement
    const less = { paysan: level - 1 }
    assert.ok(trainingMult(less, 'paysan') < old || rankOf(less, 'paysan') < lines.doctrine, JSON.stringify(lines))
  }
})

test('la migration laisse passer un entraînement déjà converti et les saves vides', () => {
  assert.deepEqual(migrateTroopUpgrades({ paysan: 7, soldat: { equipement: 5, entrainement: 5, doctrine: 3 } }), { paysan: 7, soldat: 12 })
  assert.deepEqual(migrateTroopUpgrades(undefined), {})
  assert.equal(trainingFromOldLines(null), 0)
  assert.equal(trainingFromOldLines({ banniere: 3, pillage: 2, doctrine: 1.7 }), 4)
})

const oneByOne = (start, gold) => {
  let state = { troopUpgrades: start, gold }
  for (let next; (next = trainTroop(state.troopUpgrades, 'paysan', state.gold, 10));) state = next
  return state
}

test('entraîner au max est refusé quand pas un niveau n est payable, ou au sommet', () => {
  assert.equal(trainTroopMax({}, 'paysan', 1499, 10), null)
  assert.equal(trainTroopMax({ paysan: TRAINING.maxLevel }, 'paysan', 1e15, 10), null)
})

test('entraîner au max s arrête exactement là où l or manque', () => {
  const before = { soldat: 2 }
  assert.deepEqual(trainTroopMax(before, 'paysan', 4650, 10),
    { gold: 0, troopUpgrades: { soldat: 2, paysan: 2 }, levels: 2, cost: 4650, evolved: null })
  assert.equal(trainTroopMax(before, 'paysan', 4649, 10).levels, 1)
  assert.deepEqual(before, { soldat: 2 })
})

test('entraîner au max ne dépasse jamais le sommet et annonce le plus haut rang atteint', () => {
  const res = trainTroopMax({ paysan: 3 }, 'paysan', 1e15, 10)
  assert.equal(res.troopUpgrades.paysan, TRAINING.maxLevel)
  assert.equal(res.levels, TRAINING.maxLevel - 3)
  assert.equal(res.evolved, 3)
  assert.equal(trainTroopMax({}, 'paysan', 60000, 10).evolved, 1)
})

test('entraîner au max coûte la somme des niveaux et revient à entraîner un par un', () => {
  for (const gold of [1500, 4650, 25156, 1234567.8, 1e15]) {
    for (const level of [0, 3, 7, 11]) {
      const res = trainTroopMax({ paysan: level }, 'paysan', gold, 10)
      const loop = oneByOne({ paysan: level }, gold)
      if (!res) {
        assert.equal(loop.gold, gold)
        continue
      }
      assert.deepEqual(res.troopUpgrades, loop.troopUpgrades)
      assert.equal(res.gold, loop.gold)
      const prices = Array.from({ length: res.levels }, (_, i) => trainingPrice(level + i, 10))
      assert.equal(res.cost, prices.reduce((sum, p) => sum + p, 0))
    }
  }
})

test('the legendary levels stay closed unless the cap opens them', () => {
  assert.equal(trainingPrice(12, 10), null)
  assert.equal(trainTroop({ paysan: 12 }, 'paysan', 1e15, 10), null)
  assert.equal(trainTroopMax({ paysan: 12 }, 'paysan', 1e15, 10), null)
  assert.equal(trainTroopMax({}, 'paysan', 1e15, 10).troopUpgrades.paysan, 12)
})

test('levels 13 to 16 follow the same price and damage curves, the sixteenth as a star step', () => {
  assert.equal(LEGEND_LEVEL, 16)
  for (let level = 12; level < LEGEND_LEVEL; level++) {
    assert.equal(trainingPrice(level, 10, LEGEND_LEVEL), Math.floor(1500 * TRAINING.costGrowth ** level))
    const step = trainingMultAt(level + 1) / trainingMultAt(level)
    assert.ok(Math.abs(step - (level + 1 === LEGEND_LEVEL ? TRAINING.rankMult : TRAINING.mult)) < 1e-9, `level ${level + 1}`)
  }
  assert.equal(trainingPrice(LEGEND_LEVEL, 10, LEGEND_LEVEL), null)
  assert.deepEqual([12, 15, 16].map(starsAt), [3, 3, 4])
  assert.equal(rankOf({ paysan: 16 }, 'paysan'), 3)
})

test('the sixteenth level is the only new evolution, and Max goes up to it', () => {
  const evolved = [13, 14, 15, 16].map(to => trainTroop({ paysan: to - 1 }, 'paysan', 1e15, 10, LEGEND_LEVEL).evolved)
  assert.deepEqual(evolved, [null, null, null, 4])
  const res = trainTroopMax({ paysan: 12 }, 'paysan', 1e15, 10, LEGEND_LEVEL)
  assert.equal(res.levels, 4)
  assert.equal(res.evolved, 4)
  assert.equal(res.cost, [12, 13, 14, 15].reduce((sum, l) => sum + trainingPrice(l, 10, LEGEND_LEVEL), 0))
})
