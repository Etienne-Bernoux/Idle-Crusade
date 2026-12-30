// Les bornes qui comptent sont des DURÉES DE RUN, pas des pourcentages par slot.
//
// Pourquoi ce fichier existe : le projet bornait par le raisonnement, puis
// figeait la borne dans un test unitaire. Trois fois de suite la mesure de run
// a démoli ce que l'analyse validait — la non-dominance des voies (US 45), le
// plancher de boss (US 45), la lisibilité du conseil de composition (US 31).
// Un test analytique ne voit pas qu'un bonus d'or achète de l'armée.
//
// Ces tests jouent donc de VRAIS runs, sur les graines de `sample.mjs`. À 4 ou 8
// graines, une borne passait ou cassait au hasard du tirage.
import test from 'node:test'
import assert from 'node:assert/strict'
import { stuffDeReference, paliersAtteints, runUntilZoneCleared, ramasser, campagne, dureesAZoneCommune, STRATEGIES_BANNIERE, SORTIE_PROFONDE, TICK_MS } from './simulate.mjs'
import { sampleCampaign, sampleFurtherCampaign, sampleCareer, sampleBossTicks, sampleZonePace, sampleSpeed, sampleRhythm, findBestGear } from './sample.mjs'
import { ACHIEVEMENTS } from '../src/lib/achievements.js'
import { TREE } from '../src/lib/tree.js'
import { gloireGain } from '../src/lib/prestige.js'
import { maxForgeLevel, countSortes, fusableGroups, BASE_INVENTORY_CAP, RELIQUE_SLOTS } from '../src/lib/reliques.js'

// Plafond du butin en sortie zone 5 : 4 slots légendaires forgés au plafond de la zone 11, portés 40 h.
const PLAFOND_BUTIN = 8
const NIVEAU_ZONE_11 = maxForgeLevel(11)

const PREMIER_RUN = { cycles: 1, target: 6, patienceSec: 3600 }
const POLITIQUES = [undefined, 'epargnant']
const parPolitique = options => POLITIQUES.map(politique => sampleCampaign({ ...options, politique }))

const carriere = sampleCareer()
const premiersRuns = parPolitique(PREMIER_RUN)
const premiersRunsVisites = parPolitique({ ...PREMIER_RUN, visiteurs: 'tous' })
const premiersRunsZone5 = parPolitique({ ...PREMIER_RUN, target: 5 })
const premierRunEmpresse = sampleCampaign({ ...PREMIER_RUN, target: 5, compagnonnages: 'empresse' })
const sansForge = sampleCampaign({ cycles: 10, forge: false })
const avecAvantGarde = sampleCampaign({ cycles: 9, avantGarde: true })
const avecVisiteurs = sampleCampaign({ cycles: 6, visiteurs: 'tous' })
const avecBanniere = STRATEGIES_BANNIERE.map(banniere => sampleCampaign({ cycles: 6, visiteurs: 'tous', banniere }))
const sansCompagnonnages = sampleCampaign({ cycles: 7, compagnonnages: false })
const TIR_PARFAIT = 2000
const premiersRunsAuTir = parPolitique({ ...PREMIER_RUN, tir: TIR_PARFAIT })
const premiersRunsAuTirVisites = parPolitique({ ...PREMIER_RUN, tir: TIR_PARFAIT, visiteurs: 'tous' })
const avecTir = sampleCampaign({ cycles: 6, tir: TIR_PARFAIT })
const parLeCol = sampleCampaign({ cycles: 7, voie: 'etroit' })

const joueurNu = inventory => ({
  inventory, equipped: Object.fromEntries(RELIQUE_SLOTS.map(slot => [slot, null])), nextUid: 100, gold: 0, biomeId: 'croisade',
})
const brute = (defId, rarity) => ({ defId, rarity })

test('le simulateur fond la sorte en trop et crédite l or avec le bonus de fonte de l Arbre', () => {
  const state = joueurNu([])
  state.equipped.arme = { uid: 1, defId: 'lame_rouillee', rarity: 'legendaire', level: 0 }
  ramasser(state, { invCapBonus: 1 - BASE_INVENTORY_CAP, meltMult: 2 },
    [brute('hache_brisee', 'rare'), brute('epee_pourfendeuse', 'commun')])
  assert.equal(countSortes(state.inventory), 1)
  assert.equal(state.gold, 30)
})

test('le simulateur garde la relique forgée qu un échange retire d un sac plein', () => {
  const state = joueurNu([])
  state.equipped.arme = { uid: 1, defId: 'lame_rouillee', rarity: 'commun', level: 3 }
  ramasser(state, { invCapBonus: 1 - BASE_INVENTORY_CAP }, [brute('hache_brisee', 'rare'), brute('hache_brisee', 'rare')])
  assert.equal(state.equipped.arme.defId, 'hache_brisee')
  assert.deepEqual(state.inventory.map(r => [r.defId, r.level]).sort(), [['hache_brisee', 0], ['lame_rouillee', 3]])
})

