// Les bornes qui comptent sont des DURÉES DE RUN, pas des pourcentages par slot.
//
// Pourquoi ce fichier existe : le projet bornait par le raisonnement, puis
// figeait la borne dans un test unitaire. Trois fois de suite la mesure de run
// a démoli ce que l'analyse validait — la non-dominance des voies (US 45), le
// plancher de boss (US 45), la lisibilité du conseil de composition (US 31).
// Un test analytique ne voit pas qu'un bonus d'or achète de l'armée.
//
// Ces tests jouent donc de VRAIS runs. Ils sortent zone 5 sur 4 graines, ce qui
// prend quelques centièmes de seconde : assez pour qu'ils vivent dans `npm test`.
import test from 'node:test'
import assert from 'node:assert/strict'
import { meilleurStuff, stuffDeReference, vitesseRelative, campagne, paliersAtteints, partVisiteurs, SORTIE_PROFONDE, TICK_MS, mesurerSerments, runUntilZoneCleared } from './simulate.mjs'
import { ACHIEVEMENTS } from '../src/lib/achievements.js'
import { TREE } from '../src/lib/tree.js'
import { gloireGain } from '../src/lib/prestige.js'
import { maxForgeLevel } from '../src/lib/reliques.js'

// Plafond du butin en sortie zone 5 : 4 slots légendaires forgés au plafond de la zone 11, portés 40 h.
const PLAFOND_BUTIN = 8
const NIVEAU_ZONE_11 = maxForgeLevel(11)

test('le stuff de référence, forgé au plafond de la zone 11 et patiné à fond, ne dépasse pas le plafond de butin', () => {
  const v = vitesseRelative({ equipped: stuffDeReference('legendaire', NIVEAU_ZONE_11), patine: 1.5 })
  assert.ok(v <= PLAFOND_BUTIN, `stuff maximal à ×${v.toFixed(2)}, plafond ×${PLAFOND_BUTIN}`)
  // Et il doit valoir quelque chose, sinon le loot ne sert à rien.
  assert.ok(v >= 3, `stuff maximal à seulement ×${v.toFixed(2)}`)
})

test('le meilleur stuff MESURÉ zone 8, niches comprises, reste borné', () => {
  const options = { patine: 1.5, target: 8 }
  const equipped = meilleurStuff('tout', 'legendaire', NIVEAU_ZONE_11, options)
  const v = vitesseRelative({ equipped, ...options })
  assert.ok(v >= vitesseRelative({ equipped: stuffDeReference('legendaire', NIVEAU_ZONE_11), ...options }))
  assert.ok(v <= 15, `meilleur stuff mesuré à ×${v.toFixed(2)}`)
})

test('aux niveaux réellement forgés, chaque plafond franchi se sent en run et le butin reste borné', () => {
  const options = { patine: 1.5, target: SORTIE_PROFONDE }
  const paliers = paliersAtteints()
  assert.deepEqual(paliers.map(p => p.plafond), [10, 15, 20])
  const vitesses = paliers.map(p => vitesseRelative({ equipped: stuffDeReference('legendaire', p.niveau), ...options }))
  for (let i = 1; i < vitesses.length; i++) {
    assert.ok(vitesses[i] >= vitesses[i - 1] * 1.5, `plafond +${paliers[i].plafond} : ×${vitesses[i - 1].toFixed(2)} → ×${vitesses[i].toFixed(2)}`)
  }
  assert.ok(vitesses.at(-1) <= 16, `stuff de référence à ×${vitesses.at(-1).toFixed(2)}`)
  const equipped = meilleurStuff('tout', 'legendaire', paliers.at(-1).niveau, options)
  const v = vitesseRelative({ equipped, ...options })
  assert.ok(v <= 40, `meilleur stuff mesuré à ×${v.toFixed(2)}`)
})

test('la rareté et la forge se voient en run, pas seulement en pourcentage', () => {
  const pauvre = vitesseRelative({ equipped: meilleurStuff('dmg', 'commun', 0) })
  const riche = vitesseRelative({ equipped: meilleurStuff('dmg') })
  assert.ok(riche > pauvre * 1.4,
    `commun ×${pauvre.toFixed(2)} → légendaire forgé ×${riche.toFixed(2)}`)
})

test('les succès restent « légers », au sens mesuré du terme', () => {
  // 207 succès qui empilent quatre stats : « léger » ne veut rien dire tant
  // qu'on n'a pas joué le catalogue complet contre un joueur qui n'en a aucun.
  const v = vitesseRelative({ achievements: 'all' })
  assert.ok(v <= 3, `le catalogue complet vaut ×${v.toFixed(2)} — ce n'est plus léger`)
  assert.ok(ACHIEVEMENTS.length >= 200)
})

