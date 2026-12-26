import { chromium, ouvrir, ck, titre, bilan, jusqua, save, SAVE, URL_JEU, viser } from './_socle.mjs'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const VUES = [{ width: 1280, height: 900 }, { width: 375, height: 740 }]
const CAMP = (o = {}) => SAVE({ gold: 0, counts: { paysan: 20, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }, ...o })
const SANS_ARMEE = () => CAMP({ counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 } })
const capture = async (page, nom) => {
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${nom}.png` })
}
const forcer = async (page, id) => {
  await page.evaluate((v) => { window.__visiteur = v }, id)
  await page.waitForSelector(`[data-visiteur="${id}"]`, { timeout: 8000 })
  await page.waitForTimeout(1500)
}
const attraper = async (page) => {
  const r = await page.locator('.visiteur').boundingBox()
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2)
}
const dps = async (page) => Number((await page.textContent('.dps-value')).replace(/[^\d,]/g, '').replace(',', '.'))
const frappeSimple = async (page) => {
  const coups = []
  for (let i = 0; i < 4; i++) {
    await viser(page, 400)
    await page.locator('.enemy-sprite').click({ force: true })
    coups.push(...await page.locator('.damage-pop, .crit-pop').allTextContents())
  }
  const degats = coups.map(t => t.trim()).filter(t => t.startsWith('-')).map(t => Number(t.replace(/\D/g, '')))
  return Math.min(...degats)
}
const mise = (page) => page.evaluate(() => {
  const r = document.querySelector('[data-elan]').getBoundingClientRect()
  const croise = (sel) => [...document.querySelectorAll(sel)].some(e => {
    const o = e.getBoundingClientRect()
    return o.width && o.left < r.right && o.right > r.left && o.top < r.bottom && o.bottom > r.top
  })
  return {
    dedans: r.left >= 0 && r.right <= window.innerWidth,
    gene: ['.hp-bar', '.enemy-sprite', '.enemy-name', '.active-btn', '.header-btn', '.quest'].filter(croise),
    debord: document.documentElement.scrollWidth - window.innerWidth,
  }
})

const genes = (page) => page.evaluate(async () => {
  const vus = new Set()
  let mesures = 0
  for (let i = 0; i < 40; i++) {
    const annonce = document.querySelector('.visiteur-pop')
    if (!annonce) break
    const r = annonce.getBoundingClientRect()
    mesures++
    if (r.left < 0 || r.right > window.innerWidth) vus.add('hors écran')
    for (const sel of ['.enemy-sprite', '.enemy-name', '.hp-bar', '[data-elan]', '.quest', '.pop:not(.visiteur-pop)']) {
      for (const e of document.querySelectorAll(sel)) {
        const o = e.getBoundingClientRect()
        if (o.width && o.left < r.right && o.right > r.left && o.top < r.bottom && o.bottom > r.top) vus.add(sel)
      }
    }
    await new Promise(f => setTimeout(f, 100))
  }
  return { mesures, vus: [...vus] }
})
const annonceLibre = async (page) => {
  const { mesures, vus } = await genes(page)
  ck('l\'annonce ne couvre rien tant qu\'elle est là', mesures >= 5 && vus.length === 0, vus.join(', ') || `${mesures} mesures`)
}

for (const vp of VUES) {
  titre(`1. Ban de guerre — ${vp.width}px`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, CAMP(), vp, '?verif=1')
    const avant = await dps(page)
    await forcer(page, 'aigle')
    await attraper(page)
    await page.waitForTimeout(500)
    await capture(page, `aigle-${vp.width}`)
    ck('l\'élan est affiché', await jusqua(page, async () => await page.locator('[data-elan="ban"]').count() === 1, { max: 10 }))
    const pendant = await dps(page)
    ck('l\'armée frappe quatre fois plus fort', Math.abs(pendant / avant - 4) < 0.15, `${avant} → ${pendant}`)
    const m = await mise(page)
    ck('le compteur tient dans l\'écran', m.dedans && m.debord <= 0, `débord ${m.debord}`)
    ck('le compteur ne couvre ni PV, ni ennemi, ni boutons', m.gene.length === 0, m.gene.join(', '))
    await page.locator('.active-btn').first().click()
    await page.waitForTimeout(300)
    await capture(page, `ban-${vp.width}`)
    const combo = await dps(page)
    ck('le Cri de Guerre se multiplie avec l\'élan', Math.abs(combo / avant - 8) < 0.3, `${avant} → ${combo}`)
    const reste = Number(await page.locator('[data-elan] .reste').textContent())
    await page.waitForTimeout(2500)
    ck('le compte à rebours descend', Number(await page.locator('[data-elan] .reste').textContent()) < reste)
    await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
    ck('l\'élan est sauvegardé', (await save(page)).elan?.id === 'ban')
    let carrefours = 0
    ck('l\'élan s\'éteint', await jusqua(page, async () => { if (await page.locator('.carrefour').count()) carrefours++; return await page.locator('[data-elan]').count() === 0 }, { max: 140 }), `carrefour vu ${carrefours} fois`)
    ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }

  titre(`1b. L'annonce de l'aigle — ${vp.width}px`)
  {
    const { ctx, page } = await ouvrir(nav, CAMP(), vp, '?verif=1')
    await forcer(page, 'aigle')
    await attraper(page)
    await annonceLibre(page)
    await ctx.close()
  }

  titre(`2. Jour de marché — ${vp.width}px`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, CAMP(), vp, '?verif=1')
    await forcer(page, 'coq')
    await attraper(page)
    await page.waitForTimeout(500)
    await capture(page, `marche-${vp.width}`)
    await annonceLibre(page)
    ck('l\'élan est affiché', await jusqua(page, async () => await page.locator('[data-elan="marche"]').count() === 1, { max: 10 }))
    ck('les gains grossissent à l\'écran', await jusqua(page, async () => page.evaluate(() => {
      const pop = document.querySelector('.pop.gold-pop')
      return !!pop && parseFloat(getComputedStyle(pop).fontSize) > 30
    }), { pas: 100, max: 100 }))
    ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }

  titre(`3. L'envolée de colombes — ${vp.width}px`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, SANS_ARMEE(), vp, '?verif=1')
    await forcer(page, 'colombe')
    const butins = []
    for (let rang = 1; rang <= 5; rang++) {
      await page.waitForSelector(`[data-visiteur="colombe"][data-rang="${rang}"]`, { timeout: 4000 })
      await page.waitForTimeout(1000)
      if (rang === 3) await capture(page, `colombe-${vp.width}`)
      const avant = Number((await page.textContent('.resource.gold .value')).replace(/\D/g, ''))
      await attraper(page)
      await page.waitForTimeout(150)
      butins.push(Number((await page.textContent('.resource.gold .value')).replace(/\D/g, '')) - avant)
    }
    ck('cinq colombes, de mieux en mieux payées', butins.every((b, i) => b > 0 && (i === 0 || b > butins[i - 1])), butins.join(' '))
    ck('pas de sixième', await page.locator('.visiteur').count() === 0)
    ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }
}

