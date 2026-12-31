import test from 'node:test'
import assert from 'node:assert/strict'
import {
  TELEGRAPHS, TELEGRAPH_IDS, TELEGRAPH_THRESHOLDS, TELEGRAPH_TICKS,
  BREACH_DMG_MULT, BREACH_TICKS, WORST_CASE_DMG_FLOOR,
  telegraphsFor, isCountered, issueAnnonce, bossDebuffs, telegraphById,
  mobTelegraph, annonceGelee, tellOf,
} from './boss.js'
import { ACTIVES, ACTIVE_IDS, isActiveUnlocked } from './actives.js'
import { averageHit } from './combat.js'

test('chaque annonce est présentable et nomme un actif qui existe vraiment', () => {
  for (const id of TELEGRAPH_IDS) {
    const t = TELEGRAPHS[id]
    assert.ok(t.name, `${id} sans nom`)
    assert.ok(t.sprite, `${id} sans emoji`)
    assert.ok(t.tell, `${id} sans texte d'annonce`)
    assert.ok(ACTIVE_IDS.includes(t.counter), `${id} pointe vers un actif inconnu : ${t.counter}`)
    assert.ok(Object.keys(t.malus).length > 0, `${id} sans conséquence`)
  }
})

test('les actifs de zone ont chacun exactement une annonce à contrer', () => {
  // C'est ce qui donne enfin un rôle distinct à chaque actif : sans bijection,
  // un actif resterait sans emploi et un autre servirait deux fois.
  const counters = TELEGRAPH_IDS.map(id => TELEGRAPHS[id].counter)
  assert.equal(new Set(counters).size, counters.length, `doublon : ${counters.join(', ')}`)
  const zoneActives = ACTIVES.filter(a => !a.requiresMeta).map(a => a.id)
  assert.deepEqual([...counters].sort(), zoneActives.sort())
})

test('la fenêtre de réaction laisse le temps de voir et d appuyer', () => {
  // 4 ticks à 800 ms ≈ 3,2 s. En dessous de 2 s on exige des réflexes, ce qui
  // contredit le genre et exclut un enfant de 5 ans.
  assert.ok(TELEGRAPH_TICKS * 0.8 >= 2, `${TELEGRAPH_TICKS} ticks, trop court`)
  assert.ok(TELEGRAPH_TICKS * 0.8 <= 6, 'si long que rater devient impossible')
})

test('les annonces d un boss sont DÉTERMINISTES et toutes distinctes', () => {
  // Un joueur doit pouvoir apprendre un boss, pas subir un tirage.
  assert.deepEqual(telegraphsFor(3, 9), telegraphsFor(3, 9))
  for (const zone of [1, 2, 3, 4, 5, 12, 37]) {
    const t = telegraphsFor(zone, 9)
    assert.equal(t.length, TELEGRAPH_THRESHOLDS.length)
    assert.equal(new Set(t).size, t.length, `zone ${zone} répète une annonce : ${t.join(', ')}`)
  }
})

test('des zones voisines ne proposent pas la même série', () => {
  assert.notDeepEqual(telegraphsFor(1, 9), telegraphsFor(2, 9))
})

test('un boss n annonce JAMAIS ce que le joueur ne peut pas encore contrer', () => {
  // Trouvé au navigateur : en zone 3 le boss annonçait Rapine, dont le contre
  // (Ferveur) n'ouvre qu'en zone 4. Une punition sans parade possible.
  for (let zonesUnlocked = 1; zonesUnlocked <= 6; zonesUnlocked++) {
    for (const id of telegraphsFor(zonesUnlocked, zonesUnlocked)) {
      assert.ok(isActiveUnlocked(TELEGRAPHS[id].counter, zonesUnlocked),
        `zone ${zonesUnlocked} annonce ${id}, contré par ${TELEGRAPHS[id].counter} qui est verrouillé`)
    }
  }
})