test('la Patine reste un supplément, jamais le plat principal', () => {
  // Son plafond est ×1,5 sur l'effet des reliques. Si elle valait davantage que
  // le passage commun → légendaire, elle écraserait la boucle de butin.
  const sans = vitesseRelative({ equipped: stuffDeReference() })
  const avec = vitesseRelative({ equipped: stuffDeReference(), patine: 1.5 })
  assert.ok(avec > sans, 'la Patine doit servir à quelque chose')
  assert.ok(avec < sans * 1.6, `la Patine multiplie le stuff par ${(avec / sans).toFixed(2)}`)
})

const moyenne = xs => xs.reduce((a, b) => a + b, 0) / xs.length
const ticksParVague = (parties, zone) => moyenne(parties.map(p => {
  const z = p.run.perZone[zone - 1]
  return z.ticks / z.waves
}))

test('la zone 6 du premier run est un souffle, pas un mur', () => {
  for (const politique of [undefined, 'epargnant']) {
    const [premier] = campagne({ cycles: 1, target: 6, patienceSec: 3600, politique })
    const ratio = ticksParVague(premier, 6) / ticksParVague(premier, 5)
    assert.ok(ratio < 2, `zone 5 → 6 : ×${ratio.toFixed(2)} (${politique ?? 'impatient'})`)
  }
})

test('pousser une zone de plus que le minimum rapporte plus de Gloire par minute', () => {
  const [premier] = campagne({ cycles: 1, target: 6, patienceSec: 3600 })
  const rendement = zone => moyenne(premier.map(p => {
    const vagues = p.run.perZone.slice(0, zone).reduce((a, z) => a + z.waves, 0)
    return gloireGain(vagues, zone) / p.run.perZone[zone - 1].cumulative
  }))
  assert.ok(rendement(6) > rendement(5), `${rendement(6)} contre ${rendement(5)}`)
})

test('l Arbre tient au moins six Croisades à un joueur qui pousse', () => {
  const croisades = campagne({ cycles: 6 })
  const noeuds = moyenne(croisades[5].map(p => p.noeuds))
  assert.ok(noeuds < TREE.length - 2, `arbre à ${noeuds}/${TREE.length} au départ de la sixième Croisade`)
})

test('le premier run est en dents de scie : dur, soulagé, dur, soulagé', () => {
  for (const politique of [undefined, 'epargnant']) {
    const qui = politique ?? 'impatient'
    const [premier] = campagne({ cycles: 1, target: 6, patienceSec: 3600, politique })
    const pas = zone => ticksParVague(premier, zone) / ticksParVague(premier, zone - 1)
    assert.ok(pas(2) <= 0.85, `Soldat, zone 1 → 2 : ×${pas(2).toFixed(2)} (${qui})`)
    assert.ok(pas(3) >= 1.5, `zone 2 → 3 : ×${pas(3).toFixed(2)} (${qui})`)
    assert.ok(pas(4) <= 0.7, `Chevalier, zone 3 → 4 : ×${pas(4).toFixed(2)} (${qui})`)
    assert.ok(pas(5) >= 1.5, `zone 4 → 5 : ×${pas(5).toFixed(2)} (${qui})`)
    assert.ok(pas(6) <= 0.85, `zone 5 → 6 : ×${pas(6).toFixed(2)} (${qui})`)
  }
})

test('le premier run donne une victoire vite sans devenir trivial', () => {
  for (const politique of [undefined, 'epargnant']) {
    const [premier] = campagne({ cycles: 1, target: 5, patienceSec: 3600, politique })
    const secondes = zone => moyenne(premier.map(p => p.run.perZone[zone - 1].cumulative)) * TICK_MS / 1000
    assert.ok(secondes(2) <= 75, `deux premières zones en ${secondes(2).toFixed(0)} s`)
    assert.ok(secondes(5) >= 300, `cinq zones en ${secondes(5).toFixed(0)} s`)
    for (let zone = 1; zone <= 5; zone++) assert.ok(ticksParVague(premier, zone) >= 2.5, `zone ${zone} triviale`)
  }
})

const triviales = parties => moyenne(parties.map(p =>
  p.run.perZone.filter(z => !z.abandoned && z.ticks / z.waves <= 1.2).length))