titre('4. La Frappe ne profite pas de l\'élan')
{
  const { ctx, page } = await ouvrir(nav, SANS_ARMEE(), VUES[0], '?verif=1')
  const avant = await frappeSimple(page)
  await page.waitForTimeout(1500)
  await forcer(page, 'aigle')
  await attraper(page)
  await page.waitForSelector('[data-elan="ban"]')
  await page.waitForTimeout(1500)
  const pendant = await frappeSimple(page)
  ck('même coup avec ou sans élan', avant > 0 && avant === pendant, `${avant} / ${pendant}`)
  await ctx.close()
}

titre('5. Le premier visiteur d\'une partie neuve')
{
  const ctx = await nav.newContext({ viewport: VUES[0] })
  const page = await ctx.newPage()
  await page.goto(URL_JEU, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.game')
  const depart = Date.now()
  await page.evaluate(() => setInterval(() => {
    document.querySelector('.caserne .unit:not(.locked):not(.insolvable)')?.click()
    document.querySelector('.enemy-sprite')?.click()
  }, 250))
  await page.waitForSelector('[data-visiteur]', { timeout: 130000 }).catch(() => {})
  const secondes = Math.round((Date.now() - depart) / 1000)
  ck('un visiteur vers 90 secondes', secondes >= 80 && secondes <= 115, `${secondes} s`)
  ck('c\'est l\'aigle', await page.locator('[data-visiteur="aigle"]').count() === 1)
  await ctx.close()
}

await nav.close()
bilan()
