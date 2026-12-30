import { chromium, ouvrir, ck, titre, bilan, jusqua, save, SAVE } from './_socle.mjs'
import { zoneAt } from '../../src/lib/content.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const VUES = [{ width: 1280, height: 900 }, { width: 375, height: 740, hasTouch: true, isMobile: true }]
const ARMEE = (paysan) => ({ paysan, soldat: 0, chevalier: 0, champion: 0, paladin: 0 })
const TIR = (o = {}) => ({ mult: 1, ticks: 0, recharge: 0, record: 0, ...o })
const CAMP = (o = {}) => SAVE({
  gold: 0, counts: ARMEE(20), currentZone: 3, zonesUnlocked: 3, zonesCleared: 2, deepestEver: 2, wave: 2, ...o,
})
const LONG_NOM = { enemyName: 'Chauve-souris Géante' }
const BOSS = (zone, vie, o = {}) => {
  const { boss, waves } = zoneAt(zone)
  return CAMP({
    counts: ARMEE(5), currentZone: zone, zonesUnlocked: 4, zonesCleared: zone - 1, wave: waves,
    enemyName: boss.name, enemyHp: vie, bossFired: [], bossMissed: [], ...o,
  })
}

const entree = async (...args) => {
  const jeu = await ouvrir(nav, ...args)
  jeu.page.setDefaultTimeout(8000)
  return jeu
}
const etape = async (jouer) => {
  try {
    await jouer()
  } catch (e) {
    ck('l\'étape va au bout', false, e.message.split('\n')[0])
  }
}

