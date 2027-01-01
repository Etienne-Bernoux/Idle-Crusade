import { test } from 'node:test'
import assert from 'node:assert/strict'
import { serialize, parseSave, parseImport, exportSave, savedMobIdx, savedEnemyHp, SAVE_VERSION } from './save.js'

test('serialize ne garde que les primitifs durables + version', () => {
  const out = serialize({
    gold: 42, counts: { paysan: 3 }, currentZone: 2, zonesUnlocked: 2,
    // transients qui ne doivent PAS être sérialisés :
    enemy: { hpMax: 999 }, pops: [1, 2], isFlashing: true, lastTickAt: 123,
  })
  assert.deepEqual(Object.keys(out).sort(), [
    'achievements', 'activesCast', 'autoRecruitOn', 'biome', 'biomesSeen', 'bossCrushed', 'bossFired', 'bossJudged', 'bossKills', 'bossMissed',
    'bossPending', 'bossTicksLeft', 'buyMode', 'compagnonnages', 'conseil', 'cooldowns', 'counts', 'critCount', 'currentZone', 'deepestEver', 'deepestNoTree', 'departAchete', 'departChoisi', 'dragonAchete', 'dragonBoss', 'dragonCavalier', 'dragonEcailles', 'dragonNiveau', 'echoes', 'elan', 'enemyHp', 'enemyName', 'equipped', 'exploits', 'forgeCount',
    'frappeNiveau', 'fuseCount', 'gloire', 'gold', 'goldTotal', 'golden', 'horde', 'inventory', 'legendBiomes', 'legendTroops', 'legendaryFound', 'legendeCount',
    'legendeDeepest', 'legendePoints', 'mobIdx', 'neantCrusades', 'nextReliqueUid', 'oiseauGarde', 'oldDoctrines',
    'pantheon', 'pantheonRespecUsed', 'prestigeCount', 'repos', 'runDepart', 'sacre', 'savedAt', 'sceaux', 'serment', 'tir', 'treeNodes', 'troopUpgrades',
    'vein', 'version', 'voeu', 'voie', 'wave', 'wavesCleared', 'wavesTotal', 'zonesBattues', 'zonesCleared', 'zonesForcees', 'zonesUnlocked',
  ])
  assert.equal(out.version, SAVE_VERSION)
  assert.equal(out.gold, 42)
  assert.equal(out.currentZone, 2)
})

test('a golden enemy and a vein in progress survive a reload', () => {
  const back = parseSave(JSON.stringify(serialize({ golden: true, vein: 1 })))
  assert.equal(back.golden, true)
  assert.equal(back.vein, 1)
  assert.equal(parseImport(exportSave({ gold: 1, vein: 'x' })).ok, false)
})

test('serialize applique des défauts pour les champs absents (forward-compat)', () => {
  const out = serialize({ gold: 5 })
  assert.equal(out.gold, 5)
  assert.equal(out.wave, 1)
  assert.equal(out.zonesUnlocked, 1)
  assert.deepEqual(out.inventory, [])
  assert.deepEqual(out.equipped, { arme: null, armure: null, banniere: null, amulette: null })
  assert.equal(out.nextReliqueUid, 0)
  assert.equal(out.tir, null)
  assert.equal(out.oiseauGarde, null)
  assert.equal(out.zonesCleared, 0)
  assert.equal(out.gloire, 0)
  assert.deepEqual(out.treeNodes, [])
  assert.deepEqual(out.echoes, {})
  assert.equal(out.biome, 'croisade')
  assert.equal(out.deepestEver, 0)
  assert.deepEqual(out.troopUpgrades, {})
  assert.equal(out.prestigeCount, 0)
  assert.equal(out.buyMode, 'x1')
  assert.equal(out.wavesCleared, 0)
})

test('serialize : une save V2 (sans champs de prestige) reste chargeable', () => {
  const v2 = { gold: 900, counts: { paysan: 12 }, currentZone: 5, wave: 3, zonesUnlocked: 5 }
  const out = serialize(v2)
  assert.equal(out.gold, 900)
  assert.equal(out.gloire, 0)
  assert.equal(out.prestigeCount, 0)
  assert.equal(out.zonesCleared, 0)
})

test('parseSave : clé absente (null) → null', () => {
  assert.equal(parseSave(null), null)
})

test('parseSave : JSON corrompu → null (pas de throw)', () => {
  assert.equal(parseSave('not json {{'), null)
})