test('le simulateur fusionne les triples puis porte la meilleure relique du sac', () => {
  const state = joueurNu([])
  ramasser(state, {}, Array.from({ length: 3 }, () => brute('oriflamme', 'commun')), 7)
  assert.equal(state.equipped.banniere.rarity, 'rare')
  assert.equal(state.equipped.banniere.equippedAtTick, 7)
  assert.deepEqual(state.inventory, [])
})

test('une carrière simulée ne garde aucun triple à fusionner', () => {
  for (const parties of campagne({ cycles: 4, seeds: 2 })) {
    for (const { run } of parties) {
      assert.deepEqual(fusableGroups(run.state.inventory), [])
    }
  }
})

test('mêmes graines, mêmes durées', () => {
  const durees = () => campagne({ cycles: 3, seeds: 2 }).map(parties => parties.map(p => p.run.ticks))
  assert.deepEqual(durees(), durees())
})

test('le stuff de référence, forgé au plafond de la zone 11 et patiné à fond, ne dépasse pas le plafond de butin', async () => {
  const v = await sampleSpeed({ equipped: stuffDeReference('legendaire', NIVEAU_ZONE_11), patine: 1.5 })
  assert.ok(v <= PLAFOND_BUTIN, `stuff maximal à ×${v.toFixed(2)}, plafond ×${PLAFOND_BUTIN}`)
  // Et il doit valoir quelque chose, sinon le loot ne sert à rien.
  assert.ok(v >= 3, `stuff maximal à seulement ×${v.toFixed(2)}`)
})

test('le meilleur stuff MESURÉ zone 8, niches comprises, reste borné', async () => {
  const options = { patine: 1.5, target: 8 }
  const equipped = await findBestGear('tout', 'legendaire', NIVEAU_ZONE_11, options)
  const v = await sampleSpeed({ equipped, ...options })
  assert.ok(v >= await sampleSpeed({ equipped: stuffDeReference('legendaire', NIVEAU_ZONE_11), ...options }))
  assert.ok(v <= 15, `meilleur stuff mesuré à ×${v.toFixed(2)}`)
})

test('aux niveaux réellement forgés, chaque plafond franchi se sent en run et le butin reste borné', async () => {
  const options = { patine: 1.5, target: SORTIE_PROFONDE }
  const paliers = paliersAtteints({ croisades: (await carriere).croisades })
  assert.deepEqual(paliers.map(p => p.plafond), [10, 15, 20])
  const vitesses = await Promise.all(paliers.map(p => sampleSpeed({ equipped: stuffDeReference('legendaire', p.niveau), ...options })))
  for (let i = 1; i < vitesses.length; i++) {
    assert.ok(vitesses[i] >= vitesses[i - 1] * 1.5, `plafond +${paliers[i].plafond} : ×${vitesses[i - 1].toFixed(2)} → ×${vitesses[i].toFixed(2)}`)
  }
  assert.ok(vitesses.at(-1) <= 16, `stuff de référence à ×${vitesses.at(-1).toFixed(2)}`)
  const equipped = await findBestGear('tout', 'legendaire', paliers.at(-1).niveau, options)
  const v = await sampleSpeed({ equipped, ...options })
  assert.ok(v <= 40, `meilleur stuff mesuré à ×${v.toFixed(2)}`)
})

test('la rareté et la forge se voient en run, pas seulement en pourcentage', async () => {
  const pauvre = await sampleSpeed({ equipped: await findBestGear('dmg', 'commun', 0) })
  const riche = await sampleSpeed({ equipped: await findBestGear('dmg') })
  assert.ok(riche > pauvre * 1.4,
    `commun ×${pauvre.toFixed(2)} → légendaire forgé ×${riche.toFixed(2)}`)
})

test('les succès restent « légers », au sens mesuré du terme', async () => {
  // 207 succès qui empilent quatre stats : « léger » ne veut rien dire tant
  // qu'on n'a pas joué le catalogue complet contre un joueur qui n'en a aucun.
  const v = await sampleSpeed({ achievements: 'all' })
  assert.ok(v <= 3, `le catalogue complet vaut ×${v.toFixed(2)} — ce n'est plus léger`)
  assert.ok(ACHIEVEMENTS.length >= 200)
})

test('la Patine reste un supplément, jamais le plat principal', async () => {
  // Son plafond est ×1,5 sur l'effet des reliques. Si elle valait davantage que
  // le passage commun → légendaire, elle écraserait la boucle de butin.
  const sans = await sampleSpeed({ equipped: stuffDeReference() })
  const avec = await sampleSpeed({ equipped: stuffDeReference(), patine: 1.5 })
  assert.ok(avec > sans, 'la Patine doit servir à quelque chose')
  assert.ok(avec < sans * 1.6, `la Patine multiplie le stuff par ${(avec / sans).toFixed(2)}`)
})

const moyenne = xs => xs.reduce((a, b) => a + b, 0) / xs.length
const ticksParVague = (parties, zone) => moyenne(parties.map(p => {
  const z = p.run.perZone[zone - 1]
  return z.ticks / z.waves
}))