const capture = async (page, nom) => {
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${nom}.png` })
}
const compte = (page, sel) => page.locator(sel).count()
const etat = (page) => page.evaluate(() => document.querySelector('.tir')?.dataset.etat ?? null)
const texte = (page, sel) => page.evaluate(s => document.querySelector(s)?.textContent.trim() ?? '', sel)
const nombre = (t) => Number(t.replace(/[^\d,]/g, '').replace(',', '.'))
const dps = async (page) => nombre(await texte(page, '.dps-value'))
const debord = (page) => page.evaluate((largeur) => {
  const pieces = [...document.querySelectorAll('.game, .tir-btn, .tir-mot, .pas-de-tir, .bandeau, .tableau, .gain, .champ')]
  return Math.max(document.documentElement.scrollWidth, ...pieces.map(p => Math.round(p.getBoundingClientRect().right))) - largeur
}, page.viewportSize().width)
const toucher = (page, vp, p) => vp.hasTouch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y)
const sansErreur = (erreurs) => ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))

const gene = (page) => page.evaluate(() => {
  const vus = new Set()
  for (const piece of document.querySelectorAll('.tir-btn, .tir-mot')) {
    const r = piece.getBoundingClientRect()
    if (r.left < 0 || r.right > window.innerWidth) vus.add('hors écran')
    for (const sel of ['.hp-bar', '.hp-label', '.enemy-sprite', '.enemy-name', '.enemy-traits', '.army-side', '.quest', '.dps-readout', '.active-btn', '.header-btn', '.zone-header', '[data-elan]']) {
      for (const e of document.querySelectorAll(sel)) {
        const o = e.getBoundingClientRect()
        if (o.width && o.left < r.right && o.right > r.left && o.top < r.bottom && o.bottom > r.top) vus.add(sel)
      }
    }
  }
  return [...vus]
})

const viser = (page) => page.evaluate(() => {
  if (document.querySelector('.decompte')) return null
  const champ = document.querySelector('.champ').getBoundingClientRect()
  const cibles = [...document.querySelectorAll('.cible[data-cible] .disque')].map(d => {
    const r = d.getBoundingClientRect()
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, taille: r.width, levee: r.height > 0.9 * r.width }
  })
  return cibles.find(c => c.levee && c.x > champ.left + 12 && c.x < champ.right - 12) ?? null
})

async function coupSimple(page) {
  const coups = new Set()
  for (let i = 0; i < 35; i++) {
    for (const t of await page.locator('.pop').allTextContents()) if (/^[-−]/.test(t.trim())) coups.add(nombre(t))
    await page.waitForTimeout(100)
  }
  return Math.min(...coups)
}

async function toucherUneCible(page, vp) {
  for (let i = 0; i < 200; i++) {
    const p = await viser(page)
    if (p) {
      await toucher(page, vp, p)
      return
    }
    await page.waitForTimeout(40)
  }
}

async function entrer(page) {
  await page.locator('.tir-btn').click()
  await page.waitForSelector('.champ')
}

for (const vp of VUES) {
  const L = vp.width
  titre(`1. Le bouton — ${L}px`)
  await etape(async () => {
    const { ctx, page } = await entree(CAMP({ currentZone: 2, zonesUnlocked: 2, zonesCleared: 1, deepestEver: 1 }), vp)
    ck('caché tant que le boss de la zone 2 tient', await compte(page, '.tir-btn') === 0)
    await ctx.close()
  })
  await etape(async () => {
    const { ctx, page, erreurs } = await entree(CAMP(LONG_NOM), vp)
    ck('visible une fois le boss de la zone 2 battu', await etat(page) === 'pret')
    const r = await page.locator('.tir-btn').boundingBox()
    ck('il fait au moins 44 px', r.width >= 44 && r.height >= 44, `${r.width} × ${r.height}`)
    const g = await gene(page)
    ck('il ne couvre rien', g.length === 0, g.join(', '))
    ck('aucun débordement horizontal', await debord(page) <= 0)
    await capture(page, `1-bouton-${L}`)
    sansErreur(erreurs)
    await ctx.close()
  })

  titre(`2. Une manche entière — ${L}px`)
  await etape(async () => {
    const { ctx, page, erreurs } = await entree(CAMP(), vp)
    const sans = await dps(page)
    await entrer(page)
    const vie = () => page.evaluate(() => document.querySelector('.bandeau-nom')?.textContent + document.querySelector('.bandeau-pv-reste')?.style.width)
    const vies = new Set()
    const cadre = await page.evaluate(() => {
      const b = document.querySelector('.bandeau').getBoundingClientRect()
      const c = document.querySelector('.champ').getBoundingClientRect()
      return { haut: b.top, bas: b.bottom, champ: c.top, fin: c.bottom, h: window.innerHeight, troupes: document.querySelectorAll('.bandeau-armee img').length, ennemi: !!document.querySelector('.bandeau-sprite') }
    })
    ck('le combat garde un bandeau en haut, armée et ennemi compris', cadre.haut >= 0 && cadre.bas <= cadre.champ && cadre.fin <= cadre.h && cadre.troupes > 0 && cadre.ennemi, JSON.stringify(cadre))
    ck('aucun débordement horizontal pendant la manche', await debord(page) <= 0)
    const chrono = await texte(page, '.chrono-texte')
    ck('la manche dure entre 10 et 15 secondes', /1[0-5] s/.test(chrono), chrono)
    let minimum = 999
    let fleches = 0
    let points = 0
    let tirs = 0
    const limite = Date.now() + 60000
    while (!(await compte(page, '.bilan')) && Date.now() < limite) {
      vies.add(await vie())
      const p = await viser(page)
      if (!p) { await page.waitForTimeout(40); continue }
      minimum = Math.min(minimum, p.taille)
      await toucher(page, vp, p)
      tirs++
      await page.waitForTimeout(210)
      fleches = Math.max(fleches, await compte(page, '.fichee .fleche'))
      points = Math.max(points, await compte(page, '.points'))
      if (tirs === 6) await capture(page, `3-impact-${L}`)
      if (tirs === 9) { await page.waitForTimeout(150); await capture(page, `2-manche-${L}`) }
    }
    ck('le combat continue pendant la manche', vies.size >= 5, `${vies.size} états de l'ennemi`)
    ck('les cibles font au moins 44 px', minimum >= 44 && minimum < 999, `${Math.round(minimum)} px`)
    ck('la flèche se plante et les points sautent', fleches >= 1 && points >= 1, `${fleches} flèche, ${points} pop`)
    ck('la manche se termine sur un score', await compte(page, '.bilan') === 1, `${tirs} tirs`)
    await page.waitForTimeout(900)
    await capture(page, `4-score-${L}`)
    const gagne = nombre(await texte(page, '.bilan-mult'))
    ck('bien viser rapporte au moins ×1,5', gagne >= 1.5 && gagne <= 2, `×${gagne}`)
    const nette = await save(page)
    ck('la volée est sauvegardée dès le score', nette.tir?.mult === gagne && nette.tir.recharge > 140, JSON.stringify(nette.tir))
    const bouton = await page.locator('.bilan-btn').boundingBox()
    await toucher(page, vp, { x: bouton.x + bouton.width / 2, y: bouton.y + bouton.height / 2 })
    ck('une pluie de flèches tombe au retour', await jusqua(page, async () => await compte(page, '.trait') >= 20, { pas: 60, max: 50 }))
    await page.waitForTimeout(350)
    await capture(page, `5a-volee-${L}`)
    ck('l\'écran de tir s\'est effacé', await jusqua(page, async () => await compte(page, '.pas-de-tir') === 0, { pas: 60 }))
    ck('l\'armée est entourée d\'un halo', await compte(page, '.army.enflammee') === 1)
    ck('le bouton montre la volée et son reste', await etat(page) === 'bonus' && nombre(await texte(page, '.tir-mult')) === gagne && nombre(await texte(page, '.tir-mot')) > 20)
    const avec = await dps(page)
    await page.locator('.header-btn.stats').click()
    const ligne = page.locator('li[data-factor="volley"]')
    ck('les Stats comptent la volée et son reste', await ligne.count() === 1 && /Encore \d+ s/.test(await ligne.innerText()))
    ck('avec les dégâts du champ de bataille', nombre(await texte(page, '[data-stats="dps"]')) === await dps(page))
    await page.keyboard.press('Escape')
    await page.waitForSelector('.stats-modal', { state: 'detached' })
    ck('l\'armée frappe plus fort d\'autant', Math.abs(avec / sans - gagne) < 0.05, `${sans} → ${avec}`)
    ck('on ne peut pas rejouer aussitôt', await page.locator('.tir-btn').isDisabled())
    await page.waitForTimeout(1800)
    ck('chaque coup d\'armée envoie des flèches', await jusqua(page, async () => await compte(page, '.trait') >= 4, { pas: 60, max: 40 }))
    const g = await gene(page)
    ck('le compteur ne couvre rien', g.length === 0, g.join(', '))
    ck('aucun débordement horizontal avec la volée', await debord(page) <= 0)
    await capture(page, `5-bonus-${L}`)
    sansErreur(erreurs)
    await ctx.close()
  })

  titre(`3. Extinction, recharge, retour — ${L}px`)
  await etape(async () => {
    const { ctx, page, erreurs } = await entree(CAMP({ tir: TIR({ mult: 2, ticks: 9, recharge: 104, record: 900 }) }), vp)
    const avec = await dps(page)
    ck('une volée en cours survit à une relance', await etat(page) === 'bonus' && await compte(page, '.army.enflammee') === 1)
    const fort = await coupSimple(page)
    ck('la volée s\'éteint', await jusqua(page, async () => await etat(page) === 'recharge', { pas: 200 }))
    ck('le halo part avec elle', await compte(page, '.army.enflammee') === 0)
    ck('la puissance revient à la normale', Math.abs(avec / await dps(page) - 2) < 0.05)
    await page.waitForTimeout(1500)
    const normal = await coupSimple(page)
    ck('les coups portés doublent vraiment', normal > 0 && Math.abs(fort / normal - 2) < 0.06, `${normal} → ${fort}`)
    ck('la recharge s\'affiche', /^1:\d\d$/.test(await texte(page, '.tir-mot')), await texte(page, '.tir-mot'))
    ck('le bouton attend', await page.locator('.tir-btn').isDisabled())
    const g = await gene(page)
    ck('la recharge ne couvre rien', g.length === 0, g.join(', '))
    sansErreur(erreurs)
    await ctx.close()
  })
  await etape(async () => {
    const { ctx, page } = await entree(CAMP({ tir: TIR({ recharge: 4, record: 900 }) }), vp)
    ck('la recharge finie rouvre le tir', await etat(page) === 'recharge' && await jusqua(page, async () => await etat(page) === 'pret', { pas: 200 }))
    await ctx.close()
  })
  await etape(async () => {
    const { ctx, page } = await entree(CAMP({ savedAt: Date.now() - 600000, tir: TIR({ recharge: 150, record: 900 }) }), vp)
    ck('la recharge avance jeu fermé', await etat(page) === 'pret')
    await ctx.close()
  })

  titre(`4. Le jeu rend la main — ${L}px`)
  await etape(async () => {
    const { ctx, page, erreurs } = await entree(BOSS(1, 700), vp)
    await entrer(page)
    await toucherUneCible(page, vp)
    ck('un tir réussi se voit dans la jauge', await jusqua(page, async () => await texte(page, '.gain') === '×1,2', { pas: 50 }))
    await page.waitForSelector('.telegraph', { timeout: 20000 }).catch(() => {})
    ck('une annonce de boss ferme le tir', await jusqua(page, async () => await compte(page, '.pas-de-tir') === 0, { pas: 60, max: 20 }))
    ck('il reste le temps de parer', await compte(page, '.pas-de-tir') === 0 && await compte(page, '.telegraph') === 1)
    ck('le tir attend la fin de l\'annonce', await page.locator('.tir-btn').isDisabled())
    await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
    ck('la manche est en pause, sans recharge', await etat(page) === 'pause' && (await save(page)).tir?.recharge === 0)
    ck('elle se reprend après l\'annonce', await jusqua(page, () => page.locator('.tir-btn').isEnabled(), { pas: 200 }))
    await entrer(page)
    ck('avec ses points', await texte(page, '.gain') === '×1,2')
    const bandeau = await page.locator('.bandeau').boundingBox()
    await toucher(page, vp, { x: bandeau.x + 50, y: bandeau.y + 26 })
    ck('un geste sur le bandeau ramène au combat', await jusqua(page, async () => await compte(page, '.pas-de-tir') === 0, { pas: 60, max: 20 }))
    sansErreur(erreurs)
    await ctx.close()
  })
  await etape(async () => {
    const { ctx, page } = await entree(BOSS(1, 90, { bossFired: [0, 1, 2] }), vp)
    await entrer(page)
    ck('un carrefour ferme le tir', await jusqua(page, async () => await compte(page, '.carrefour') === 1 && await compte(page, '.pas-de-tir') === 0, { pas: 100, max: 90 }))
    await ctx.close()
  })

  titre(`5. Personne ne tire — ${L}px`)
  await etape(async () => {
    const { ctx, page, erreurs } = await entree(CAMP(), vp)
    await entrer(page)
    ck('une main montre où toucher', await jusqua(page, async () => await compte(page, '.main') === 1, { pas: 100, max: 50 }))
    await page.waitForSelector('.bilan', { timeout: 20000 })
    ck('le score invite à rejouer', await compte(page, '.bilan.rate') === 1)
    ck('il se ferme tout seul', await jusqua(page, async () => await compte(page, '.pas-de-tir') === 0, { pas: 200 }))
    ck('sans volée ni recharge', await etat(page) === 'pret' && await compte(page, '.army.enflammee') === 0)
    sansErreur(erreurs)
    await ctx.close()
  })
}

