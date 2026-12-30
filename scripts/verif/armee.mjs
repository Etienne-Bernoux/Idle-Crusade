import { chromium, ouvrir, ck, titre, bilan, jusqua, SAVE } from './_socle.mjs'
import { MILESTONES } from '../../src/lib/upgrades.js'
import { zoneAt } from '../../src/lib/content.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const [P1, P2, P3] = MILESTONES
const figurines = (n) => Math.min(5, String(n).length)
const bannieresDe = (n) => MILESTONES.filter(m => n >= m).length
const CAS = [
  ['aucune troupe', {}],
  ['quelques paysans', { paysan: 9 }],
  ['deux rangs', { paysan: P1, soldat: 10 }],
  ['armee complete', { paysan: 12000, soldat: P3, chevalier: P2, champion: P1, paladin: 1 }],
]

const hautPV = (page) => page.evaluate(() => document.querySelector('.hp-bar').getBoundingClientRect().top + window.scrollY)

for (const [nom, troupes] of CAS) {
  const effectifs = Object.values(troupes)
  const attendu = {
    rangs: effectifs.length,
    figures: effectifs.reduce((s, n) => s + figurines(n), 0),
    bannieres: effectifs.reduce((s, n) => s + bannieresDe(n), 0),
  }
  for (const vp of [{ width: 1280, height: 900 }, { width: 375, height: 740 }]) {
    titre(`${nom} — ${vp.width}px`)
    const counts = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0, ...troupes }
    const { ctx, page, erreurs } = await ouvrir(nav, SAVE({ counts, zonesUnlocked: 4 }), vp)
    await jusqua(page, async () => await page.locator('.army-figure').count() === attendu.figures)
    const vu = {
      rangs: await page.locator('.army-rank').count(),
      figures: await page.locator('.army-figure').count(),
      bannieres: await page.locator('.army-banner').count(),
    }
    ck('nombre de rangs', vu.rangs === attendu.rangs, `${vu.rangs} / ${attendu.rangs}`)
    ck('nombre de figurines', vu.figures === attendu.figures, `${vu.figures} / ${attendu.figures}`)
    ck('nombre de bannieres', vu.bannieres === attendu.bannieres, `${vu.bannieres} / ${attendu.bannieres}`)
    await jusqua(page, () => page.evaluate(() => [...document.querySelectorAll('.army-figure')]
      .every(f => f.getAnimations().length === 0)))

    const genes = await page.evaluate(() => {
      const touche = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1
      const cibles = ['.enemy-sprite', '.hp-bar', '.hp-label', '.enemy-name', '.quest', '.zone-header']
      return [...document.querySelectorAll('.army-figure, .army-banner')].flatMap(el => {
        const r = el.getBoundingClientRect()
        const corps = el.classList.contains('army-figure')
          ? { left: r.left + r.width * 0.2, right: r.right - r.width * 0.2, top: r.top + r.height * 0.15, bottom: r.bottom - r.height * 0.15 }
          : r
        const couverts = cibles.filter(s => [...document.querySelectorAll(s)].some(c => touche(corps, c.getBoundingClientRect())))
        if (corps.left < 0 || corps.right > window.innerWidth) couverts.push('hors ecran')
        return couverts
      })
    })
    ck('l armee ne couvre rien et reste a l ecran', genes.length === 0, [...new Set(genes)].join(', '))

    const debord = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    ck('pas de debordement horizontal', debord <= 0, String(debord))

    const avec = await hautPV(page)
    const style = await page.addStyleTag({ content: '.army-ground { display: none !important }' })
    const sans = await hautPV(page)
    await style.evaluate(el => el.remove())
    ck('la barre de PV n est pas poussee vers le bas', avec <= sans + 0.5, `${avec} / ${sans}`)

    const tap = await page.evaluate(async () => {
      const cible = document.querySelector('.enemy-sprite')
      cible.scrollIntoView({ block: 'center' })
      const r = cible.getBoundingClientRect()
      const libre = [0.15, 0.5, 0.85].every(x =>
        cible.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height * 0.6)))
      const lire = () => document.querySelector('.hp-label').textContent + document.querySelectorAll('.pop').length
      while (cible.style.opacity !== '1') await new Promise(requestAnimationFrame)
      const avant = lire()
      cible.click()
      await Promise.resolve()
      return { libre, touche: avant !== lire() }
    })
    ck('l ennemi reste tapable', tap.libre)
    ck('un toucher inflige des degats', tap.touche)
    ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }
}