test('parseSave : valeur non-objet → null', () => {
  assert.equal(parseSave('42'), null)
  assert.equal(parseSave('"abc"'), null)
})

test('parseSave : JSON valide → objet', () => {
  const data = parseSave('{"version":1,"gold":7,"currentZone":2}')
  assert.equal(data.gold, 7)
  assert.equal(data.currentZone, 2)
})

test('round-trip serialize → JSON → parseSave', () => {
  const raw = JSON.stringify(serialize({ gold: 100, counts: { paysan: 9 }, currentZone: 2, zonesUnlocked: 2 }))
  const back = parseSave(raw)
  assert.equal(back.gold, 100)
  assert.equal(back.counts.paysan, 9)
  assert.equal(back.version, SAVE_VERSION)
})

test('migration v1 : l ancienne Forge devient de la Gloire à re-dépenser', () => {
  const v1 = JSON.stringify({
    version: 1, gold: 100, counts: { paysan: 2 }, currentZone: 2, wave: 3, zonesUnlocked: 2,
    gloire: 7, metaLevels: { fureur: 2, butin: 1 }, prestigeCount: 1,
  })
  const out = parseSave(v1)
  assert.equal(out.version, SAVE_VERSION)
  assert.deepEqual(out.treeNodes, [])
  assert.equal(out.gloire, 37)          // 7 + (5+20) + 5 remboursés
  assert.equal(out.metaLevels, undefined)
  assert.equal(out.gold, 100)           // le reste du run est intact
})

test('migration v1 : un Champion débloqué survit à la migration', () => {
  const v1 = JSON.stringify({ version: 1, gloire: 0, metaLevels: { champion: 1 } })
  const out = parseSave(v1)
  assert.ok(out.treeNodes.includes('champion'), 'le Serment doit être accordé')
  // Depuis l'US 28 le Champion pend à la racine : deux nœuds suffisent, là où
  // il fallait offrir les douze de la branche Guerre.
  assert.equal(out.treeNodes.length, 2)
})

test('une save v2 voit son arbre remboursé (la topologie a changé en v3)', () => {
  const v2 = JSON.stringify({ version: 2, gold: 5, treeNodes: ['guerre-1'], gloire: 3 })
  const out = parseSave(v2)
  assert.equal(out.version, SAVE_VERSION)
  assert.deepEqual(out.treeNodes, [])
  assert.equal(out.gloire, 3 + 5, 'le nœud de palier 1 valait 5')
})

test('une save v3 est remboursée de ce que la refonte a supprimé', () => {
  // L'Arbre ne reconverge plus : clés de branche, apex de branche et couronne
  // n'existent plus. Politique inchangée depuis v1 — on rembourse, le joueur
  // replace, plutôt que d'inventer une équivalence qui trahirait son intention.
  const v3 = JSON.stringify({ version: 3, gold: 5, treeNodes: ['racine', 'couronne'], gloire: 3 })
  const out = parseSave(v3)
  assert.equal(out.version, SAVE_VERSION)
  assert.deepEqual(out.treeNodes, ['racine'], 'la couronne disparaît')
  assert.ok(out.gloire > 3, 'et elle est remboursée')
  assert.equal(out.migrated, true)
})

test('une save v4 dont les nœuds existent toujours garde son arbre et sa Gloire', () => {
  const v4 = JSON.stringify({ version: 4, gold: 5, treeNodes: ['racine', 'guerre-tronc1'], gloire: 3 })
  const out = parseSave(v4)
  assert.equal(out.version, SAVE_VERSION)
  assert.deepEqual(out.treeNodes, ['racine', 'guerre-tronc1'])
  assert.equal(out.gloire, 3)
})

test('une save v4 est remboursée des quatre nœuds disparus, à leur ancien prix', () => {
  const voie = ['racine', 'guerre-tronc1', 'guerre-tronc2', 'guerre-lame1', 'guerre-lame2', 'guerre-lame3']
  const out = parseSave(JSON.stringify({ version: 4, treeNodes: [...voie, 'guerre-lame4', 'guerre-lame-apex'], gloire: 7 }))
  assert.equal(out.version, SAVE_VERSION)
  assert.deepEqual([...out.treeNodes].sort(), [...voie, 'guerre-lame-apex'].sort(), 'la clé de voûte reste acquise')
  assert.equal(out.gloire, 7 + 190)
  assert.equal(out.migrated, true)
  const complet = ['guerre-lame4', 'fortune-pillage4', 'reliques-reliquaire4', 'croisade-heritage4']
  assert.equal(parseSave(JSON.stringify({ version: 4, treeNodes: complet, gloire: 0 })).gloire, 4 * 190)
})