titre('6. Le boss de la zone 2 ouvre le Pas de tir')
await etape(async () => {
  const { ctx, page, erreurs } = await entree(BOSS(2, 1, { deepestEver: 1, zonesUnlocked: 2, bossFired: [0, 1, 2] }), VUES[0])
  ck('l\'ouverture est annoncée', await jusqua(page, () => page.getByText('Le Pas de tir est ouvert !').first().isVisible(), { pas: 100 }))
  ck('le bouton arrive', await jusqua(page, async () => await etat(page) === 'pret', { pas: 200 }))
  sansErreur(erreurs)
  await ctx.close()
})

const MEUTE = { arme: 'arc_lunaire', armure: 'peau_loup', banniere: 'banniere_loup', amulette: 'amulette_os' }
const meute = (n) => Object.fromEntries(Object.entries(MEUTE).slice(0, n).map(([slot, defId], i) => [slot, { uid: i + 1, defId, rarity: 'rare', level: 0 }]))
for (const vp of VUES) {
  titre(`7. La Meute — ${vp.width}px`)
  for (const [pieces, attendues] of [[0, 1], [2, 2], [4, 3]]) {
    await etape(async () => {
      const { ctx, page, erreurs } = await entree(CAMP({ equipped: meute(pieces), nextReliqueUid: 10 }), vp)
      await entrer(page)
      const dorees = new Set()
      let grosses = 0
      let pris = false
      for (let i = 0; i < 180 && await compte(page, '.bilan') === 0; i++) {
        for (const id of await page.locator('.cible.doree[data-cible]').evaluateAll(es => es.map(e => e.dataset.cible))) dorees.add(id)
        grosses = Math.max(grosses, await compte(page, '.cible.gros'))
        if (!pris && dorees.size && pieces) {
          await capture(page, `meute-${pieces}-${vp.width}`)
          pris = true
        }
        await page.waitForTimeout(90)
      }
      ck(`${pieces} pièces : ${attendues} cible(s) dorée(s) vue(s)`, dorees.size === attendues, `${dorees.size}`)
      ck(`${pieces} pièces : ${pieces === 4 ? 'cibles agrandies' : 'cibles à taille normale'}`, pieces === 4 ? grosses > 0 : grosses === 0)
      ck(`${pieces} pièces : aucun débordement horizontal`, await debord(page) <= 0)
      sansErreur(erreurs)
      await ctx.close()
    })
  }
}

await nav.close()
bilan()