test('la scène s enrichit au rythme des actifs débloqués', () => {
  assert.equal(telegraphsFor(1, 1).length, 1, 'zone 1 : un seul actif, donc une seule annonce')
  assert.equal(telegraphsFor(1, 2).length, 2)
  assert.ok(telegraphsFor(1, 4).length >= 3)
})

test('contrer, c est avoir le bon actif ACTIF — anticiper compte', () => {
  const actif = { percee: { active: true } }
  assert.ok(isCountered('carapace', actif), 'Percée doit contrer la Carapace')
  assert.equal(isCountered('fureur', actif), false, 'le mauvais actif ne contre rien')
  assert.equal(isCountered('carapace', {}), false)
  assert.equal(isCountered('carapace', { percee: { active: false } }), false)
  assert.equal(isCountered('inconnu', actif), false)
})

test('un contre réussi ouvre une faille qui vaut la peine', () => {
  // Sans bonus, contrer ne serait qu'« éviter d'être puni » — pas une récompense.
  assert.ok(BREACH_DMG_MULT > 1.3, 'la faille doit se sentir')
  assert.ok(BREACH_TICKS >= 3)
})

test('les malus se cumulent selon le contrat du projet', () => {
  const rien = bossDebuffs([])
  assert.deepEqual(rien, { armorPts: 0, dmgTakenMult: 1, goldMult: 1, critMult: 1 })
  const deux = bossDebuffs(['carapace', 'fureur'])
  assert.equal(deux.armorPts, 35)
  assert.equal(deux.dmgTakenMult.toFixed(4), (0.65).toFixed(4))
  // 0,35 et pas 0 : à chance de critique saturée, les dégâts restants tendent
  // exactement vers ce facteur, et il doit franchir le plancher une fois
  // combiné à la Fureur (0,35 × 0,65 = 22,8% > 20%).
  assert.equal(bossDebuffs(['voile']).critMult, 0.35)
  assert.equal(bossDebuffs(['rapine']).goldMult, 0.5)
})

test('tout rater ralentit fort mais ne bloque JAMAIS', () => {
  // L'invariant qui autorise cette tactique dans un idle : rater coûte du temps
  // et du butin, jamais la partie. Un boss qui deviendrait infranchissable
  // réintroduirait la défaite par la porte de service.
  for (const zone of [1, 2, 3, 4, 5, 9]) {
    const pire = bossDebuffs(telegraphsFor(zone, 9))
    assert.ok(pire.dmgTakenMult >= WORST_CASE_DMG_FLOOR,
      `zone ${zone} : les dégâts tombent à ×${pire.dmgTakenMult}`)
    assert.ok(pire.dmgTakenMult > 0, 'des dégâts nuls seraient un soft-lock')
    assert.ok(pire.goldMult > 0, 'zéro or serait une punition sèche')
    assert.ok(pire.armorPts < 100, 'une armure de 100% est une invulnérabilité')
  }
})

test('telegraphById répond sur le catalogue et rien d autre', () => {
  assert.equal(telegraphById('carapace').counter, 'percee')
  assert.equal(telegraphById('nope'), null)
})

// --- Le plancher, vérifié de bout en bout (US 45) ---

test('rater les trois annonces coûte cher, mais laisse le boss tuable', () => {
  // L'ancien test ne regardait que dmgTakenMult — or le Voile n'y touche pas :
  // il annulait le multiplicateur de critique, ce qui à chance saturée faisait
  // tomber les dégâts à 1 par tick. On vérifie donc les DÉGÂTS, pas un facteur.
  const d = bossDebuffs(TELEGRAPH_IDS)
  const coup = (deb) => averageHit({
    heroDps: 10000, armorPct: 60, critChancePct: 165,
    critMult: 8, critMultFactor: deb.critMult,
  }) * deb.dmgTakenMult
  const contre = coup({ critMult: 1, dmgTakenMult: 1 })
  const rate = coup(d)
  assert.ok(rate >= contre * WORST_CASE_DMG_FLOOR,
    `${(rate / contre * 100).toFixed(1)}% des dégâts, plancher ${WORST_CASE_DMG_FLOOR * 100}%`)
})

