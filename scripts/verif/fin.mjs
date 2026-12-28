import { chromium, ouvrir, ck, titre, bilan, jusqua, SAVE } from './_socle.mjs'
import { TREE } from '../../src/lib/tree.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const NOEUDS = ['racine', 'champion', 'intendant', 'chatiment', 'paladin']
const riche = (o = {}) => SAVE({
  gold: 5e7,
  counts: { paysan: 50, soldat: 20, chevalier: 10, champion: 0, paladin: 0 },
  zonesUnlocked: 4,
  treeNodes: NOEUDS,
  ...o,
})
const compte = (page, nom) => page.evaluate((n) => {
  const row = [...document.querySelectorAll('.unit')].find(u => u.querySelector('.unit-name')?.textContent.trim() === n)
  return parseInt((row?.querySelector('.unit-count')?.textContent ?? '').replace(/\s/g, ''), 10)
}, nom)
const debordement = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)

titre('1. Sans les noeuds, rien de nouveau n apparait')
{
  const { ctx, page, erreurs } = await ouvrir(nav, SAVE({ gold: 5e7, zonesUnlocked: 4, treeNodes: ['racine'] }))
  ck('pas de bouton Auto', !(await page.isVisible('.auto-recruit')))
  ck('pas de bouton Chatiment', (await page.locator('.active-btn', { hasText: 'Châtiment' }).count()) === 0)
  ck('le Paladin est affiche verrouille', await page.evaluate(() =>
    [...document.querySelectorAll('.unit.locked .unit-name')].some(n => n.textContent.trim() === 'Paladin')))
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('2. Recrutement automatique : il achete seul, et il se coupe')
{
  const { ctx, page, erreurs } = await ouvrir(nav, riche())
  ck('bouton Auto visible et allume', (await page.getAttribute('.auto-recruit', 'aria-pressed')) === 'true')
  const avant = await compte(page, 'Paladin')
  const achete = await jusqua(page, async () => (await compte(page, 'Paladin')) > avant)
  ck('des Paladins arrivent sans clic', achete, `${avant} → ${await compte(page, 'Paladin')}`)
  ck('la ligne achetee s allume', await jusqua(page, () => page.isVisible('.unit.auto-bought'), { pas: 60, max: 80 }))
  ck('le sprite du Paladin est charge', await page.evaluate(() => {
    const img = [...document.querySelectorAll('.unit')].find(u => u.querySelector('.unit-name')?.textContent.trim() === 'Paladin')?.querySelector('img')
    return !!img && img.complete && img.naturalWidth > 0
  }))
  await page.click('.auto-recruit')
  await page.waitForTimeout(300)
  ck('un clic l eteint', (await page.getAttribute('.auto-recruit', 'aria-pressed')) === 'false')
  const fige = await page.evaluate(() => [...document.querySelectorAll('.unit-count')].map(e => e.textContent).join('|'))
  await page.waitForTimeout(2500)
  const apres = await page.evaluate(() => [...document.querySelectorAll('.unit-count')].map(e => e.textContent).join('|'))
  ck('eteint, plus aucun achat', fige === apres, `${fige} / ${apres}`)
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('3. Chatiment : un eclair, un gros chiffre, puis le rechargement')
{
  const { ctx, page, erreurs } = await ouvrir(nav, riche({ autoRecruitOn: false, currentZone: 4, counts: { paysan: 50, soldat: 20, chevalier: 10, champion: 0, paladin: 3 } }))
  const bouton = page.locator('.active-btn', { hasText: 'Châtiment' })
  ck('le bouton existe', (await bouton.count()) === 1)
  ck('cinq actifs a l ecran', (await page.locator('.active-btn').count()) === 5)
  const lance = await jusqua(page, async () => {
    if (await bouton.isDisabled()) return true
    await bouton.click()
    await page.waitForTimeout(60)
    return bouton.isDisabled()
  }, { pas: 200, max: 30 })
  ck('il part et passe en rechargement', lance)
  ck('le chiffre du Chatiment s affiche', await jusqua(page, () => page.isVisible('.smite-pop'), { pas: 50, max: 20 }))
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/fin-chatiment.png` })
  await ctx.close()
}

titre('4. L Arbre montre les trois noeuds, au telephone comme au bureau')
for (const vp of [{ width: 1280, height: 900 }, { width: 375, height: 740 }]) {
  const { ctx, page, erreurs } = await ouvrir(nav, riche({ treeNodes: TREE.map(n => n.id), gloire: 5000, autoRecruitOn: false }), vp)
  ck(`${vp.width} : pas de debordement horizontal en jeu`, !(await debordement(page)))
  await page.locator('.header-btn', { hasText: '🌳' }).click()
  await page.waitForSelector('[data-node]')
  const onglets = page.locator('.tab')
  const dessines = new Set()
  for (let i = Math.max(1, await onglets.count()) - 1; i >= 0; i--) {
    if (await onglets.count()) await onglets.nth(i).click()
    for (const id of await page.locator('[data-node]').evaluateAll(l => l.map(e => e.dataset.node))) dessines.add(id)
  }
  ck(`${vp.width} : ${TREE.length} noeuds dessines, et les quatre Echos`, dessines.size === TREE.length + 4, String(dessines.size))
  for (const nom of ["Intendant de l'Ost", 'Foudre du Ciel', 'Ordre des Paladins']) {
    ck(`${vp.width} : noeud « ${nom} » present`, (await page.locator(`[data-node][aria-label="${nom}"]`).count()) === 1)
  }
  await page.locator(`[data-node][aria-label="Intendant de l'Ost"]`).dispatchEvent('click')
  ck(`${vp.width} : le detail du noeud s ouvre`, await jusqua(page, async () =>
    ((await page.textContent('.tree-detail')) ?? '').includes('recrutement automatique'), { pas: 100, max: 20 }))
  ck(`${vp.width} : pas de debordement horizontal dans l Arbre`, !(await debordement(page)))
  ck(`${vp.width} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/fin-arbre-${vp.width}.png` })
  await ctx.close()
}

titre('4 bis. Bureau : la barre d actifs ne mord pas sur la Caserne')
{
  const { ctx, page } = await ouvrir(nav, riche({ autoRecruitOn: false }))
  const chevauche = await page.evaluate(() => {
    const caserne = document.querySelector('.caserne').getBoundingClientRect()
    return [...document.querySelectorAll('.active-btn')].some(b => b.getBoundingClientRect().left < caserne.right - 1)
  })
  ck('aucun bouton d actif sur la Caserne', !chevauche)
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/fin-bureau.png` })
  await ctx.close()
}

