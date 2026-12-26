import { chromium, ouvrir, save, ck, titre, bilan, jusqua, SAVE } from './_socle.mjs'
import { zoneAt } from '../../src/lib/content.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const pret = (o = {}) => SAVE({
  gold: 0,
  counts: { paysan: 1, soldat: 0, chevalier: 0, champion: 0, paladin: 0 },
  currentZone: 12, zonesUnlocked: 12, deepestEver: 12, legendeDeepest: 12,
  zonesCleared: 11, wavesCleared: 400,
  ...o,
})
const croisade = (page) => page.locator('.header-btn', { hasText: 'Croisade' }).first()
const debordement = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)

for (const vp of [{ width: 1280, height: 900 }, { width: 375, height: 740 }]) {
  titre(`1. ${vp.width} : record zone 12, l avant-garde est offerte et mène en zone 6`)
  const { ctx, page, erreurs } = await ouvrir(nav, pret(), vp)
  await croisade(page).click()
  await page.waitForSelector('.modal')
  await page.locator('.section-biomes summary').click()
  ck('deux départs proposés', (await page.locator('.depart-option').count()) === 2)
  ck('la zone 1 est le choix par défaut', ((await page.textContent('.depart-option.picked')) ?? '').includes('Zone 1'))
  ck('l avant-garde nomme la zone 6', ((await page.textContent('.modal')) ?? '').includes(`zone 6, ${zoneAt(6).name}`))
  const petits = await page.evaluate(() => [...document.querySelectorAll('.depart-option')].filter(b => b.getBoundingClientRect().height < 44).length)
  ck('les deux choix sont tapables', petits === 0)
  ck('pas de débordement dans la fenêtre', !(await debordement(page)))
  await page.locator('.depart-option', { hasText: 'Avant-garde' }).click()
  ck('l avant-garde est retenue', ((await page.textContent('.depart-option.picked')) ?? '').includes('Avant-garde'))
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/avantgarde-${vp.width}.png` })
  await page.locator('.modal-btn.primary', { hasText: 'Croisade' }).click()
  ck('le run repart en zone 6', await jusqua(page, async () => (await save(page)).currentZone === 6))
  const s = await save(page)
  ck('cinq zones comptées comme conquises', s.zonesCleared === 5 && s.zonesUnlocked === 6 && s.runDepart === 6)
  ck('aucune vague comptée', s.wavesCleared <= 1)
  ck('l or des zones sautées est versé', s.gold > 1000000, String(s.gold))
  ck('le décor est celui de la zone 6', ((await page.textContent('.zone-name')) ?? '').includes(zoneAt(6).name))
  ck('la Croisade est refermée', !(await croisade(page).evaluate(b => b.classList.contains('ready'))))
  await jusqua(page, async () => (await page.locator('.modal').count()) === 0)
  await croisade(page).click()
  await page.waitForSelector('.crusade-progress')
  ck('zéro zone jouée sur cinq', ((await page.textContent('.crusade-progress')) ?? '').replace(/\s+/g, ' ').includes('0 / 5'))
  ck('le seuil nomme la zone 10', ((await page.textContent('.crusade-locked')) ?? '').includes(zoneAt(10).name))
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('2. Le départ avancé survit au rechargement')
{
  const { ctx, page } = await ouvrir(nav, pret({ currentZone: 8, zonesUnlocked: 8, zonesCleared: 7, runDepart: 6, wavesCleared: 30 }))
  ck('deux zones jouées : Croisade fermée', !(await croisade(page).evaluate(b => b.classList.contains('ready'))))
  await ctx.close()
}
{
  const { ctx, page } = await ouvrir(nav, pret({ currentZone: 11, zonesUnlocked: 11, zonesCleared: 10, runDepart: 6, wavesCleared: 90 }))
  ck('cinq zones jouées : Croisade ouverte', await croisade(page).evaluate(b => b.classList.contains('ready')))
  await ctx.close()
}

titre('3. Record trop court ou autre biome : pas d avant-garde')
{
  const { ctx, page } = await ouvrir(nav, pret({ currentZone: 9, zonesUnlocked: 9, deepestEver: 9, legendeDeepest: 9, zonesCleared: 8 }))
  await croisade(page).click()
  await page.waitForSelector('.modal')
  ck('record zone 9 : aucun choix de départ', (await page.locator('.depart-option').count()) === 0)
  await ctx.close()
}
{
  const { ctx, page } = await ouvrir(nav, pret())
  await croisade(page).click()
  await page.waitForSelector('.modal')
  await page.locator('.section-biomes summary').click()
  const autre = page.locator('.biome-option:not(.depart-option):not([disabled])').nth(1)
  await autre.click()
  ck('autre biome choisi : le choix de départ disparaît', await jusqua(page, async () => (await page.locator('.depart-option').count()) === 0))
  await ctx.close()
}

await nav.close()
bilan()