test('la zone 6 du premier run est un souffle, pas un mur', async () => {
  for (const [i, politique] of POLITIQUES.entries()) {
    const [premier] = await premiersRuns[i]
    const ratio = ticksParVague(premier, 6) / ticksParVague(premier, 5)
    assert.ok(ratio < 2, `zone 5 → 6 : ×${ratio.toFixed(2)} (${politique ?? 'impatient'})`)
  }
})

test('pousser une zone de plus que le minimum rapporte plus de Gloire par minute', async () => {
  const [premier] = await premiersRuns[0]
  const rendement = zone => moyenne(premier.map(p => {
    const vagues = p.run.perZone.slice(0, zone).reduce((a, z) => a + z.waves, 0)
    return gloireGain(vagues, zone) / p.run.perZone[zone - 1].cumulative
  }))
  assert.ok(rendement(6) > rendement(5), `${rendement(6)} contre ${rendement(5)}`)
})

test('l Arbre tient au moins six Croisades à un joueur qui pousse', async () => {
  const { croisades } = await carriere
  const noeuds = moyenne(croisades[5].map(p => p.noeuds))
  const jures = TREE.filter(n => !n.horsSerment).length
  assert.ok(noeuds < jures - 2, `arbre à ${noeuds}/${jures} au départ de la sixième Croisade`)
})

test('le premier run est en dents de scie : dur, soulagé, dur, soulagé', async () => {
  for (const [i, politique] of POLITIQUES.entries()) {
    const qui = politique ?? 'impatient'
    const [premier] = await premiersRuns[i]
    const pas = zone => ticksParVague(premier, zone) / ticksParVague(premier, zone - 1)
    assert.ok(pas(2) <= 0.85, `Soldat, zone 1 → 2 : ×${pas(2).toFixed(2)} (${qui})`)
    assert.ok(pas(3) >= 1.5, `zone 2 → 3 : ×${pas(3).toFixed(2)} (${qui})`)
    assert.ok(pas(4) <= 0.7, `Chevalier, zone 3 → 4 : ×${pas(4).toFixed(2)} (${qui})`)
    assert.ok(pas(5) >= 1.5, `zone 4 → 5 : ×${pas(5).toFixed(2)} (${qui})`)
    assert.ok(pas(6) <= 0.85, `zone 5 → 6 : ×${pas(6).toFixed(2)} (${qui})`)
  }
})

test('le premier run donne une victoire vite sans devenir trivial', async () => {
  for (const [i, politique] of POLITIQUES.entries()) {
    const [premier] = await premiersRunsZone5[i]
    const secondes = zone => moyenne(premier.map(p => p.run.perZone[zone - 1].cumulative)) * TICK_MS / 1000
    assert.ok(secondes(2) <= 75, `deux premières zones en ${secondes(2).toFixed(0)} s`)
    assert.ok(secondes(5) >= 300, `cinq zones en ${secondes(5).toFixed(0)} s`)
    for (let zone = 1; zone <= 5; zone++) assert.ok(ticksParVague(premier, zone) >= 2.5, `zone ${zone} triviale`)
  }
})

const triviales = parties => moyenne(parties.map(p =>
  p.run.perZone.filter(z => !z.abandoned && z.ticks / z.waves <= 1.2).length))

test('les zones triviales reculent aux Croisades 5 et 6', async () => {
  const { croisades } = await carriere
  assert.ok(triviales(croisades[4]) <= 11, `${triviales(croisades[4])} zones triviales à la cinquième`)
  assert.ok(triviales(croisades[5]) <= 13, `${triviales(croisades[5])} zones triviales à la sixième`)
})

test('avec l avant-garde, la forge laisse peu de zones triviales aux Croisades 5 et 6', async () => {
  const croisades = await avecAvantGarde
  for (const c of [4, 5]) assert.ok(triviales(croisades[c]) <= 7, `${triviales(croisades[c])} zones triviales, Croisade ${c + 1}`)
})

test('la forge reste un choix d or après la première Croisade, sans la ralentir', async () => {
  const part = parties => moyenne(parties.map(p => p.run.state.spentOnForge / p.run.state.goldEarned))
  const { croisades } = await carriere
  assert.ok(part(croisades[0]) <= 0.1, `${(100 * part(croisades[0])).toFixed(0)} % de l or à la première`)
  for (const c of [2, 3, 4, 5, 6, 7, 8]) {
    assert.ok(part(croisades[c]) >= 0.2, `${(100 * part(croisades[c])).toFixed(0)} % de l or, Croisade ${c + 1}`)
  }
})

test('le col étroit pris à chaque carrefour coûte du front dès que les règles veillent', async () => {
  const front = parties => moyenne(parties.map(p => p.run.state.zonesCleared))
  const [col, direct] = [await parLeCol, (await carriere).croisades]
  for (const c of [2, 3, 4, 5, 6]) {
    assert.ok(front(col[c]) < front(direct[c]), `Croisade ${c + 1} : ${front(direct[c])} → ${front(col[c])}`)
  }
})

