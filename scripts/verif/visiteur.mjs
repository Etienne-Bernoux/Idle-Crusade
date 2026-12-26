import { chromium, ouvrir, ck, titre, bilan, jusqua, save, SAVE } from './_socle.mjs'
import { RELIQUES } from '../../src/lib/reliques.js'
import { zoneAt } from '../../src/lib/content.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const VUES = [{ width: 1280, height: 900 }, { width: 375, height: 740 }]
const sansArmee = () => SAVE({ gold: 0, counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 } })

const ouvrirForce = (save, viewport) => ouvrir(nav, save, viewport, '?verif=1')

const forcer = async (page, id) => {
  await page.evaluate((v) => { window.__visiteur = v }, id)
  await page.waitForSelector(`[data-visiteur="${id}"]`, { timeout: 8000 })
  await page.waitForTimeout(1500)
}
const mesurer = (page) => page.evaluate(() => {
  const b = document.querySelector('.visiteur')
  const r = b.getBoundingClientRect()
  const x = r.left + r.width / 2
  const y = r.top + r.height / 2
  const croise = (sel) => [...document.querySelectorAll(sel)].some(e => {
    const o = e.getBoundingClientRect()
    return o.left < r.right && o.right > r.left && o.top < r.bottom && o.bottom > r.top
  })
  return {
    x, y,
    largeur: r.width,
    hauteur: r.height,
    visible: getComputedStyle(b).opacity > 0.5 && r.right > 0 && r.left < window.innerWidth,
    tapable: b.contains(document.elementFromPoint(x, y)),
    gene: ['.hp-bar', '.header-btn', '.active-btn'].filter(croise),
    debord: document.documentElement.scrollWidth - window.innerWidth,
  }
})
const attraper = async (page) => {
  const m = await mesurer(page)
  await page.mouse.click(m.x, m.y)
}

for (const vp of VUES) {
  titre(`1. Visible et tapable — ${vp.width}px`)
  for (const id of ['oie', 'corbeau', 'heron']) {
    const { ctx, page, erreurs } = await ouvrirForce(sansArmee(), vp)
    await forcer(page, id)
    const m = await mesurer(page)
    ck(`${id} : visible`, m.visible)
    ck(`${id} : tapable`, m.tapable)
    ck(`${id} : au moins 56 px`, m.largeur >= 56 && m.hauteur >= 56, `${m.largeur} x ${m.hauteur}`)
    ck(`${id} : ne couvre ni PV, ni boutons, ni actifs`, m.gene.length === 0, m.gene.join(', '))
    ck(`${id} : pas de debordement horizontal`, m.debord <= 0, String(m.debord))
    if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/visiteur-${id}-${vp.width}.png` })
    ck(`${id} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }

  titre(`2. L'oie paie — ${vp.width}px`)
  {
    const { ctx, page } = await ouvrirForce(sansArmee(), vp)
    await forcer(page, 'oie')
    await attraper(page)
    ck('le visiteur disparait', await page.locator('.visiteur').count() === 0)
    ck('un popup annonce le butin', await page.isVisible('.visiteur-pop'))
    ck('l\'or monte', await jusqua(page, async () => (await save(page)).gold > 0, { max: 10 }))
    await ctx.close()
  }

  titre(`3. Le corbeau rend les actifs prets — ${vp.width}px`)
  {
    const { ctx, page } = await ouvrirForce(sansArmee(), vp)
    const actif = page.locator('.active-btn').first()
    await actif.click()
    ck('l\'actif recharge', await actif.isDisabled())
    await forcer(page, 'corbeau')
    await attraper(page)
    ck('l\'actif est pret', await jusqua(page, async () => actif.isEnabled(), { max: 10 }))
    await ctx.close()
  }

  titre(`4. Le heron donne une relique — ${vp.width}px`)
  {
    const { ctx, page } = await ouvrirForce(sansArmee(), vp)
    await forcer(page, 'heron')
    await attraper(page)
    ck('son nom ne passe pas sous les dégâts', (await page.locator('.relic-pop').allTextContents()).join('').trim() === '')
    ck('une relique en plus',await jusqua(page, async () => (await save(page)).inventory?.length === 1, { max: 10 }))
    const nom = RELIQUES[(await save(page)).inventory?.[0]?.defId]?.name
    await page.waitForTimeout(3000)
    const bandeaux = (await page.locator('.visiteur-pop').allTextContents()).join(' ')
    ck('un bandeau nomme la relique et reste lisible', !!nom && bandeaux.includes(nom), bandeaux)
    await ctx.close()
  }
}

titre('5. Ignore, il repart sans trace')
{
  const { ctx, page, erreurs } = await ouvrirForce(sansArmee())
  await forcer(page, 'oie')
  ck('il s\'en va', await jusqua(page, async () => await page.locator('.visiteur').count() === 0, { max: 60 }))
  ck('aucun popup', await page.locator('.visiteur-pop').count() === 0)
  ck('or inchange', await page.locator('.resource.gold .value').textContent() === '0')
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('6. Rien pendant une fenetre ouverte')
{
  const { ctx, page } = await ouvrirForce(sansArmee())
  await page.locator('.quest').first().click()
  await page.evaluate(() => { window.__visiteur = 'oie' })
  await page.waitForTimeout(2500)
  ck('aucun visiteur', await page.locator('.visiteur').count() === 0)
  await ctx.close()
}

titre('7. Sans le parametre de test, le hook ne fait rien')
{
  const { ctx, page } = await ouvrir(nav, sansArmee())
  await page.evaluate(() => { window.__visiteur = 'oie' })
  await page.waitForTimeout(2500)
  ck('aucun visiteur', await page.locator('.visiteur').count() === 0)
  await ctx.close()
}

titre('8. L\'oie ignore le malus d\'une annonce ratee')
{
  const zone = zoneAt(1, 'croisade', 1)
  const butin = async (bossMissed) => {
    const { ctx, page } = await ouvrirForce(SAVE({
      gold: 0,
      counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 },
      wave: zone.waves,
      enemyName: zone.boss.name,
      enemyHp: zone.boss.hpMax,
      bossFired: [0],
      bossMissed,
    }))
    await forcer(page, 'oie')
    await attraper(page)
    await jusqua(page, async () => (await save(page)).gold > 0, { max: 10 })
    const or = (await save(page)).gold
    await ctx.close()
    return or
  }
  const sain = await butin([])
  const vole = await butin(['rapine'])
  ck('meme butin', sain > 0 && sain === vole, `${sain} / ${vole}`)
}

await nav.close()
bilan()