test('les zones triviales reculent aux Croisades 5 et 6', () => {
  const croisades = campagne({ cycles: 6 })
  assert.ok(triviales(croisades[4]) <= 11, `${triviales(croisades[4])} zones triviales à la cinquième`)
  assert.ok(triviales(croisades[5]) <= 13, `${triviales(croisades[5])} zones triviales à la sixième`)
})

test('avec l avant-garde, la forge laisse peu de zones triviales aux Croisades 5 et 6', () => {
  const croisades = campagne({ cycles: 6, avantGarde: true })
  for (const c of [4, 5]) assert.ok(triviales(croisades[c]) <= 7, `${triviales(croisades[c])} zones triviales, Croisade ${c + 1}`)
})

test('la forge reste un choix d or après la première Croisade, sans la ralentir', () => {
  const part = parties => moyenne(parties.map(p => p.run.state.spentOnForge / p.run.state.goldEarned))
  const croisades = campagne({ cycles: 9 })
  assert.ok(part(croisades[0]) <= 0.1, `${(100 * part(croisades[0])).toFixed(0)} % de l or à la première`)
  for (const c of [2, 3, 4, 5, 6, 7, 8]) {
    assert.ok(part(croisades[c]) >= 0.2, `${(100 * part(croisades[c])).toFixed(0)} % de l or, Croisade ${c + 1}`)
  }
})

test('la forge déplace le front d une zone au plus', () => {
  const front = parties => moyenne(parties.map(p => p.run.state.zonesCleared))
  const [sans, avec] = [false, true].map(forge => campagne({ cycles: 10, seeds: 8, forge }).map(front))
  avec.forEach((f, c) => assert.ok(f - sans[c] <= 1 && f >= sans[c] - 0.5, `Croisade ${c + 1} : ${sans[c]} → ${f}`))
})

test('l avant-garde retire l essentiel des zones triviales sans déplacer le front', () => {
  const [sans, avec] = [false, true].map(avantGarde => campagne({ cycles: 9, avantGarde })[8])
  const front = parties => moyenne(parties.map(p => p.run.state.zonesCleared))
  assert.ok(triviales(avec) <= triviales(sans) / 2, `${triviales(sans)} → ${triviales(avec)} zones triviales`)
  assert.ok(Math.abs(front(avec) - front(sans)) <= 1, `front ${front(sans)} → ${front(avec)}`)
})

const croisadesAvec = visiteurs => campagne({ cycles: 6, seeds: 8, visiteurs })
const dureeMoyenne = parties => moyenne(parties.map(p => p.run.ticks))

test('avec tous les visiteurs attrapés, le premier run garde ses dents de scie', () => {
  for (const politique of [undefined, 'epargnant']) {
    const qui = politique ?? 'impatient'
    const [premier] = campagne({ cycles: 1, seeds: 8, target: 6, patienceSec: 3600, politique, visiteurs: 'tous' })
    const pas = zone => ticksParVague(premier, zone) / ticksParVague(premier, zone - 1)
    assert.ok(pas(3) >= 1.5, `zone 2 → 3 : ×${pas(3).toFixed(2)} (${qui})`)
    assert.ok(pas(4) <= 0.75, `zone 3 → 4 : ×${pas(4).toFixed(2)} (${qui})`)
    assert.ok(pas(5) >= 1.5, `zone 4 → 5 : ×${pas(5).toFixed(2)} (${qui})`)
    assert.ok(pas(6) <= 0.85, `zone 5 → 6 : ×${pas(6).toFixed(2)} (${qui})`)
    const secondes = zone => moyenne(premier.map(p => p.run.perZone[zone - 1].cumulative)) * TICK_MS / 1000
    assert.ok(secondes(5) >= 300, `cinq zones en ${secondes(5).toFixed(0)} s`)
  }
})

test('les élans ne portent pas un run : moins d un cinquième des dégâts et de l or en moyenne', () => {
  const m = partVisiteurs(8)
  assert.ok(m.degatsElan > 0 && m.degatsElan <= 20, `${m.degatsElan.toFixed(1)} % des dégâts`)
  assert.ok(m.orElan > 0 && m.orElan <= 20, `${m.orElan.toFixed(1)} % de l or`)
})

test('les visiteurs, élans compris, raccourcissent une Croisade de 15 % au plus', () => {
  const [sans, avec] = [null, 'tous'].map(croisadesAvec)
  avec.forEach((parties, c) => {
    const ratio = dureeMoyenne(parties) / dureeMoyenne(sans[c])
    assert.ok(ratio >= 0.85, `Croisade ${c + 1} : ×${ratio.toFixed(2)}`)
  })
})