const GRAINES_FORGE = 1000
const etendue = (debut, options) => Promise.all([debut, sampleFurtherCampaign(options, GRAINES_FORGE)])
  .then(([premieres, suite]) => premieres.map((parties, c) => [...parties, ...(suite[c] ?? [])]))

const forgeSans = etendue(sansForge, { cycles: 10, forge: false })
const forgeAvec = etendue(carriere.then(c => c.croisades), { cycles: 10 })

test('la forge déplace le front d une zone au plus', async () => {
  const front = parties => moyenne(parties.map(p => p.run.state.zonesCleared))
  const [sans, avec] = [await forgeSans, await forgeAvec].map(croisades => croisades.map(front))
  avec.forEach((f, c) => assert.ok(f - sans[c] <= 1 && f >= sans[c] - 0.5, `Croisade ${c + 1} : ${sans[c]} → ${f}`))
})

test('l avant-garde retire l essentiel des zones triviales sans déplacer le front', async () => {
  const [sans, avec] = [(await carriere).croisades[8], (await avecAvantGarde)[8]]
  const front = parties => moyenne(parties.map(p => p.run.state.zonesCleared))
  assert.ok(triviales(avec) <= triviales(sans) / 2, `${triviales(sans)} → ${triviales(avec)} zones triviales`)
  assert.ok(Math.abs(front(avec) - front(sans)) <= 1, `front ${front(sans)} → ${front(avec)}`)
})

const dureeMoyenne = parties => moyenne(parties.map(p => p.run.ticks))

test('avec tous les visiteurs attrapés, le premier run garde ses dents de scie', async () => {
  for (const [i, politique] of POLITIQUES.entries()) {
    const qui = politique ?? 'impatient'
    const [premier] = await premiersRunsVisites[i]
    const pas = zone => ticksParVague(premier, zone) / ticksParVague(premier, zone - 1)
    assert.ok(pas(3) >= 1.5, `zone 2 → 3 : ×${pas(3).toFixed(2)} (${qui})`)
    assert.ok(pas(4) <= 0.75, `zone 3 → 4 : ×${pas(4).toFixed(2)} (${qui})`)
    assert.ok(pas(5) >= 1.5, `zone 4 → 5 : ×${pas(5).toFixed(2)} (${qui})`)
    assert.ok(pas(6) <= 0.85, `zone 5 → 6 : ×${pas(6).toFixed(2)} (${qui})`)
    const secondes = zone => moyenne(premier.map(p => p.run.perZone[zone - 1].cumulative)) * TICK_MS / 1000
    assert.ok(secondes(5) >= 300, `cinq zones en ${secondes(5).toFixed(0)} s`)
  }
})

test('les élans ne portent pas un run : moins d un cinquième des dégâts et de l or en moyenne', async () => {
  const etats = (await avecVisiteurs).flat().map(p => p.run.state)
  const part = (cle, sur) => 100 * moyenne(etats.map(e => e[cle] / e[sur]))
  const [degats, or] = [part('degatsElan', 'degats'), part('orElan', 'goldEarned')]
  assert.ok(degats > 0 && degats <= 20, `${degats.toFixed(1)} % des dégâts`)
  assert.ok(or > 0 && or <= 20, `${or.toFixed(1)} % de l or`)
})

test('les visiteurs, élans compris, raccourcissent une Croisade de 15 % au plus', async () => {
  const [sans, avec] = [(await carriere).croisades, await avecVisiteurs]
  avec.forEach((parties, c) => {
    const ratio = dureeMoyenne(parties) / dureeMoyenne(sans[c])
    assert.ok(ratio >= 0.85, `Croisade ${c + 1} : ×${ratio.toFixed(2)}`)
  })
})

test('la bannière garnie ne raccourcit pas une Croisade de plus de 15 %, Arbre vide au départ', async () => {
  const sans = (await carriere).croisades
  for (const [i, series] of avecBanniere.entries()) {
    (await series).forEach((parties, c) => {
      const ratio = dureeMoyenne(parties) / dureeMoyenne(sans[c])
      assert.ok(ratio >= 0.85, `Croisade ${c + 1}, ${STRATEGIES_BANNIERE[i]} : ×${ratio.toFixed(3)}`)
    })
  }
})

test('la bannière garnie ne raccourcit pas une Croisade de plus de 15 %, Arbre complet', async () => {
  const mesure = (await carriere).banniere
  const { zone, durees } = dureesAZoneCommune(mesure)
  for (const [nom, parties] of Object.entries(mesure)) {
    assert.ok(parties.every(p => p.minutes.length >= zone), `${nom} : une graine n atteint pas la zone ${zone}`)
  }
  for (const nom of STRATEGIES_BANNIERE) {
    const ratio = durees[nom] / durees.sans
    assert.ok(ratio >= 0.85, `${nom}, zone ${zone} : ×${ratio.toFixed(3)}`)
  }
})

