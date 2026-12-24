import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const RACINE = fileURLToPath(new URL('.', import.meta.url))
const VOCABULAIRE = JSON.parse(readFileSync(join(RACINE, 'vocabulaire.json'), 'utf8'))
const COMMUN = '_commun'

const fichiers = readdirSync(RACINE, { recursive: true, withFileTypes: true })
  .filter(f => f.isFile())
  .map(f => join(f.parentPath, f.name))
  .map(chemin => ({ chemin, nom: chemin.slice(RACINE.length), texte: readFileSync(chemin, 'utf8') }))
const domaineDe = (nom) => nom.split('/')[0]
const features = fichiers.filter(f => f.nom.endsWith('.feature'))
const scripts = fichiers.filter(f => /\.js$/.test(f.nom) && !f.nom.endsWith('.test.js'))
const etapes = scripts.filter(f => f.nom.endsWith('.steps.js') || f.nom === `${COMMUN}/pas-communs.js`)

const proprietaires = Object.entries(VOCABULAIRE)
  .flatMap(([domaine, mots]) => mots.map(mot => ({ domaine, mot })))

function proprietaireDe(mot) {
  return proprietaires.find(p => p.mot.endsWith('*')
    ? mot.startsWith(p.mot.slice(0, -1))
    : mot === p.mot || mot === `${p.mot}s` || mot === `${p.mot}x`)?.domaine
}

function domainesCites(phrase) {
  return phrase
    .replace(/\{[^}]*\}/g, ' ')
    .toLowerCase()
    .split(/[^\p{L}-]+/u)
    .map(proprietaireDe)
    .filter(Boolean)
}

function definitions({ nom, texte }) {
  const appels = texte.match(/\b(?:Given|When|Then)\(/g) ?? []
  const lues = [...texte.matchAll(/\b(?:Given|When|Then)\('((?:\\.|[^'\\])*)'/g)].map(m => m[1].replace(/\\'/g, '\''))
  assert.equal(lues.length, appels.length, `${nom} : une étape se déclare par une phrase entre guillemets simples, pas une expression régulière`)
  return lues
}

test('chaque mot réservé appartient à un seul domaine', () => {
  for (const { domaine, mot } of proprietaires) {
    assert.equal(proprietaireDe(mot.replace('*', '')), domaine, `« ${mot} » est revendiqué deux fois`)
  }
})

test('chaque dossier de features est un domaine déclaré', () => {
  const dossiers = readdirSync(RACINE, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)
  for (const d of dossiers) assert.ok(d === COMMUN || VOCABULAIRE[d], `« ${d} » manque à vocabulaire.json`)
})

test('le premier mot réservé d\'une étape est celui de son domaine', () => {
  for (const f of etapes) {
    const domaine = domaineDe(f.nom)
    for (const phrase of definitions(f)) {
      const [premier] = domainesCites(phrase)
      const attendu = domaine === COMMUN ? undefined : domaine
      assert.equal(premier, attendu, `${f.nom} : « ${phrase} »`)
    }
  }
})

test('aucune étape n\'accepte un texte non délimité', () => {
  for (const f of etapes) {
    for (const phrase of definitions(f)) assert.doesNotMatch(phrase, /\{(word)?\}/, `${f.nom} : « ${phrase} »`)
  }
})

test('les étapes ne portent ni commentaire ni point-virgule', () => {
  for (const f of scripts) {
    f.texte.split('\n').forEach((ligne, i) => {
      assert.doesNotMatch(ligne, /^\s*(\/\/|\/\*)|\s\/\/ |;$/, `${f.nom}:${i + 1}`)
    })
  }
})

test('les scénarios sont écrits en français, sans vocabulaire de code', () => {
  for (const f of features) {
    assert.match(f.texte, /^# language: fr\n/, `${f.nom} doit commencer par « # language: fr »`)
    f.texte.split('\n').slice(1).filter(l => !l.trim().startsWith('@')).forEach((ligne, i) => {
      assert.doesNotMatch(ligne, /\p{Ll}\p{Lu}|\p{L}\(|\p{L}_\p{L}|(^|\s)[.#]\p{L}|=>|\.js\b/u, `${f.nom}:${i + 2}`)
    })
  }
})