test('une save au format courant ne rejoue jamais le remboursement', () => {
  const premier = parseSave(JSON.stringify({ version: 4, treeNodes: ['racine', 'fortune-pillage4'], gloire: 0 }))
  const second = parseSave(JSON.stringify(serialize(premier)))
  assert.equal(second.gloire, 190)
  assert.deepEqual(second.treeNodes, ['racine'])
  assert.equal(second.migrated, undefined)
})

test('une save v3 ne garde pas un nœud dont le prérequis a sauté', () => {
  // Un nœud conservé mais devenu inatteignable serait pire qu'absent : il
  // occuperait l'arbre sans pouvoir être ni utilisé ni racheté.
  const v3 = JSON.stringify({ version: 3, treeNodes: ['guerre-lame1'], gloire: 0 })
  const out = parseSave(v3)
  assert.deepEqual(out.treeNodes, [], 'sans la racine ni le tronc, il ne tient pas')
  assert.ok(out.gloire > 0, 'et il est remboursé')
})

test('migration : le drapeau `migrated` ne fuit jamais dans la save écrite', () => {
  const migrated = parseSave(JSON.stringify({ version: 1, gloire: 0, metaLevels: { fureur: 1 } }))
  assert.equal(migrated.migrated, true, 'l appelant doit pouvoir le détecter')
  // …mais serialize() ne le reprend pas : la save réécrite est propre.
  assert.equal(serialize(migrated).migrated, undefined)
})

test('une save d avant la Légende reste jouable et repart de zéro', () => {
  // Champs additifs : la politique du projet est qu'une save antérieure se lise
  // avec des défauts, jamais qu'elle soit rejetée.
  const out = serialize({ gold: 10 })
  assert.equal(out.legendePoints, 0)
  assert.equal(out.legendeCount, 0)
  assert.equal(out.legendeDeepest, 0)
  assert.deepEqual(out.pantheon, {})
  assert.equal(out.pantheonRespecUsed, false)
})

test('the used redistribution survives a reload and the export code', () => {
  const state = { gold: 1, legendePoints: 3, pantheonRespecUsed: true }
  assert.equal(parseSave(JSON.stringify(serialize(state))).pantheonRespecUsed, true)
  assert.equal(parseImport(exportSave(state)).data.pantheonRespecUsed, true)
})

test('the chosen start is absent from an old save and starts at zone 1', () => {
  const out = serialize({ gold: 1 })
  assert.equal(out.departAchete, false)
  assert.equal(out.departChoisi, 1)
})

test('the chosen start survives a reload and the export code', () => {
  const state = { gold: 1, departAchete: true, departChoisi: 30 }
  for (const data of [parseSave(JSON.stringify(serialize(state))), parseImport(exportSave(state)).data]) {
    assert.deepEqual([data.departAchete, data.departChoisi], [true, 30])
  }
})

test('the Dragon is absent from an old save and survives a reload and the export code', () => {
  const none = serialize({ gold: 1 })
  assert.deepEqual([none.dragonAchete, none.dragonBoss, none.dragonEcailles], [false, undefined, 0])
  const state = { gold: 1, dragonAchete: true, dragonBoss: 27, dragonEcailles: 41 }
  for (const data of [parseSave(JSON.stringify(serialize(state))), parseImport(exportSave(state)).data]) {
    assert.deepEqual([data.dragonAchete, data.dragonBoss, data.dragonEcailles], [true, 27, 41])
  }
})

test('the gold level of an older Dragon reaches the loader untouched', () => {
  const data = parseSave(JSON.stringify({ version: SAVE_VERSION, gold: 1, dragonAchete: true, dragonNiveau: 30 }))
  assert.deepEqual([data.dragonNiveau, data.dragonBoss], [30, undefined])
})

test('the bought biomes are absent from an old save', () => {
  assert.deepEqual(serialize({ gold: 1 }).legendBiomes, [])
  assert.deepEqual(parseSave(JSON.stringify({ version: SAVE_VERSION, gold: 1 })).legendBiomes ?? [], [])
})

test('the bought biomes survive a reload and the export code', () => {
  const state = { gold: 1, legendBiomes: ['cieux'] }
  for (const data of [parseSave(JSON.stringify(serialize(state))), parseImport(exportSave(state)).data]) {
    assert.deepEqual(data.legendBiomes, ['cieux'])
  }
})