test('et ça reste vrai quelle que soit la chance de critique', () => {
  const d = bossDebuffs(TELEGRAPH_IDS)
  for (const pts of [8, 51, 91, 165, 201]) {
    const base = { heroDps: 10000, armorPct: 60, critChancePct: pts }
    const contre = averageHit({ ...base, critMult: 8 })
    const rate = averageHit({ ...base, critMult: 8, critMultFactor: d.critMult }) * d.dmgTakenMult
    assert.ok(rate >= contre * WORST_CASE_DMG_FLOOR,
      `${pts} pts → ${(rate / contre * 100).toFixed(1)}%`)
  }
})

test('sans sursis, une annonce se juge au sixième battement', () => {
  assert.equal(issueAnnonce({ ticksLeft: 1, paree: true }), 'attend')
  assert.equal(issueAnnonce({ ticksLeft: 0, paree: true }), 'faille')
  assert.equal(issueAnnonce({ ticksLeft: 0, paree: false }), 'manquee')
})

test('le sursis laisse deux battements de plus, et la faille s ouvre dès que la parade est là', () => {
  const issues = paree => [1, 0, -1, -2].map(ticksLeft => issueAnnonce({ ticksLeft, paree, sursis: 2 }))
  assert.deepEqual(issues(false), ['attend', 'attend', 'attend', 'manquee'])
  assert.deepEqual(issues(true), ['attend', 'faille', 'faille', 'faille'])
})

test('an ordinary enemy only announces an attack that can be parried', () => {
  const none = Object.fromEntries(ACTIVE_IDS.map(id => [id, { ready: false, active: false }]))
  assert.equal(mobTelegraph({ activeState: none }), null)
  assert.equal(mobTelegraph({ activeState: { ...none, rage: { ready: true } } }), 'voile')
  assert.equal(mobTelegraph({ activeState: { ...none, rage: { ready: false, active: true } } }), 'voile')
  for (let wave = 1; wave <= 8; wave++) {
    const id = mobTelegraph({ wave, zonesUnlocked: 1 })
    assert.ok(id === null || isActiveUnlocked(TELEGRAPHS[id].counter, 1))
  }
})

test('the Judgment freezes unwatched ticks, and only ordinary enemies wait for an open window', () => {
  const jugement = { ticks: 10 }
  assert.equal(annonceGelee({ jugement, isBoss: true, regarde: false, occupe: false }), true)
  assert.equal(annonceGelee({ jugement, isBoss: false, regarde: false, occupe: false }), true)
  assert.equal(annonceGelee({ jugement: null, isBoss: true, regarde: false, occupe: false }), false)
  assert.equal(annonceGelee({ jugement, isBoss: false, regarde: true, occupe: true }), true)
  assert.equal(annonceGelee({ jugement, isBoss: true, regarde: true, occupe: true }), false)
  assert.equal(annonceGelee({ jugement, isBoss: false, regarde: true, occupe: false }), false)
})

test('a missed announcement from an ordinary enemy weighs half', () => {
  const half = bossDebuffs(['carapace', 'fureur', 'voile', 'rapine'], 0.5)
  assert.equal(half.armorPts, 18)
  assert.equal(Math.round(half.dmgTakenMult * 1000), 825)
  assert.equal(Math.round(half.critMult * 1000), 675)
  assert.equal(half.goldMult, 0.75)
})

test('an ordinary enemy is named as such in what it announces', () => {
  for (const id of TELEGRAPH_IDS) {
    assert.equal(tellOf(id), TELEGRAPHS[id].tell)
    assert.ok(!tellOf(id, true).includes('boss'))
  }
})
