import { chromium, ouvrir, save, ck, titre, bilan, jusqua, SAVE } from './_socle.mjs'
import { COMPAGNONNAGES } from '../../src/lib/compagnonnages.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const captures = process.argv[4]
const vues = [{ width: 1280, height: 900 }, { width: 375, height: 740 }]
const armee = { paysan: 40, soldat: 25, chevalier: 15, champion: 0, paladin: 0 }
const prix = Object.fromEntries(COMPAGNONNAGES.map(c => [c.id, c.price]))

const genesDesFanions = (page) => page.evaluate(() => {
  const touche = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1
  const cibles = ['.enemy-sprite', '.hp-bar', '.hp-label', '.enemy-name', '.quest', '.zone-header']
  return [...document.querySelectorAll('.fanion-corde, .fanion-drap')].flatMap(el => {
    const r = el.getBoundingClientRect()
    const couverts = cibles.filter(s => [...document.querySelectorAll(s)].some(c => touche(r, c.getBoundingClientRect())))
    if (r.left < 0 || r.right > window.innerWidth) couverts.push('hors ecran')
    return couverts
  })
})

const relie = (page, id) => page.evaluate((id) => {
  const corde = document.querySelector(`.fanion-corde[data-lien="${id}"]`)
  if (!corde) return false
  const c = corde.getBoundingClientRect()
  const paires = { milice: ['paysan', 'soldat'], ecuyers: ['paysan', 'chevalier'], lances: ['soldat', 'chevalier'] }
  return paires[id].every(troupe => {
    const r = document.querySelector(`.army-rank[data-troop="${troupe}"]`).getBoundingClientRect()
    const centre = (r.left + r.right) / 2
    return centre >= c.left - 3 && centre <= c.right + 3 && c.top < r.bottom
  })
}, id)

