import { chromium, ouvrir, ck, titre, bilan, jusqua, SAVE } from './_socle.mjs'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const armee = { paladin: 3, champion: 20, chevalier: 150, soldat: 300, paysan: 1000 }
const partie = (zone) => SAVE({
  gold: 0, counts: armee, currentZone: zone, zonesUnlocked: zone, zonesCleared: zone - 1, deepestEver: zone - 1,
})
const ECRANS = [{ width: 1280, height: 900 }, { width: 375, height: 740 }]

const gene = (page) => page.evaluate(() => {
  const barre = document.querySelector('.sablier').getBoundingClientRect()
  const touche = (b) => barre.left < b.right - 1 && barre.right > b.left + 1 && barre.top < b.bottom - 1 && barre.bottom > b.top + 1
  const couverts = ['.puce-regle', '.jeton', '.jetons-total', '.actives', '.hp-bar', '.enemy-name', '.zone-header', '.tambour', '.army-figure']
    .filter(s => [...document.querySelectorAll(s)].some(el => touche(el.getBoundingClientRect())))
  if (barre.left < 0 || barre.right > window.innerWidth || barre.width < 100) couverts.push(`barre ${Math.round(barre.left)}-${Math.round(barre.right)}`)
  return couverts
})

const reste = (page) => page.locator('.sablier-barre span').evaluate(el => parseFloat(el.style.width))

for (const [zone, pastille] of [[16, '⌛ 12 s par ennemi'], [21, 'au combat · ⌛ 12 s']]) {
  for (const vp of ECRANS) {
    titre(`zone ${zone} — ${vp.width}px`)
    const { ctx, page, erreurs } = await ouvrir(nav, partie(zone), vp)
    await jusqua(page, async () => await page.locator('.sablier').count() === 1)
    const puce = (await page.locator('.puce-regle').textContent()).replace(/\s/g, ' ')
    ck('la pastille annonce la regle du tour', puce.includes(pastille), puce.trim())
    const genes = await gene(page)
    ck('la barre de sable tient a l ecran sans rien couvrir', genes.length === 0, genes.join(', '))
    const debord = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    ck('pas de debordement horizontal', debord <= 0, String(debord))

    if (vp.width <= 600 && await page.locator('.jeton').count()) {
      const marge = await page.evaluate(() => Math.round(document.querySelector('.actives').getBoundingClientRect().top - Math.max(...[...document.querySelectorAll('.jeton')].map(j => j.getBoundingClientRect().bottom))))
      ck('les jetons restent au-dessus de la barre des competences', marge >= 0, String(marge))
    }

    const plein = await reste(page)
    await jusqua(page, async () => await reste(page) < plein - 20)
    ck('le sable coule pendant le combat', await reste(page) < plein, `${plein} -> ${await reste(page)}`)

    await page.locator('.header-btn', { hasText: 'Réglages' }).click()
    const fige = await reste(page)
    await page.waitForTimeout(2000)
    ck('le sable s arrete sous une fenetre', await reste(page) === fige, `${fige} -> ${await reste(page)}`)
    await page.keyboard.press('Escape')
    await page.locator('.modal-backdrop').waitFor({ state: 'detached', timeout: 3000 }).catch(() => page.locator('.modal-btn').last().click())

    const ecoule = page.getByText('Le sable est écoulé')
    await jusqua(page, async () => await ecoule.count() > 0, { pas: 200, max: 100 })
    ck('le verre vide est annonce', await ecoule.count() > 0)
    const boite = await ecoule.count() ? await ecoule.first().boundingBox() : null
    ck('l annonce tient dans l ecran', !!boite && boite.x >= 0 && boite.x + boite.width <= vp.width, boite && `${Math.round(boite.x)} + ${Math.round(boite.width)}`)
    ck('le verre double', (await page.locator('.sablier-double').allTextContents()).join() === '×2')
    ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }
}

await nav.close()
bilan()