test('the coronation is absent from an old save', () => {
  assert.equal(serialize({ gold: 1 }).sacre, false)
  assert.notEqual(parseSave(JSON.stringify({ version: SAVE_VERSION, gold: 1 })).sacre, true)
})

test('the coronation survives a reload and the export code', () => {
  const state = { gold: 1, sacre: true }
  for (const data of [parseSave(JSON.stringify(serialize(state))), parseImport(exportSave(state)).data]) {
    assert.equal(data.sacre, true)
  }
})

test('la profondeur de Légende est distincte du record permanent', () => {
  // deepestEver ne redescend jamais : s'en servir pour le gain laisserait
  // réclamer les mêmes points en boucle sans rejouer.
  const out = serialize({ deepestEver: 42, legendeDeepest: 3 })
  assert.equal(out.deepestEver, 42)
  assert.equal(out.legendeDeepest, 3)
})

test('les succès sont persistés, et une save sans eux repart vide', () => {
  assert.deepEqual(serialize({ gold: 1 }).achievements, [])
  assert.deepEqual(serialize({ achievements: ['premier-sang'] }).achievements, ['premier-sang'])
})

test('les compteurs à vie des succès sont persistés et repartent de zéro', () => {
  // Ils ne sont PAS dérivables de l'état courant : un compteur de critiques ou
  // de fusions ne se reconstitue pas depuis un instantané.
  const vide = serialize({ gold: 1 })
  for (const k of ['wavesTotal', 'critCount', 'activesCast', 'forgeCount', 'fuseCount',
    'goldTotal', 'neantCrusades', 'deepestNoTree']) {
    assert.equal(vide[k], 0, k)
  }
  assert.deepEqual(vide.biomesSeen, [])
  assert.equal(serialize({ critCount: 42 }).critCount, 42)
})

test('la Pierre de Vœu est persistée, et vide par défaut', () => {
  assert.equal(serialize({ gold: 1 }).voeu, null)
  assert.equal(serialize({ voeu: 'fer' }).voeu, 'fer')
})

test('la save est horodatée — sans ça, aucune absence n est mesurable', () => {
  const avant = Date.now()
  const out = serialize({ gold: 1 })
  assert.ok(out.savedAt >= avant, 'savedAt doit être posé à la sérialisation')
  assert.deepEqual(out.conseil, [])
  assert.equal(serialize({ savedAt: 42 }).savedAt, 42, 'un horodatage fourni est respecté')
})

test('le niveau de Frappe est persisté — sinon aiguiser dépense l or pour rien', () => {
  assert.equal(serialize({ gold: 1 }).frappeNiveau, 0)
  assert.equal(serialize({ frappeNiveau: 4 }).frappeNiveau, 4)
})

test('la voie empruntée est persistée, et neutre par défaut', () => {
  assert.equal(serialize({ gold: 1 }).voie, 'directe')
  assert.equal(serialize({ voie: 'riche' }).voie, 'riche')
})

test('les zones franchies en marche forcée survivent à un rechargement, à zéro par défaut', () => {
  const ancienne = serialize({ gold: 1 })
  assert.deepEqual([ancienne.zonesForcees, ancienne.zonesBattues], [0, 0])
  const relue = parseSave(JSON.stringify(serialize({ zonesForcees: 1, zonesBattues: 8 })))
  assert.deepEqual([relue.zonesForcees, relue.zonesBattues], [1, 8])
})

const foe = { name: 'Loup', hpMax: 100 }
const reload = (state) => parseSave(JSON.stringify(serialize(state)))

test('the damaged enemy survives a save round trip', () => {
  const data = reload({ mobIdx: 3, enemyName: 'Loup', enemyHp: 42 })
  assert.equal(savedMobIdx(data, 5), 3)
  assert.equal(savedEnemyHp(data, foe), 42)
  assert.equal(savedEnemyHp(reload({ enemyName: 'Loup', enemyHp: 100 }), foe), 100)
})

test('an old save without enemy fields resumes nothing', () => {
  const old = parseSave(JSON.stringify({ version: SAVE_VERSION, gold: 1, currentZone: 1, wave: 2 }))
  assert.equal(savedMobIdx(old, 5), null)
  assert.equal(savedEnemyHp(old, foe), null)
  assert.equal(savedEnemyHp(null, foe), null)
})