for (const vp of vues) {
  titre(`Achat des compagnonnages — ${vp.width}px`)
  const { ctx, page, erreurs } = await ouvrir(nav, SAVE({ gold: 5_000_000, counts: armee, zonesUnlocked: 4 }), vp)
  ck('trois paires proposees avec trois troupes', await page.locator('.lien').count() === 3)
  ck('aucun fanion avant l achat', await page.locator('.fanion-corde').count() === 0)
  const hauteurs = await page.locator('.lien-achat').evaluateAll(els => els.map(e => e.getBoundingClientRect().height))
  ck('boutons d au moins 44 px', hauteurs.length === 3 && hauteurs.every(h => h >= 44), hauteurs.join(', '))
  const lignes = await page.locator('.lien').evaluateAll(els => els.map(e => Math.round(e.getBoundingClientRect().height)))
  ck('une ligne par paire a sceller', lignes.every(h => h <= 64), lignes.join(', '))
  const coupes = await page.locator('.lien-nom').evaluateAll(els => els.filter(e => e.scrollWidth > e.clientWidth).length)
  ck('aucun nom de lien coupe', coupes === 0, String(coupes))
  const promesses = await page.locator('.lien-gain').allTextContents()
  ck('le gain se lit comme une promesse', promesses.length === 3 && promesses.every(t => t.trim().startsWith('→')), promesses.join(' / '))
  const actions = await page.locator('.lien-achat').allTextContents()
  ck('le bouton nomme son action', actions.every(t => t.includes('Sceller')), actions.join(' / '))
  const tailles = await page.locator('.lien img').evaluateAll(els => els.map(e => Math.round(e.getBoundingClientRect().height)))
  ck('les troupes font au moins 28 px', tailles.length > 0 && tailles.every(h => h >= 28), tailles.join(', '))
  if (captures) {
    await page.locator('.liens').screenshot({ path: `${captures}/caserne-ouverte-${vp.width}.png` })
  }
  const dpsAvant = await page.locator('.unit', { hasText: 'Paysan' }).first().locator('.unit-stats').innerText()
  for (const id of ['milice', 'ecuyers', 'lances']) {
    await page.locator(`.lien[data-lien="${id}"] .lien-achat`).click()
  }
  const dpsApres = await page.locator('.unit', { hasText: 'Paysan' }).first().locator('.unit-stats').innerText()
  ck('le paysan frappe plus fort', dpsAvant !== dpsApres, `${dpsAvant} / ${dpsApres}`)
  await jusqua(page, async () => (await save(page)).compagnonnages?.length === 3)
  const s = await save(page)
  ck('les trois sont sauves', s.compagnonnages?.length === 3, JSON.stringify(s.compagnonnages))
  ck('un fanion par lien', await page.locator('.fanion-corde').count() === 3)
  for (const id of ['milice', 'ecuyers', 'lances']) {
    ck(`le fanion ${id} relie ses deux rangs`, await relie(page, id))
  }
  const bloc = await page.locator('.liens').evaluate(e => Math.round(e.getBoundingClientRect().height))
  ck('les liens scelles tiennent en une bande', bloc <= 90, String(bloc))
  const noms = await page.locator('.lien-nom-scelle').allTextContents()
  ck('un lien scellé garde son nom', noms.length === 3 && await page.locator('.lien-nom-scelle').first().isVisible(), noms.join(' / '))
  const genes = await genesDesFanions(page)
  ck('les fanions ne couvrent rien et restent a l ecran', genes.length === 0, [...new Set(genes)].join(', '))
  const debord = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  ck('pas de debordement horizontal', debord <= 0, String(debord))
  if (captures) {
    await page.locator('.liens').screenshot({ path: `${captures}/caserne-${vp.width}.png` })
  }
  await page.reload()
  await page.waitForSelector('.game')
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

for (const width of [375, 768, 1100, 1280]) {
  titre(`Fanions et Sceaux — ${width}px`)
  const { ctx, page } = await ouvrir(nav, SAVE({
    counts: armee, zonesUnlocked: 4, compagnonnages: ['milice', 'ecuyers', 'lances'],
    sceaux: { pelerin: 15, mains: 17, solde: 17 },
  }), { width, height: width === 375 ? 740 : 900 })
  await page.waitForTimeout(1200)
  ck('trois Sceaux et trois fanions', await page.locator('.standard').count() === 3 && await page.locator('.fanion-corde').count() === 3)
  const croisements = await page.evaluate(() => {
    const touche = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1
    const boites = s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect())
    const fanions = boites('.fanion-corde, .fanion-drap')
    const sceaux = boites('.standard > :not(.standard-hampe)')
    return fanions.filter(f => sceaux.some(s => touche(f, s))).length
  })
  ck('aucun fanion sur un Sceau', croisements === 0, String(croisements))
  const genes = await genesDesFanions(page)
  ck('les fanions ne couvrent rien sous les Sceaux', genes.length === 0, [...new Set(genes)].join(', '))
  if (captures) {
    await page.locator('.army').evaluate(el => el.scrollIntoView({ block: 'center' }))
    await page.screenshot({ path: `${captures}/champ-${width}.png` })
  }
  await ctx.close()
}

titre('Prix, seuil et Croisade')
{
  const { ctx, page } = await ouvrir(nav, SAVE({ gold: prix.milice - 1, counts: { ...armee, soldat: 9, chevalier: 0 }, zonesUnlocked: 2 }))
  ck('sous le seuil le bouton est inactif', await page.locator('.lien[data-lien="milice"] .lien-achat').isDisabled())
  ck('le seuil est expliqué en toutes lettres', await page.locator('.lien-regle').count() === 1
    && (await page.textContent('.lien-regle')).includes('10 de chaque troupe'))
  await ctx.close()
}
{
  const { ctx, page } = await ouvrir(nav, SAVE({ counts: armee, zonesUnlocked: 8, zonesCleared: 7, deepestEver: 7, compagnonnages: ['milice'] }))
  ck('le lien sauve revient', await page.locator('.fanion-corde').count() === 1)
  await page.locator('.header-btn', { hasText: 'Croisade' }).click()
  await page.locator('.modal-btn.primary', { hasText: 'Partir en Croisade' }).click()
  await jusqua(page, async () => (await save(page)).compagnonnages?.length === 0)
  ck('la Croisade rompt les compagnonnages', (await save(page)).compagnonnages?.length === 0)
  ck('plus aucun fanion une fois l armee partie', await jusqua(page, async () => await page.locator('.fanion-corde').count() === 0))
  await ctx.close()
}

await nav.close()
bilan()