titre('armee comptee : le rattrapage qui entre en zone 11 applique la limite')
{
  const { ctx, page, erreurs } = await ouvrir(nav, SAVE({
    gold: 0, counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 100000, paladin: 0 },
    currentZone: 10, zonesUnlocked: 10, zonesCleared: 9, deepestEver: 9, wave: 999,
  }))
  await page.clock.install()
  await page.reload()
  await page.waitForSelector('.game')
  await page.clock.fastForward(80000)
  const zone = async () => (await page.textContent('.zone-name')).trim()
  await jusqua(page, async () => (await zone()) !== zoneAt(10).name)
  ck('cent battements rattrapes s arretent au tour compte', (await zone()) === zoneAt(11).name, await zone())
  ck('la pastille de la regle est affichee', (await page.locator('.puce-regle').count()) === 1)
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('armee comptee : franchir la zone 11 en rattrapage ne garde pas les roles des soldats au camp')
{
  const counts = { paysan: 1000, soldat: 250, chevalier: 150, champion: 0, paladin: 0 }
  const apresRattrapage = async (partie, battements) => {
    const { ctx, page } = await ouvrir(nav, SAVE({ gold: 0, counts, zonesUnlocked: 11, ...partie }))
    await ctx.addInitScript(() => { Math.random = () => 0.2 })
    await page.clock.install()
    await page.clock.pauseAt(Date.now() + 500)
    await page.reload()
    await page.waitForSelector('.game')
    await page.clock.fastForward(battements * 800 + 100)
    const lue = await page.evaluate(() => {
      window.dispatchEvent(new Event('beforeunload'))
      return JSON.parse(localStorage.getItem('croisade.save'))
    })
    await ctx.close()
    return lue
  }
  const franchie = await apresRattrapage({ currentZone: 10, zonesCleared: 10, deepestEver: 10, wave: 999, enemyHp: 1, enemyName: zoneAt(10).boss.name }, 10)
  const dedans = await apresRattrapage({ currentZone: 11, zonesCleared: 10, deepestEver: 10 }, 9)
  const etat = s => `z${s.currentZone} v${s.wave} ${s.enemyName} ${Math.round(s.enemyHp)}`
  ck('neuf battements en zone 11 font les memes degats, qu on y arrive ou qu on y soit', etat(franchie) === etat(dedans), `${etat(franchie)} / ${etat(dedans)}`)
}

for (const vp of [{ width: 1280, height: 900 }, { width: 375, height: 740 }, { width: 320, height: 640 }]) {
  for (const [zone, pastille, total] of [[11, '400 +100 au combat', '500 / 1 870'], [21, '1 200 +300 au combat · ⌛ 12 s', '1 500 / 1 870']]) {
    titre(`banniere mythique, zone ${zone} — ${vp.width}px`)
    const { ctx, page, erreurs } = await ouvrir(nav, SAVE({
      gold: 0, counts: { paysan: 1500, soldat: 200, chevalier: 150, champion: 20, paladin: 0 },
      currentZone: zone, zonesUnlocked: zone, zonesCleared: zone - 1, deepestEver: zone - 1,
      equipped: { arme: null, armure: null, banniere: { uid: 1, defId: 'oriflamme', rarity: 'mythique', level: 0, equippedAt: 0 }, amulette: null },
      nextReliqueUid: 2,
    }), vp)
    await jusqua(page, async () => await page.locator('.puce-plus').count() === 1)
    const lu = async (selecteur) => (await page.locator(selecteur).textContent()).replace(/\s+/g, ' ').trim()
    ck('la pastille compte les places appelees', (await lu('.puce-regle')).includes(pastille), await lu('.puce-regle'))
    ck('les jetons comptent les places appelees', await lu('.jetons-total') === total, await lu('.jetons-total'))
    const boite = await page.locator('.puce-regle').boundingBox()
    ck('la pastille tient dans l ecran', boite.x >= 0 && boite.x + boite.width <= vp.width, `${Math.round(boite.x)} + ${Math.round(boite.width)}`)
    const debord = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    ck('pas de debordement horizontal', debord <= 0, String(debord))
    await jusqua(page, async () => await page.locator('.puce-regle').isVisible(), { max: 30 })
    if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/places-z${zone}-${vp.width}.png` })
    ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }
}

await nav.close()
bilan()
