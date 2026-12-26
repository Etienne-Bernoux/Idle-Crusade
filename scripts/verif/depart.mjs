import { chromium, ouvrir, save, ck, titre, bilan, jusqua, SAVE } from './_socle.mjs'
import { zoneAt } from '../../src/lib/content.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const bloque = (o = {}) => SAVE({
  gold: 0,
  counts: { paysan: 1, soldat: 0, chevalier: 0, champion: 0, paladin: 0 },
  currentZone: 12,
  zonesUnlocked: 12,
  deepestEver: 12,
  ...o,
})
const heraut = (cible) => `.herald[data-target="${cible}"]`
const debordement = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
const ecrans = [{ width: 1280, height: 900 }, { width: 375, height: 740 }]

for (const vp of ecrans) {
  titre(`1. ${vp.width} : bloqué et la Croisade paie, le héraut la désigne`)
  const { ctx, page, erreurs } = await ouvrir(nav, bloque({ zonesCleared: 11, wavesCleared: 400, legendeDeepest: 12 }), vp)
  ck('héraut sur la Croisade', await jusqua(page, () => page.isVisible(heraut('croisade'))))
  ck('un seul héraut', (await page.locator('.herald').count()) === 1)
  ck('pas de pulsation sur les boutons du header', await page.evaluate(() =>
    [...document.querySelectorAll('.header-btn')].every(b => getComputedStyle(b).animationName === 'none')))
  ck('pas de débordement horizontal', !(await debordement(page)))
  await page.click(heraut('croisade'))
  await page.waitForSelector('.modal')
  ck('les achats sont dessinés', (await page.locator('.achat-sprite').count()) > 0)
  ck('« Va plus loin » est absent', !((await page.textContent('.modal')) ?? '').includes('Va plus loin'))
  ck('pas de débordement dans la fenêtre', !(await debordement(page)))
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/depart-croisade-${vp.width}.png` })
  await ctx.close()
}

for (const vp of ecrans) {
  titre(`2. ${vp.width} : la Croisade ne paie pas, le héraut désigne la Légende`)
  const { ctx, page, erreurs } = await ouvrir(nav, bloque({ zonesCleared: 0, legendeDeepest: 14, deepestEver: 14, biome: 'ombres', voie: 'riche' }), vp)
  ck('héraut sur la Légende', await jusqua(page, () => page.isVisible(heraut('legende'))))
  ck('un seul héraut', (await page.locator('.herald').count()) === 1)
  ck('pas de débordement horizontal', !(await debordement(page)))
  await page.click(heraut('legende'))
  await page.waitForSelector('.niveaux')
  ck('la Légende annonce la perte des compagnonnages', (await page.textContent('.modal')).includes('Tes compagnonnages'))
  ck('les niveaux de Panthéon sont annoncés', ((await page.textContent('.niveaux')) ?? '').includes('niveaux de Panthéon'))
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/depart-legende-${vp.width}.png` })
  await page.locator('.modal-btn.primary', { hasText: 'Légende' }).click()
  ck('retour au biome de départ', await jusqua(page, async () => (await save(page)).biome === 'croisade'))
  ck('retour à la voie directe', (await save(page)).voie === 'directe')
  ck('le héraut est parti', (await page.locator('.herald').count()) === 0)
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('3. Une armée qui avance : pas de héraut')
{
  const { ctx, page, erreurs } = await ouvrir(nav, SAVE({
    counts: { paysan: 5000, soldat: 0, chevalier: 0, champion: 0, paladin: 0 },
    zonesCleared: 11, wavesCleared: 400, legendeDeepest: 12,
  }))
  await page.waitForTimeout(2500)
  ck('aucun héraut', (await page.locator('.herald').count()) === 0)
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('4. Bloqué sans rien à acheter : pas de héraut')
{
  const { ctx, page } = await ouvrir(nav, bloque({ zonesCleared: 0, legendeDeepest: 0 }))
  await page.waitForTimeout(2500)
  ck('aucun héraut', (await page.locator('.herald').count()) === 0)
  await ctx.close()
}

titre('5. De la Gloire en réserve peut acheter : pas de héraut Légende')
{
  const { ctx, page } = await ouvrir(nav, bloque({ zonesCleared: 0, legendeDeepest: 14, deepestEver: 14, gloire: 100000 }))
  await page.waitForTimeout(2500)
  ck('aucun héraut', (await page.locator('.herald').count()) === 0)
  await ctx.close()
}

titre('6. Un boss presque mort n\'appelle pas le héraut')
{
  const zone = zoneAt(12, 'croisade', 1)
  const { ctx, page } = await ouvrir(nav, bloque({
    zonesCleared: 11, wavesCleared: 400, legendeDeepest: 12,
    wave: zone.waves, enemyName: zone.boss.name, enemyHp: 50,
  }))
  await page.waitForTimeout(1200)
  ck('aucun héraut', (await page.locator('.herald').count()) === 0)
  await ctx.close()
}

for (const vp of ecrans) {
  titre(`7. ${vp.width} : la fenêtre de Croisade montre la décision dès l'ouverture`)
  const { ctx, page, erreurs } = await ouvrir(nav, bloque({ zonesCleared: 11, wavesCleared: 400, legendeDeepest: 12 }), vp)
  await page.locator('.header-btn', { hasText: 'Croisade' }).click()
  await page.waitForSelector('.modal')
  await page.waitForTimeout(500)
  const partir = await page.locator('.modal-btn.primary', { hasText: 'Partir' }).boundingBox()
  ck('« Partir en Croisade » est à l\'écran sans défiler', partir.y + partir.height <= vp.height, `${Math.round(partir.y)} sur ${vp.height}`)
  const effets = await page.locator('.achat-effet').allTextContents()
  ck('plusieurs achats, chacun avec son effet', effets.length >= 3 && effets.every(t => t.trim()), String(effets.length))
  const sections = page.locator('details.croisade-section')
  ck('les options sont repliées et disent le choix', await sections.count() >= 1
    && await sections.evaluateAll(ds => ds.every(d => !d.open && d.querySelector('.section-choix')?.textContent.trim())))
  ck('pas de débordement horizontal', !(await debordement(page)))
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

await nav.close()
bilan()