test('chaque stratégie de la mesure perche puis relâche chacun des trois oiseaux', async () => {
  const mesure = (await carriere).banniere
  for (const nom of STRATEGIES_BANNIERE) {
    for (const cle of ['perches', 'relaches']) {
      for (const oiseau of ['aigle', 'coq', 'corbeau']) {
        assert.ok(mesure[nom].some(p => p[cle][oiseau] > 0), `${nom} : aucun ${oiseau} dans ${cle}`)
      }
    }
  }
})

test('à graine égale, la bannière ne change ni la suite des visiteurs ni leurs délais', () => {
  const jouer = (seed, opts) => runUntilZoneCleared([], 10, true, {}, 'croisade', { seed, visiteurs: 'tous', ...opts }).state
  let perches = 0
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const [sans, avec] = [jouer(seed, {}), jouer(seed, { banniere: 'premier' })]
    const communs = Math.min(sans.visites.length, avec.visites.length)
    assert.ok(communs >= 2, `graine ${seed} : ${communs} visites communes`)
    assert.deepEqual(avec.visites.slice(0, communs), sans.visites.slice(0, communs))
    assert.deepEqual([sans.perches, sans.garde], [{}, null])
    perches += Object.values(avec.perches).reduce((a, b) => a + b, 0)
  }
  assert.ok(perches > 0)
})

test('le rythme se sent sans porter un run : 30 % de temps gagné au plus, parfait et sans relâche', async () => {
  for (const { cycle, joueurs } of await sampleRhythm()) {
    const [absent, occasionnel, parfait] = ['absent', 'occasionnel', 'parfait'].map(id => moyenne(joueurs[id].map(r => r.secondes)))
    const gain = joueur => 1 - joueur / absent
    const qui = `Croisade ${cycle}, ${absent.toFixed(0)} s sans clic`
    assert.ok(gain(parfait) <= 0.3, `${qui} : parfait ${(100 * gain(parfait)).toFixed(1)} %`)
    assert.ok(gain(parfait) >= 0.1, `${qui} : parfait ${(100 * gain(parfait)).toFixed(1)} %`)
    assert.ok(gain(occasionnel) > 0, `${qui} : occasionnel ${(100 * gain(occasionnel)).toFixed(1)} %`)
    assert.ok(gain(occasionnel) <= gain(parfait) * 0.6, `${qui} : occasionnel ${(100 * gain(occasionnel)).toFixed(1)} %`)
  }
})

test('les Tambours gardent le rythme dans ses bornes, à deux pièces comme à quatre', async () => {
  for (const famillePieces of [2, 4]) {
    for (const { cycle, joueurs } of await sampleRhythm({ famille: 'tambours', famillePieces })) {
      const [absent, occasionnel, parfait] = ['absent', 'occasionnel', 'parfait'].map(id => moyenne(joueurs[id].map(r => r.secondes)))
      const gain = joueur => 1 - joueur / absent
      const qui = `Tambours ${famillePieces}, Croisade ${cycle}`
      assert.ok(gain(parfait) <= 0.3 && gain(parfait) >= 0.1, `${qui} : parfait ${(100 * gain(parfait)).toFixed(1)} %`)
      assert.ok(gain(occasionnel) <= gain(parfait) * 0.6, `${qui} : occasionnel ${(100 * gain(occasionnel)).toFixed(1)} %`)
    }
  }
})

test('les Tambours ne déplacent le front que d une zone au plus', async () => {
  const front = parties => moyenne(parties.map(p => p.run.state.zonesCleared))
  for (const joueur of ['occasionnel', 'parfait']) {
    const sans = await sampleCampaign({ cycles: 6, joueur })
    for (const famillePieces of [2, 4]) {
      const avec = await sampleCampaign({ cycles: 6, joueur, famille: 'tambours', famillePieces })
      avec.forEach((parties, c) => assert.ok(Math.abs(front(parties) - front(sans[c])) <= 1,
        `${joueur}, ${famillePieces} pièces, Croisade ${c + 1} : ${front(sans[c])} → ${front(parties)}`))
    }
  }
})

test('les Pourfendeurs complets écourtent les combats de boss sans les emporter, avec ou sans Riposte', async () => {
  const sansRiposte = TREE.map(n => n.id).filter(id => id !== 'guerre-merveille1')
  for (const [qui, noeuds] of [['sans Riposte', sansRiposte], ['avec Riposte', TREE.map(n => n.id)]]) {
    const [sans, avec] = await Promise.all([{}, { famille: 'pourfendeurs' }].map(async options => moyenne(await sampleBossTicks(noeuds, true, options))))
    assert.ok(avec < sans && avec >= 0.9 * sans, `${qui} : ${sans} → ${avec} coups`)
  }
})

test('les Pourfendeurs complets ne déplacent le front que d une zone au plus', async () => {
  const front = parties => moyenne(parties.map(p => p.run.state.zonesCleared))
  const [sans, avec] = await Promise.all([{}, { famille: 'pourfendeurs' }].map(options => sampleCampaign({ cycles: 6, faille: true, ...options })))
  avec.forEach((parties, c) => assert.ok(Math.abs(front(parties) - front(sans[c])) <= 1,
    `Croisade ${c + 1} : ${front(sans[c])} → ${front(parties)}`))
})