test('chaque Serment se tient avec un Arbre tout juste fini, sans être acquis d avance', () => {
  for (const { id, troupes, cibles } of mesurerSerments()) {
    const minutes = cibles.map(c => moyenne(c.minutes))
    assert.ok(minutes[0] >= 1.3 * moyenne(cibles[0].libre), `${id} : zone ${cibles[0].zone} trop facile, ${minutes[0].toFixed(1)} min`)
    for (const i of [1, 2]) {
      assert.ok(minutes[i] >= 1.3 * minutes[i - 1], `${id} : zone ${cibles[i].zone} à ${minutes[i].toFixed(1)} min après ${minutes[i - 1].toFixed(1)}`)
    }
    assert.ok(minutes[1] <= 12, `${id} : zone ${cibles[1].zone} en ${minutes[1].toFixed(1)} min`)
    assert.ok(minutes[2] <= 20, `${id} : zone ${cibles[2].zone} en ${minutes[2].toFixed(1)} min`)
    assert.ok(troupes.every(n => n === 5), `${id} : ${troupes} types de troupes recrutés`)
  }
})

test('le butin des Croisades suivantes rapproche les Serments sans les donner', () => {
  const [avant, apres] = ['arbre', 'dernier'].map(depuis => mesurerSerments({ depuis }))
  avant.forEach(({ id, cibles }, i) => {
    const [plus, moins] = [cibles, apres[i].cibles].map(c => moyenne(c[2].minutes))
    assert.ok(moins <= plus, `${id} : ${plus.toFixed(1)} → ${moins.toFixed(1)} min`)
    assert.ok(moins >= 6, `${id} : dernier niveau en ${moins.toFixed(1)} min`)
  })
})

test('la Riposte écourte les longs combats de boss, sans les emporter', () => {
  const sansRiposte = TREE.map(n => n.id).filter(id => id !== 'guerre-merveille1')
  const boss = (treeNodes, faille) => {
    const trace = { events: [], waves: [] }
    runUntilZoneCleared(treeNodes, 16, true, {}, 'croisade', { seed: 1, faille, trace, relics: false, actives: false })
    return trace.waves.filter(w => w.boss).reduce((s, w) => s + w.ticks, 0)
  }
  const [fermee, ouverte, riposte] = [boss(sansRiposte, false), boss(sansRiposte, true), boss(TREE.map(n => n.id), true)]
  assert.ok(ouverte < fermee, `faille ouverte : ${fermee} → ${ouverte} coups`)
  assert.ok(riposte < ouverte, `Riposte : ${ouverte} → ${riposte} coups`)
  assert.ok(riposte >= 0.9 * ouverte, `Riposte : ${ouverte} → ${riposte} coups`)
})

const dureeEtFront = parties => ({
  ticks: moyenne(parties.map(p => p.run.ticks)),
  front: moyenne(parties.map(p => p.run.state.zonesCleared)),
})

test('les compagnonnages n allongent aucune Croisade au-delà de 5 % et n en font reculer aucun front', () => {
  const [sans, avec] = [false, true].map(compagnonnages => campagne({ cycles: 7, seeds: 8, compagnonnages }).map(dureeEtFront))
  avec.forEach((c, i) => {
    assert.ok(c.ticks <= sans[i].ticks * 1.05, `Croisade ${i + 1} : ${Math.round(sans[i].ticks)} → ${Math.round(c.ticks)} ticks`)
    assert.ok(c.front >= sans[i].front - 0.1, `Croisade ${i + 1} : front ${sans[i].front} → ${c.front}`)
  })
  assert.ok(avec[2].ticks < sans[2].ticks * 0.97, `la Croisade 3 ne raccourcit pas : ${Math.round(avec[2].ticks)} ticks`)
})

test('lier dès que possible se paie : l ordre des achats reste un choix au premier run', () => {
  const [rendement, empresse] = [true, 'empresse'].map(compagnonnages =>
    dureeEtFront(campagne({ cycles: 1, seeds: 8, target: 5, patienceSec: 3600, compagnonnages })[0]))
  const ecart = (empresse.ticks - rendement.ticks) * TICK_MS / 1000
  assert.ok(ecart >= 15, `seulement ${ecart.toFixed(0)} s entre les deux politiques`)
})

test('un run bien mené finit par sceller plusieurs compagnonnages', () => {
  const croisade = campagne({ cycles: 4 })[3]
  for (const { run } of croisade) {
    assert.ok(run.state.compagnonnages.length >= 3, run.state.compagnonnages.join(', '))
  }
})