test('an unusable enemy HP is rejected', () => {
  for (const enemyHp of [0, -5, 101, NaN, Infinity, '42', null]) {
    assert.equal(savedEnemyHp({ enemyName: 'Loup', enemyHp }, foe), null, String(enemyHp))
  }
})

test('the HP of another enemy is rejected', () => {
  assert.equal(savedEnemyHp({ enemyName: 'Sanglier', enemyHp: 42 }, foe), null)
})

test('a mob index outside the rotation is rejected', () => {
  for (const mobIdx of [-1, 5, 1.5, NaN, '2', null]) {
    assert.equal(savedMobIdx({ mobIdx }, 5), null, String(mobIdx))
  }
})

test('les emplacements : la partie 1 garde la clé historique, les autres ont la leur', async () => {
  const { slotKey, sanitizeSlot, SLOT_COUNT } = await import('./save.js')
  assert.equal(SLOT_COUNT, 3)
  assert.equal(slotKey(1), 'croisade.save')
  assert.equal(slotKey(2), 'croisade.save.2')
  assert.equal(slotKey(3), 'croisade.save.3')
  for (const brut of [null, undefined, '', 'abc', 0, 4, -1, NaN]) assert.equal(sanitizeSlot(brut), 1)
  assert.equal(sanitizeSlot('2'), 2)
  assert.equal(sanitizeSlot(3.9), 3)
})

test('les Sceaux et le Serment en cours survivent à un aller-retour, code exporté compris', () => {
  const etat = { gold: 1, serment: { id: 'pelerin', cible: 14 }, sceaux: { pelerin: 13 } }
  for (const relue of [parseSave(JSON.stringify(serialize(etat))), parseImport(exportSave(etat)).data]) {
    assert.deepEqual(relue.serment, etat.serment)
    assert.deepEqual(relue.sceaux, etat.sceaux)
  }
})

test('une sauvegarde d avant les Serments se charge sans Sceau, à la même version', () => {
  const { serment, sceaux, ...ancienne } = serialize({ gold: 9 })
  const relue = parseSave(JSON.stringify(ancienne))
  assert.equal(relue.version, SAVE_VERSION)
  assert.equal(relue.sceaux, undefined)
  assert.deepEqual(serialize(relue).sceaux, {})
  assert.equal(serialize(relue).serment, null)
})

const oldSave = (troopUpgrades, extra = {}) => parseSave(JSON.stringify({ version: 5, gold: 5, treeNodes: ['racine'], troopUpgrades, ...extra }))

test('migration v5 : un début de partie garde sa force', () => {
  const out = oldSave({ paysan: { entrainement: 2 }, soldat: {} })
  assert.equal(out.version, SAVE_VERSION)
  assert.deepEqual(out.troopUpgrades, { paysan: 3, soldat: 0 })
  assert.equal(out.migrated, true)
})

test('migration v5 : un milieu de partie garde force et Doctrine', () => {
  const out = oldSave({ paysan: { entrainement: 3, equipement: 2, doctrine: 1 }, chevalier: { entrainement: 1, doctrine: 2 } })
  assert.deepEqual(out.troopUpgrades, { paysan: 7, chevalier: 8 })
})

test('migration v5 : une fin de partie arrive au sommet et ne touche à rien d autre', () => {
  const all = { entrainement: 5, equipement: 5, doctrine: 3 }
  const out = oldSave({ paysan: all, soldat: all, chevalier: all, champion: all, paladin: all },
    { gold: 9e12, counts: { paysan: 800, paladin: 30 }, treeNodes: ['racine', 'guerre-tronc1'], compagnonnages: ['milice'] })
  assert.deepEqual(out.troopUpgrades, { paysan: 12, soldat: 12, chevalier: 12, champion: 12, paladin: 12 })
  assert.deepEqual(out.oldDoctrines, { paysan: 3, soldat: 3, chevalier: 3, champion: 3, paladin: 3 })
  assert.equal(out.gold, 9e12)
  assert.deepEqual(out.counts, { paysan: 800, paladin: 30 })
  assert.deepEqual(out.treeNodes, ['racine', 'guerre-tronc1'])
  assert.deepEqual(out.compagnonnages, ['milice'])
})

test('une save déjà convertie ne rejoue pas la migration', () => {
  const second = parseSave(JSON.stringify(serialize(oldSave({ paysan: { entrainement: 5, doctrine: 1 } }))))
  assert.deepEqual(second.troopUpgrades, { paysan: 6 })
  assert.deepEqual(second.oldDoctrines, { paysan: 1 })
  assert.equal(second.migrated, undefined)
})

