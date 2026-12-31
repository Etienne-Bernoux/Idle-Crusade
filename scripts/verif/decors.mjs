import { chromium, ck, titre, bilan, SAVE, ouvrir, jusqua } from './_socle.mjs'
import { THEME_COUNT, zoneAt } from '../../src/lib/content.js'
import { BIOMES, LEGEND_BIOMES, biomeEffects } from '../../src/lib/biomes.js'

const CAPTURES = process.env.CAPTURES
const VIEWPORTS = [{ width: 1280, height: 900 }, { width: 375, height: 740 }]
const SANS_ARMEE = { paysan: 0, soldat: 0, chevalier: 0, champion: 0 }

const ILLUSTRES = BIOMES.map(b => b.id)
  .flatMap(biome => Array.from({ length: THEME_COUNT }, (_, i) => [biome, i + 1]))

const navigateur = await chromium.launch()

async function lire(page) {
  return page.evaluate(async () => {
    const img = document.querySelector('.enemy-sprite img.sprite-img')
    const combat = document.querySelector('.combat')
    const fond = getComputedStyle(combat).getPropertyValue('--zone-bg')
    const url = /url\(["']?([^"')]+)/.exec(fond)?.[1] ?? null
    const fondCharge = url
      ? await new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth); i.onerror = () => res(0); i.src = url })
      : 0
    const box = img?.getBoundingClientRect()
    return {
      nom: document.querySelector('.enemy-name')?.textContent.trim(),
      sprite: img ? img.naturalWidth : 0,
      largeur: box ? Math.round(box.width) : 0,
      dansEcran: box ? box.left >= 0 && box.right <= innerWidth : false,
      fondCharge,
      deborde: document.documentElement.scrollWidth - innerWidth,
    }
  })
}

for (const viewport of VIEWPORTS) {
  titre(`Décors et bestiaire · ${viewport.width} px`)
  for (const [biome, n] of ILLUSTRES) {
    const zone = zoneAt(n, biome, biomeEffects(biome).waveMult)
    for (const wave of [1, zone.waves]) {
      const attendu = wave === zone.waves ? zone.boss.name : null
      const { ctx, page, erreurs } = await ouvrir(navigateur, SAVE({
        counts: SANS_ARMEE, gold: 0, currentZone: n, zonesUnlocked: 5, wave, biome, deepestEver: 999, legendBiomes: LEGEND_BIOMES.map(b => b.id),
      }), viewport)
      await jusqua(page, async () => (await lire(page)).sprite > 0)
      const vu = await lire(page)
      const qui = `${biome} zone ${n} ${attendu ? 'boss' : 'mob'} (${vu.nom})`
      ck(`${qui} : sprite chargé`, vu.sprite > 0, `${vu.sprite} px source, ${vu.largeur} px à l'écran`)
      ck(`${qui} : sprite dans l'écran`, vu.dansEcran)
      ck(`${qui} : décor illustré chargé`, vu.fondCharge > 0, `${vu.fondCharge} px`)
      ck(`${qui} : aucun débordement horizontal`, vu.deborde <= 0, `${vu.deborde} px`)
      if (attendu) ck(`${qui} : c'est bien le boss`, vu.nom === attendu, `attendu ${attendu}`)
      ck(`${qui} : aucune erreur console`, erreurs.length === 0, erreurs[0] ?? '')
      if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/${biome}-z${n}-${attendu ? 'boss' : 'mob'}-${viewport.width}.png` })
      await ctx.close()
    }
  }
}

await navigateur.close()
bilan()