test('sans armée, même un clic parfait à la Frappe maximale ne remplace pas l armée', () => {
  const duree = (recrute, joueur) => runUntilZoneCleared([], 5, recrute, {}, 'croisade',
    { joueur, carry: { frappe: recrute ? 0 : 6 }, relics: false, actives: false, seed: 3 }).perZone.map(z => z.ticks)
  const [seul, armee] = [duree(false, 'parfait'), duree(true, 'absent')]
  assert.ok(seul[4] >= armee[4] * 20, `zone 5 en ${seul[4]} battements contre ${armee[4]}`)
  assert.ok(seul[3] >= armee[3] * 5, `zone 4 en ${seul[3]} battements contre ${armee[3]}`)
})

test('un tireur parfait à chaque recharge garde un premier run en dents de scie', async () => {
  for (const [i, politique] of POLITIQUES.entries()) {
    const qui = politique ?? 'impatient'
    const [premier] = await premiersRunsAuTir[i]
    const pas = zone => ticksParVague(premier, zone) / ticksParVague(premier, zone - 1)
    assert.ok(pas(3) >= 1.5, `zone 2 → 3 : ×${pas(3).toFixed(2)} (${qui})`)
    assert.ok(pas(4) <= 0.75, `zone 3 → 4 : ×${pas(4).toFixed(2)} (${qui})`)
    assert.ok(pas(5) >= 1.5, `zone 4 → 5 : ×${pas(5).toFixed(2)} (${qui})`)
    assert.ok(pas(6) <= 0.85, `zone 5 → 6 : ×${pas(6).toFixed(2)} (${qui})`)
  }
})

test('le tir pousse un joueur bloqué sans rendre le premier run trivial', async () => {
  const jusqua5 = parties => moyenne(parties.map(p => p.run.perZone[4].cumulative)) * TICK_MS / 1000
  for (const i of POLITIQUES.keys()) {
    const [[sans], [avec], [cumul]] = await Promise.all([premiersRuns[i], premiersRunsAuTir[i], premiersRunsAuTirVisites[i]])
    const gain = jusqua5(avec) / jusqua5(sans)
    assert.ok(gain <= 0.95 && gain >= 0.8, `cinq zones en ×${gain.toFixed(2)} du temps`)
    assert.ok(jusqua5(avec) >= 300, `cinq zones en ${jusqua5(avec).toFixed(0)} s`)
    assert.ok(jusqua5(cumul) >= 240, `cinq zones en ${jusqua5(cumul).toFixed(0)} s, visiteurs compris`)
  }
})

test('le tir ne porte pas un run : moins d un cinquième des dégâts, deux zones de front au plus', async () => {
  const [sans, avec] = [(await carriere).croisades, await avecTir]
  const etats = avec.flat().map(p => p.run.state)
  const part = 100 * moyenne(etats.map(e => e.degatsTir / e.degats))
  assert.ok(part > 5 && part <= 20, `${part.toFixed(1)} % des dégâts`)
  const front = parties => moyenne(parties.map(p => p.run.state.zonesCleared))
  avec.forEach((parties, c) => {
    const ecart = front(parties) - front(sans[c])
    assert.ok(ecart >= 0 && ecart <= 2, `Croisade ${c + 1} : ${front(sans[c]).toFixed(1)} → ${front(parties).toFixed(1)}`)
  })
})

const ARRIVEES_MIN = 0.8
const mediane = xs => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
const arrivees = xs => xs.filter(Number.isFinite).length / xs.length
const dureeSousSerment = (id, { zone, minutes }) => (id === 'solde' && zone === 17 ? mediane : moyenne)(minutes)

test('chaque Serment se tient avec un Arbre tout juste fini, sans être acquis d avance', async () => {
  for (const { id, troupes, cibles } of (await carriere).arbre) {
    const minutes = cibles.map(c => dureeSousSerment(id, c))
    const part = arrivees(cibles[2].minutes)
    assert.ok(part >= ARRIVEES_MIN, `${id} : ${(100 * part).toFixed(0)} % des parties arrivent au bout de la zone ${cibles[2].zone}`)
    assert.ok(minutes[0] >= 1.3 * moyenne(cibles[0].libre), `${id} : zone ${cibles[0].zone} trop facile, ${minutes[0].toFixed(1)} min`)
    for (const i of [1, 2]) {
      assert.ok(minutes[i] >= 1.3 * minutes[i - 1], `${id} : zone ${cibles[i].zone} à ${minutes[i].toFixed(1)} min après ${minutes[i - 1].toFixed(1)}`)
    }
    assert.ok(minutes[1] <= 12, `${id} : zone ${cibles[1].zone} en ${minutes[1].toFixed(1)} min`)
    assert.ok(minutes[2] <= 20, `${id} : zone ${cibles[2].zone} en ${minutes[2].toFixed(1)} min`)
    assert.ok(troupes.every(n => n === 5), `${id} : ${troupes} types de troupes recrutés`)
  }
})

