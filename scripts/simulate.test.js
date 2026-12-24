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
import { meilleurStuff, vitesseRelative, campagne } from './simulate.mjs'
import { ACHIEVEMENTS } from '../src/lib/achievements.js'
import { TREE } from '../src/lib/tree.js'
import { gloireGain } from '../src/lib/prestige.js'

// Plafond du butin : 4 slots légendaires forgés à fond, portés 40 h. Mesuré à
// ×5,1. La borne du test est plus large que la mesure, à dessein — elle n'est
// pas là pour geler un chiffre, mais pour crier si une relique ajoutée demain
// fait passer le stuff maximal de ×5 à ×20.
const PLAFOND_BUTIN = 8

test('un stuff de reliques maximal ne dépasse pas le plafond de butin', () => {
  const v = vitesseRelative({ equipped: meilleurStuff('tout'), patine: 1.5 })
  assert.ok(v <= PLAFOND_BUTIN, `stuff maximal à ×${v.toFixed(2)}, plafond ×${PLAFOND_BUTIN}`)
  // Et il doit valoir quelque chose, sinon le loot ne sert à rien.
  assert.ok(v >= 3, `stuff maximal à seulement ×${v.toFixed(2)}`)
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
  const sans = vitesseRelative({ equipped: meilleurStuff('tout') })
  const avec = vitesseRelative({ equipped: meilleurStuff('tout'), patine: 1.5 })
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

test('l Arbre tient au moins cinq Croisades à un joueur qui pousse', () => {
  const croisades = campagne({ cycles: 5 })
  const noeuds = moyenne(croisades[4].map(p => p.noeuds))
  assert.ok(noeuds < TREE.length, `arbre à ${noeuds}/${TREE.length} au départ de la cinquième Croisade`)
})
