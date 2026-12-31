import { chromium, ck, titre, bilan, SAVE, ouvrir, save, jusqua } from './_socle.mjs'
import { zoneAt } from '../../src/lib/content.js'

const CAPTURES = process.argv[4] ?? null
const VUES = [{ width: 375, height: 812, hasTouch: true, isMobile: true }, { width: 1280, height: 900 }]
const nav = await chromium.launch({ channel: 'chrome', headless: true })

const cliche = async (page, nom, vue) => {
  if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/${nom}-${vue.width}.png` })
}
const partie = (o = {}) => SAVE({
  currentZone: 1, zonesUnlocked: 5, deepestEver: 20, zonesCleared: 5, wavesCleared: 70,
  legendeDeepest: 14, legendeCount: 1, counts: { paysan: 20, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }, ...o,
})
const cieux = (o = {}) => partie({ biome: 'cieux', legendBiomes: ['cieux'], ...o })
const annonces = (page) => page.locator('.telegraph-tell')
const deborde = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
const petit = (page, racine) => page.evaluate(racine => [...document.querySelectorAll(`${racine} *`)]
  .filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length)
  .filter(e => parseFloat(getComputedStyle(e).fontSize) < 12).map(e => e.textContent.trim()), racine)
const hauteur = (page, sel) => page.locator(sel).first().boundingBox().then(b => Math.round(b.height))

for (const vue of VUES) {
  titre(`1. ${vue.width} : la carte d'achat`)
  const { ctx, page, erreurs } = await ouvrir(nav, partie({ legendePoints: 130 }), vue)
  await page.locator('.header-btn', { hasText: 'Légende' }).click()
  await page.getByRole('tab', { name: 'Troupes', exact: true }).click()
  const bouton = page.locator('.biome-cieux .acheter')
  await bouton.scrollIntoViewIfNeeded()
  const boite = await bouton.boundingBox()
  ck('la cible fait au moins 44 px', boite.height >= 44, `${Math.round(boite.height)} px`)
  ck('aucun texte sous 12 px', (await petit(page, '.biome-cieux')).length === 0)
  ck('pas de débordement horizontal', (await deborde(page)) <= 0)
  await cliche(page, 'achat', vue)
  await bouton.click()
  await page.locator('.biome-cieux .confirmer').click()
  ck('acheté et 100 points dépensés', await jusqua(page, async () => {
    const s = await save(page)
    return s.legendBiomes?.includes('cieux') && s.legendePoints === 30
  }))
  ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
  await ctx.close()

  for (const [etat, o] of [['ferme', {}], ['ouvert', { legendBiomes: ['cieux'] }]]) {
    titre(`2. ${vue.width} : le choix du biome, ${etat}`)
    const { ctx, page, erreurs } = await ouvrir(nav, partie(o), vue)
    await page.locator('.header-btn', { hasText: 'Croisade' }).click()
    await page.locator('.section-biomes summary').click()
    const option = page.locator('.biome-option', { hasText: 'Les Cieux en guerre' })
    await option.scrollIntoViewIfNeeded()
    ck(etat === 'ferme' ? 'verrouillé avec ce qui l\'ouvre' : 'choisissable', etat === 'ferme'
      ? await option.isDisabled() && (await option.textContent()).includes('100 points de Légende')
      : await option.isEnabled())
    ck('pas de débordement horizontal', (await deborde(page)) <= 0)
    await cliche(page, `choix-${etat}`, vue)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  titre(`3. ${vue.width} : un ennemi ordinaire annonce`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, cieux({ counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 } }), vue)
    const place = '.telegraph-place'
    await page.waitForTimeout(2000)
    ck('intact, il n\'annonce rien', (await annonces(page).count()) === 0)
    const avant = await hauteur(page, place)
    await page.locator('button.enemy-sprite').click({ force: true })
    ck('blessé, il annonce', await jusqua(page, async () => (await annonces(page).count()) === 1))
    const tell = await annonces(page).textContent()
    ck('sans parler de boss', !tell.includes('boss'), tell)
    const apres = await hauteur(page, place)
    ck('l\'annonce tient dans la place réservée', apres === avant, `${avant} px puis ${apres} px`)
    ck('pas de débordement horizontal', (await deborde(page)) <= 0)
    await cliche(page, 'annonce-ennemi', vue)
    const debut = Date.now()
    await jusqua(page, async () => (await annonces(page).count()) === 0, { pas: 100, max: 150 })
    const duree = (Date.now() - debut) / 1000
    ck('la fenêtre dure environ 8 s', duree > 6 && duree < 10, `${duree} s`)
    await page.waitForTimeout(2000)
    ck('une seule annonce par ennemi', (await annonces(page).count()) === 0)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  titre(`4. ${vue.width} : rien n'est compté hors écran`)
  {
    const boss = zoneAt(1, 'cieux').boss
    const { ctx, page, erreurs } = await ouvrir(nav, cieux({
      wave: zoneAt(1, 'cieux').waves, enemyName: boss.name, enemyHp: Math.floor(boss.hpMax * 0.7), bossFired: [],
    }), vue)
    ck('le boss annonce', await jusqua(page, async () => (await annonces(page).count()) === 1))
    ck('le boss est nommé boss ou voile', /boss|voile/i.test(await annonces(page).textContent()))
    await cliche(page, 'boss', vue)
    await page.evaluate(() => Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }))
    await page.waitForTimeout(8000)
    await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
    const s = await save(page)
    ck('l\'annonce attend, aucune manquée', s.bossPending !== null && (s.bossMissed ?? []).length === 0, `${s.bossPending} ${s.bossTicksLeft}`)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
}

await nav.close()
bilan()