test('le butin des Croisades suivantes rapproche les Serments sans les donner', async () => {
  const { arbre: avant, dernier: apres } = await carriere
  avant.forEach(({ id, cibles }, i) => {
    const [plus, moins] = [cibles, apres[i].cibles].map(c => dureeSousSerment(id, c[2]))
    assert.ok(moins <= plus, `${id} : ${plus.toFixed(1)} → ${moins.toFixed(1)} min`)
    assert.ok(moins >= 6, `${id} : dernier niveau en ${moins.toFixed(1)} min`)
  })
})

test('la Riposte écourte les longs combats de boss, sans les emporter', async () => {
  const sansRiposte = TREE.map(n => n.id).filter(id => id !== 'guerre-merveille1')
  const boss = async (treeNodes, faille) => moyenne(await sampleBossTicks(treeNodes, faille))
  const [fermee, ouverte, riposte] = await Promise.all([boss(sansRiposte, false), boss(sansRiposte, true), boss(TREE.map(n => n.id), true)])
  assert.ok(ouverte < fermee, `faille ouverte : ${fermee} → ${ouverte} coups`)
  assert.ok(riposte < ouverte, `Riposte : ${ouverte} → ${riposte} coups`)
  assert.ok(riposte >= 0.9 * ouverte, `Riposte : ${ouverte} → ${riposte} coups`)
})

const TRONCS = ['racine', ...['guerre', 'fortune', 'reliques', 'croisade'].flatMap(b => [`${b}-tronc1`, `${b}-tronc2`])]
const rameau = prefixe => [...TRONCS, ...TREE.map(n => n.id).filter(id => id.startsWith(prefixe))]

test('l Héritage complet garde des zones dures entre deux déblocages, et vaut les rameaux du même prix', async () => {
  const [heritage, lame, pillage] = await Promise.all(['croisade-heritage', 'guerre-lame', 'fortune-pillage']
    .map(prefixe => sampleZonePace(rameau(prefixe), 8)))
  const [z1, z2, z3, z4, z5, z6, z7, z8] = heritage.pace
  const rythme = heritage.pace.map(p => p.toFixed(2)).join(' ')
  assert.ok(z1 >= 1.4, `zone 1 aplatie : ${rythme}`)
  assert.ok(z3 >= 1.4 * z2, `la zone 3 ne résiste plus après le Soldat : ${rythme}`)
  assert.ok(z5 >= 1.3 * z4, `la zone 5 ne résiste plus après le Chevalier : ${rythme}`)
  assert.ok(z7 >= 1.4 * z6 && z8 >= 2 * z7, `la montée vers la zone 8 a disparu : ${rythme}`)
  const durees = `Lame ${Math.round(lame.ticks)}, Héritage ${Math.round(heritage.ticks)}, Pillage ${Math.round(pillage.ticks)} ticks`
  assert.ok(heritage.ticks >= lame.ticks && heritage.ticks <= pillage.ticks * 1.1, durees)
})

const dureeEtFront = parties => ({
  ticks: moyenne(parties.map(p => p.run.ticks)),
  front: moyenne(parties.map(p => p.run.state.zonesCleared)),
})

const tempsAuxZonesCommunes = (parties, temoins) => moyenne(parties.map(({ run }, i) => {
  const zone = Math.min(run.state.zonesCleared, temoins[i].run.state.zonesCleared)
  return run.perZone.find(p => p.zone === zone).cumulative
}))

test('à zones égales les compagnonnages ne ralentissent aucune Croisade de plus de 5 %, sans recul de front, et la Croisade 3 raccourcit', async () => {
  const parties = [await sansCompagnonnages, (await carriere).croisades.slice(0, 7)]
  const [sans, avec] = parties.map(croisades => croisades.map(dureeEtFront))
  avec.forEach((c, i) => {
    const [seul, lie] = [tempsAuxZonesCommunes(parties[0][i], parties[1][i]), tempsAuxZonesCommunes(parties[1][i], parties[0][i])]
    assert.ok(lie <= seul * 1.05, `Croisade ${i + 1} : ${Math.round(seul)} → ${Math.round(lie)} ticks aux mêmes zones`)
    assert.ok(c.front >= sans[i].front - 0.1, `Croisade ${i + 1} : front ${sans[i].front} → ${c.front}`)
  })
  assert.ok(avec[2].ticks < sans[2].ticks * 0.97, `la Croisade 3 ne raccourcit pas : ${Math.round(avec[2].ticks)} ticks`)
})

test('lier dès que possible se paie : l ordre des achats reste un choix au premier run', async () => {
  const [rendement, empresse] = [await premiersRunsZone5[0], await premierRunEmpresse].map(([premier]) => dureeEtFront(premier))
  const ecart = (empresse.ticks - rendement.ticks) * TICK_MS / 1000
  assert.ok(ecart >= 15, `seulement ${ecart.toFixed(0)} s entre les deux politiques`)
})

test('un run bien mené finit par sceller plusieurs compagnonnages', async () => {
  const croisade = (await carriere).croisades[3]
  for (const { run } of croisade) {
    assert.ok(run.state.compagnonnages.length >= 3, run.state.compagnonnages.join(', '))
  }
})

