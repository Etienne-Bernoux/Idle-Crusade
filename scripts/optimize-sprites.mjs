#!/usr/bin/env node
// Convertit les sprites PNG (clean, post-chroma-key) en WebP optimisés.
// Idempotent : skip si le .webp est plus récent que le .png source.
//
// Usage : `npm run sprites`
//
// Tailles cibles :
// - Unités / mobs : 512x512 q85 (les sprites sont rendus à ~144px max écran)
// - Décors : 1024x512 q80 (plus large, plus tolérant à la compression)
// - Icônes `relique_*` et `noeud_*` : 256x256 q68, objet recadré et centré

import { readdir, stat } from 'node:fs/promises'
import { join, basename, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const SPRITES_DIR = fileURLToPath(new URL('../src/assets/sprites/', import.meta.url))

// id → { size, quality }. Décors plus larges, qualité un peu plus basse.
const BACKGROUND = { width: 1024, height: 512, quality: 80 }
const ICON = { width: 256, height: 256, quality: 68, centred: true }
const ICON_MARGIN = 12
const PROFILES = {
  foret: BACKGROUND,
  ruines: BACKGROUND,
  chateau: BACKGROUND,
  cathedrale: BACKGROUND,
  enfer: BACKGROUND,
  maudites_marais: BACKGROUND,
  maudites_potence: BACKGROUND,
  maudites_verger: BACKGROUND,
  maudites_necropole: BACKGROUND,
  maudites_coeur: BACKGROUND,
  ombres_fond_seuil: BACKGROUND,
  ombres_fond_galerie: BACKGROUND,
  ombres_fond_bibliotheque: BACKGROUND,
  ombres_fond_theatre: BACKGROUND,
  ombres_fond_nuit: BACKGROUND,
  ecarlate_fleuve: BACKGROUND,
  ecarlate_arene: BACKGROUND,
  ecarlate_forge: BACKGROUND,
  ecarlate_autel: BACKGROUND,
  ecarlate_coeur_monde: BACKGROUND,
  neant_bord_du_monde: BACKGROUND,
  neant_mer_de_cendres: BACKGROUND,
  neant_horloge_brisee: BACKGROUND,
  neant_choeur_du_vide: BACKGROUND,
  neant_pur: BACKGROUND,
  cieux_fond_parvis: BACKGROUND,
  cieux_fond_champs: BACKGROUND,
  cieux_fond_forge: BACKGROUND,
  cieux_fond_choeur: BACKGROUND,
  cieux_fond_trone: BACKGROUND,
  paladin_final: { width: 384, height: 384, quality: 75 },
  paladin_legende: { width: 384, height: 384, quality: 75 },
  __default: { width: 512, height: 512, quality: 85 },
}

function profileFor(spriteName) {
  if (spriteName.startsWith('relique_') || spriteName.startsWith('noeud_')) return ICON
  return PROFILES[spriteName] ?? PROFILES.__default
}

async function iconPipeline(srcPath, { width, height }) {
  const clear = { r: 0, g: 0, b: 0, alpha: 0 }
  const trimmed = await sharp(srcPath).trim({ threshold: 1 }).toBuffer()
  const fitted = await sharp(trimmed)
    .resize(width - 2 * ICON_MARGIN, height - 2 * ICON_MARGIN, { fit: 'contain', background: clear })
    .toBuffer()
  return sharp(fitted).extend({
    top: ICON_MARGIN, bottom: ICON_MARGIN, left: ICON_MARGIN, right: ICON_MARGIN, background: clear,
  })
}

async function shouldRebuild(srcPath, outPath) {
  try {
    const [srcStat, outStat] = await Promise.all([stat(srcPath), stat(outPath)])
    return srcStat.mtimeMs > outStat.mtimeMs
  } catch {
    return true // .webp absent
  }
}

async function main() {
  const files = await readdir(SPRITES_DIR)
  const pngs = files.filter(f => f.endsWith('.png') && !f.endsWith('_raw.png'))

  if (pngs.length === 0) {
    console.log('Aucun sprite .png à traiter.')
    return
  }

  let built = 0
  let skipped = 0

  for (const file of pngs) {
    const name = basename(file, extname(file))
    const srcPath = join(SPRITES_DIR, file)
    const outPath = join(SPRITES_DIR, `${name}.webp`)

    if (!(await shouldRebuild(srcPath, outPath))) {
      skipped += 1
      continue
    }

    const profile = profileFor(name)
    const { width, height, quality } = profile
    const image = profile.centred
      ? await iconPipeline(srcPath, profile)
      : sharp(srcPath).resize(width, height, { fit: 'inside', withoutEnlargement: true })

    await image
      .webp({ quality })
      .toFile(outPath)

    const outStat = await stat(outPath)
    console.log(
      `  ✓ ${name}.png → ${name}.webp ` +
      `(${width}×${height} q${quality}, ${(outStat.size / 1024).toFixed(0)} KB)`,
    )
    built += 1
  }

  console.log(`\nTerminé : ${built} construit${built > 1 ? 's' : ''}, ${skipped} sauté${skipped > 1 ? 's' : ''}.`)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
