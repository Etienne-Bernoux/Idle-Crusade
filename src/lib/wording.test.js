import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { ACHIEVEMENTS } from './achievements.js'
import { ACTIVES } from './actives.js'
import { BIOMES } from './biomes.js'
import { TELEGRAPHS } from './boss.js'
import { ENEMY_TYPES } from './combat.js'
import { COMPAGNONNAGES } from './compagnonnages.js'
import { CARTES } from './conseil.js'
import { TROOPS } from './content.js'
import { ELANS } from './elan.js'
import { TROOP_LEGENDS } from './legende-troupes.js'
import { PANTHEON } from './legende.js'
import { RELIQUES, effectLabel } from './reliques.js'
import { ROLES, techniqueLine } from './roles.js'
import { VOIES } from './route.js'
import { SERMENTS } from './serments.js'
import { treeView } from './tree-view.js'
import { BRANCHES, TREE } from './tree.js'
import { VISITEURS } from './visiteur.js'
import { VOEUX } from './voeux.js'

const BANNED = [
  /\b(tiers?|slots?|cooldown|run|dps|prestiges?|constructs?|invocations?|battements?)\b/i,
  /\b(les|tes|des|un|le|ton|ses|de)\s+(pouvoirs?|actifs?)\b/i,
  /\bd['’]actifs?\b/i,
  /(^|[^\u202f])%/,
  /\d ?s(?![\p{L}])/u,
]

const faults = texts => texts.flatMap(([where, text]) =>
  BANNED.filter(rule => rule.test(text)).map(rule => `${where}: ${text} (${rule})`))

const pick = (where, items, keys) => items.flatMap(item =>
  keys.filter(key => typeof item[key] === 'string').map(key => [`${where}.${key}`, item[key]]))

const allOwned = TREE.map(n => n.id)

test('no catalogue text drifts from the glossary', () => {
  const texts = [
    ...pick('tree', TREE, ['name', 'desc', 'limbName']),
    ...pick('echo', treeView(allOwned).nodes, ['name', 'desc']),
    ...pick('branch', BRANCHES, ['name', 'desc']),
    ...pick('voeu', Object.values(VOEUX), ['name', 'renoncement', 'contrepartie']),
    ...pick('serment', Object.values(SERMENTS), ['name', 'sceau', 'regle', 'rappel']),
    ...pick('relic', Object.values(RELIQUES), ['name']),
    ...Object.values(RELIQUES).map(r => ['relic.effect', `${r.effect.base}${effectLabel(r.effect)}`]),
    ...pick('road', Object.values(VOIES), ['nom', 'desc']),
    ...pick('boss', Object.values(TELEGRAPHS), ['name', 'tell']),
    ...pick('achievement', ACHIEVEMENTS, ['name', 'desc', 'short']),
    ...pick('active', ACTIVES, ['name', 'desc']),
    ...pick('biome', BIOMES, ['name', 'desc', 'ruleName', 'ruleDesc']),
    ...pick('role', Object.values(ROLES), ['name', 'desc', 'unit']),
    ...pick('troop', Object.values(TROOPS), ['name', 'hint']),
    ...pick('enemy', Object.values(ENEMY_TYPES), ['name', 'plural']),
    ...pick('elan', Object.values(ELANS), ['nom', 'stat']),
    ...pick('compagnonnage', COMPAGNONNAGES, ['name']),
    ...pick('pantheon', PANTHEON, ['name', 'desc']),
    ...pick('legendTroop', TROOP_LEGENDS, ['name', 'skin', 'desc']),
    ...Object.entries(ROLES).flatMap(([id, role]) => role.ranks.flatMap((name, i) => [['role.rank', name], ['role.technique', techniqueLine(id, i + 1)]])),
    ...pick('visitor', Object.values(VISITEURS), ['label']),
    ...pick('conseil', Object.values(CARTES), ['titre', 'texte']),
    ...pick('conseil.choice', Object.values(CARTES).flatMap(c => [c.a, c.b]), ['label']),
  ]
  assert.deepEqual(faults(texts), [])
})

const markupTexts = source => {
  const markup = source
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#8239;/g, '\u202f')
    .replace(/&nbsp;/g, '\u00a0')
  let bare = markup
  for (let before = ''; before !== bare;) {
    before = bare
    bare = bare.replace(/\{[^{}]*\}/g, ' ')
  }
  const labels = [...bare.matchAll(/(?:title|aria-label|alt)="([^"]*)"/g)].map(m => m[1])
  return labels.concat(bare.replace(/<[^>]*>/g, '\n').split('\n')).map(t => t.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, '')).filter(Boolean)
}

test('no component markup drifts from the glossary', () => {
  const src = new URL('../', import.meta.url)
  const files = ['App.svelte', ...readdirSync(new URL('components/', src)).map(f => `components/${f}`)]
  const texts = files.flatMap(f => markupTexts(readFileSync(new URL(f, src), 'utf8')).map(t => [f, t]))
  assert.deepEqual(faults(texts), [])
})