test('l oiseau gardé sur la bannière traverse le code d export', () => {
  const code = exportSave(serialize({ gold: 1, oiseauGarde: 'coq' }))
  assert.equal(parseImport(code).data.oiseauGarde, 'coq')
})

test('le camp : le choix survit à la sauvegarde, une sauvegarde ancienne part sans repos', () => {
  assert.deepEqual(serialize({ repos: ['chevalier'] }).repos, ['chevalier'])
  assert.deepEqual(serialize({}).repos, [])
})

test('une save de version 6 garde son sac et ses quatre reliques portées', () => {
  const inventory = [{ uid: 5, defId: 'lame_rouillee', rarity: 'rare', level: 2 }, { uid: 6, defId: 'cor_heraut', rarity: 'commun', level: 0 }]
  const equipped = {
    arme: { uid: 1, defId: 'hache_brisee', rarity: 'legendaire', level: 3 },
    armure: { uid: 2, defId: 'cotte_maille', rarity: 'commun', level: 0 },
    banniere: { uid: 3, defId: 'oriflamme', rarity: 'rare', level: 0 },
    amulette: { uid: 4, defId: 'anneau_corbeau', rarity: 'mythique', level: 1 },
  }
  const relue = parseSave(JSON.stringify({ version: 6, gold: 1, inventory, equipped }))
  assert.deepEqual(relue.inventory, inventory)
  assert.deepEqual(relue.equipped, equipped)
})

test('les huit sortes nouvelles survivent à un aller-retour, code exporté compris', () => {
  const relique = (defId, uid) => ({ uid, defId, rarity: 'rare', level: 1 })
  const inventory = ['peau_loup', 'etendard_aile', 'etendard_foudre', 'grelots_fou'].map(relique)
  const equipped = {
    arme: relique('arc_lunaire', 10), armure: relique('cape_plumes', 11),
    banniere: relique('timbales_guerre', 12), amulette: relique('pierre_foudre', 13),
  }
  const etat = { gold: 1, inventory, equipped }
  for (const relue of [parseSave(JSON.stringify(serialize(etat))), parseImport(exportSave(etat)).data]) {
    assert.deepEqual(relue.inventory, inventory)
    assert.deepEqual(relue.equipped, equipped)
  }
})

test('une mythique survit à l export et à l import, et trois légendaires restent trois', () => {
  const legendaires = [1, 2, 3].map(uid => ({ uid, defId: 'oriflamme', rarity: 'legendaire', level: 0 }))
  const portee = { uid: 4, defId: 'hache_brisee', rarity: 'mythique', level: 3, equippedAt: 1000 }
  const etat = { gold: 1, inventory: legendaires, equipped: { arme: portee, armure: null, banniere: null, amulette: null } }
  const relue = parseImport(exportSave(etat)).data
  assert.deepEqual(relue.equipped.arme, portee)
  assert.deepEqual(relue.inventory, legendaires)
})

test('exploits survive a reload and an export, and an old save starts with none', () => {
  const state = { gold: 1, exploits: ['forge-max', 'sorte:hache_brisee'] }
  for (const data of [parseSave(JSON.stringify(serialize(state))), parseImport(exportSave(state)).data]) {
    assert.deepEqual(data.exploits, state.exploits)
  }
  assert.deepEqual(serialize({ gold: 1 }).exploits, [])
})

test('the rider is absent from an old save and survives a reload and the export code', () => {
  assert.equal(parseSave(JSON.stringify({ version: SAVE_VERSION, gold: 1 })).dragonCavalier ?? null, null)
  assert.equal(serialize({ gold: 1 }).dragonCavalier, null)
  const state = { gold: 1, dragonAchete: true, dragonCavalier: 'paladin' }
  for (const data of [parseSave(JSON.stringify(serialize(state))), parseImport(exportSave(state)).data]) {
    assert.equal(data.dragonCavalier, 'paladin')
  }
})

test('parseSave loads an overflowed total at the ceiling instead of zero', () => {
  const data = parseSave('{"version":6,"gold":null,"goldTotal":1e999,"gloire":null,"enemyHp":null}')
  assert.equal(data.gold, Number.MAX_VALUE)
  assert.equal(data.goldTotal, Number.MAX_VALUE)
  assert.equal(data.gloire, Number.MAX_VALUE)
  assert.equal(data.enemyHp, null)
  assert.equal(parseSave('{"version":6,"gold":12}').gold, 12)
})