titre('5. Telephone : cinq actifs et le bouton Auto tiennent dans l ecran')
{
  const { ctx, page } = await ouvrir(nav, riche(), { width: 375, height: 740 })
  ck('pas de debordement horizontal', !(await debordement(page)))
  const hors = await page.evaluate(() => [...document.querySelectorAll('.active-btn, .auto-recruit')]
    .filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && (r.left < 0 || r.right > window.innerWidth + 1) }).length)
  ck('aucun bouton coupe par le bord', hors === 0, String(hors))
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/fin-mobile.png`, fullPage: true })
  await ctx.close()
}

titre('6. Tresor du tour : le boss de la zone 15 paie aussi pendant un rattrapage, sans ecran')
{
  const { ctx, page, erreurs } = await ouvrir(nav, SAVE({
    gold: 0, counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 1000000000 },
    currentZone: 15, zonesUnlocked: 15, zonesCleared: 14, deepestEver: 14, wave: 999, enemyHp: 1, enemyName: 'Seigneur des Enfers',
  }))
  await page.clock.install()
  await page.reload()
  await page.waitForSelector('.game')
  await page.clock.fastForward(8000)
  await page.clock.runFor(100)
  const partie = () => page.evaluate(() => {
    window.dispatchEvent(new Event('beforeunload'))
    return JSON.parse(localStorage.getItem('croisade.save'))
  })
  await jusqua(page, async () => (await partie()).currentZone > 15)
  const s = await partie()
  ck('le boss de la zone 15 est tombe', s.currentZone > 15, String(s.currentZone))
  ck('une relique legendaire est dans le sac', s.inventory.some(r => r.rarity === 'legendaire'))
  ck('aucun ecran de Tresor', (await page.getByText('Trésor du tour').count()) === 0)
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

await nav.close()
bilan()