test('les tours à règle commencent à la zone 11 : une partie menée jusqu à la zone 10 n en voit rien', () => {
  const jouer = repos => runUntilZoneCleared([], 10, true, {}, 'croisade', { seed: 1, repos })
  const [libre, auCamp] = [jouer(undefined), jouer(['paysan'])]
  assert.equal(auCamp.ticks, libre.ticks)
  assert.deepEqual(auCamp.state.counts, libre.state.counts)
})

test('le sablier pèse sur de vraies parties : à partir de la Croisade 7, un run retourne son verre', async () => {
  for (const croisade of (await carriere).croisades.slice(6)) {
    for (const { run } of croisade) assert.ok(run.state.retournements > 0, `zone ${run.state.zonesCleared}`)
  }
})

test('l armée comptée pèse sur de vraies parties : des soldats restent au camp', async () => {
  const derniere = (await carriere).croisades[9]
  for (const { run } of derniere) {
    assert.ok(run.state.auCamp > 0, `zone ${run.state.zonesCleared}, ${run.state.auCamp} soldats au camp`)
  }
})

const sansPouvoirs = sampleCampaign({ cycles: 10, mythique: 'sans' })
const quatrePouvoirs = sampleCampaign({ cycles: 10, pouvoirsDes: 7 })
const quatrePouvoirsSansForge = sampleCampaign({ cycles: 10, pouvoirsDes: 7, forge: false })
const quatrePouvoirsSansCompagnonnages = sampleCampaign({ cycles: 10, pouvoirsDes: 7, compagnonnages: false })

const mythiquesPortees = ({ run }) => Object.values(run.state.equipped).filter(r => r?.rarity === 'mythique').length
const frontMoyen = parties => moyenne(parties.map(p => p.run.state.zonesCleared))

test('le simulateur fond une légendaire portée en trois exemplaires au sac, et rien sans mythiques', () => {
  const partie = mythique => runUntilZoneCleared([], 2, true, {}, 'croisade', { seed: 1, mythique, carry: {
    equipped: { ...joueurNu([]).equipped, arme: { uid: 1, defId: 'hache_brisee', rarity: 'legendaire', level: 4 } },
    inventory: [2, 3, 4].map(uid => ({ uid, defId: 'hache_brisee', rarity: 'legendaire', level: 0 })),
    nextUid: 100, record: 0, frappe: 0,
  } }).state
  assert.equal(partie('prudent').equipped.arme.rarity, 'mythique')
  assert.equal(partie('prudent').equipped.arme.level >= 4, true)
  assert.equal(partie('sans').equipped.arme.rarity, 'legendaire')
})

test('sans mythiques le banc n en voit aucune, avec un joueur prudent une partie des dixièmes Croisades en porte', async () => {
  assert.equal((await sansPouvoirs).flat().filter(mythiquesPortees).length, 0)
  const derniere = (await carriere).croisades[9]
  assert.ok(derniere.some(mythiquesPortees), 'aucune mythique portée à la Croisade 10')
})

const forgePouvoirsSans = etendue(quatrePouvoirsSansForge, { cycles: 10, pouvoirsDes: 7, forge: false })
const forgePouvoirsAvec = etendue(quatrePouvoirs, { cycles: 10, pouvoirsDes: 7 })

test('quatre pouvoirs dès la Croisade 7 : la forge déplace le front d une zone au plus', async () => {
  const [sans, avec] = [await forgePouvoirsSans, await forgePouvoirsAvec].map(croisades => croisades.map(frontMoyen))
  avec.forEach((f, c) => assert.ok(f - sans[c] <= 1 && f >= sans[c] - 0.5, `Croisade ${c + 1} : ${sans[c]} → ${f}`))
})

test('quatre pouvoirs dès la Croisade 7 : les compagnonnages ne ralentissent aucune Croisade de plus de 5 %', async () => {
  const [seuls, lies] = [await quatrePouvoirsSansCompagnonnages, await quatrePouvoirs]
  lies.forEach((parties, i) => {
    const [seul, lie] = [tempsAuxZonesCommunes(seuls[i], parties), tempsAuxZonesCommunes(parties, seuls[i])]
    assert.ok(lie <= seul * 1.05, `Croisade ${i + 1} : ${Math.round(seul)} → ${Math.round(lie)} ticks aux mêmes zones`)
  })
})

test('quatre pouvoirs dès la Croisade 7 : chaque run retourne encore son verre, et le front de la dixième gagne', async () => {
  const [sans, avec] = [await sansPouvoirs, await quatrePouvoirs]
  for (const croisade of avec.slice(6)) {
    for (const { run } of croisade) assert.ok(run.state.retournements > 0, `zone ${run.state.zonesCleared}`)
  }
  assert.ok(frontMoyen(avec[9]) - frontMoyen(sans[9]) >= 0.2, `${frontMoyen(sans[9])} → ${frontMoyen(avec[9])}`)
})
