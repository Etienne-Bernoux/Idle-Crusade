import { chromium, ouvrir, save, ck, titre, bilan, jusqua, SAVE } from './_socle.mjs'
import { zoneAt } from '../../src/lib/content.js'
import { TREE } from '../../src/lib/tree.js'
import { SERMENTS, SERMENT_IDS } from '../../src/lib/serments.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const ECRANS = [{ width: 1280, height: 900 }, { width: 375, height: 740 }]
const ARBRE = TREE.map(n => n.id)
const grandeArmee = { paysan: 12000, soldat: 1500, chevalier: 900, champion: 300, paladin: 90 }
const armee = { paysan: 60, soldat: 40, chevalier: 25, champion: 12, paladin: 3 }
const fini = (o = {}) => SAVE({
  counts: armee, treeNodes: ARBRE, autoRecruitOn: false, currentZone: 6, zonesUnlocked: 6, zonesCleared: 5, wavesCleared: 70,
  deepestEver: 18, legendeDeepest: 18, prestigeCount: 7, ...o,
})
const devantBoss = (zone, o = {}) => {
  const { waves, boss } = zoneAt(zone)
  return fini({ currentZone: zone, zonesUnlocked: zone, zonesCleared: zone - 1, wave: waves, enemyName: boss.name, enemyHp: 1, ...o })
}
const RELIQUE = { uid: 0, defId: 'lame_rouillee', rarity: 'legendaire', level: 5 }
const debordement = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
const photo = async (page, nom, vp) => {
  await page.waitForTimeout(600)
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${nom}-${vp.width}.png` })
}
const ouvrirCroisade = async (page) => {
  await page.locator('.header-btn', { hasText: 'Croisade' }).click()
  await page.waitForSelector('.modal')
}
const propre = (erreurs) => ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))

for (const vp of ECRANS) {
  titre(`1. ${vp.width} : jurer dans la fenêtre Croisade`)
  const { ctx, page, erreurs } = await ouvrir(nav, fini({ voeu: 'fer', sceaux: { solde: 15 } }), vp)
  await ouvrirCroisade(page)
  const choix = page.locator('button.serment-choix')
  await page.locator('.section-serments summary').click()
  ck('trois Serments et « Aucun »', (await choix.count()) === SERMENT_IDS.length + 1, String(await choix.count()))
  const petits = await page.evaluate(() => [...document.querySelectorAll('button.serment-choix, .modal-btn')]
    .map(b => b.getBoundingClientRect()).filter(r => r.height < 44).length)
  ck('chaque bouton fait 44 px de haut', petits === 0, String(petits))
  ck('sans Serment, les biomes se choisissent', (await page.locator('.biome-picker').count()) === 1)
  await choix.filter({ hasText: SERMENTS.pelerin.name }).click()
  ck('un Serment ferme les biomes, le départ et les Vœux', await jusqua(page, async () => (await page.locator('.biome-picker').count()) === 0))
  ck('pas de débordement horizontal', !(await debordement(page)))
  ck('pas de débordement dans la fenêtre', await page.evaluate(() => {
    const m = document.querySelector('.modal')
    return m.scrollWidth <= m.clientWidth
  }))
  await choix.nth(1).scrollIntoViewIfNeeded()
  await page.locator('.section-serments').evaluate(e => e.scrollIntoView({ block: 'start' }))
  await photo(page, 'jurer', vp)
  await page.locator('.modal-btn.primary', { hasText: 'Jurer' }).click()
  await page.waitForSelector('.serment')
  const s = await save(page)
  ck('le Serment est sauvé avec sa cible', s.serment?.id === 'pelerin' && s.serment.cible === SERMENTS.pelerin.cibles[0], JSON.stringify(s.serment))
  ck('il remplace le Vœu et repart de la zone 1', s.voeu === null && s.currentZone === 1 && s.biome === 'croisade')
  ck('le Sceau déjà gagné reste', s.sceaux.solde === 15)
  propre(erreurs)
  await ctx.close()
}

for (const vp of [...ECRANS, { width: 1100, height: 900 }, { width: 768, height: 900 }]) {
  titre(`2. ${vp.width} : le run sous Serment, trois Sceaux sur l'armée`)
  const { ctx, page, erreurs } = await ouvrir(nav, fini({
    counts: grandeArmee, serment: { id: 'mains', cible: 16 }, sceaux: { pelerin: 13, mains: 15, solde: 19 },
    currentZone: 9, zonesUnlocked: 9, zonesCleared: 8, inventory: [], equipped: { arme: RELIQUE, armure: null, banniere: null, amulette: null },
  }), vp)
  ck('la règle et la cible sont affichées', await page.evaluate(({ rappel }) => {
    const t = document.querySelector('.serment')?.textContent ?? ''
    return t.includes(rappel) && t.includes('Zone 16')
  }, SERMENTS.mains))
  ck('une bannière par Sceau', (await page.locator('.standard').count()) === 3)
  const niveaux = await page.locator('.standard').evaluateAll(l => l.map(e => e.dataset.niveau).join())
  ck('chacune à son niveau', niveaux === '1,1,3', niveaux)
  await jusqua(page, () => page.evaluate(() => [...document.querySelectorAll('.standard')].every(e => e.getAnimations().length === 0)))
  const gene = await page.evaluate(() => {
    const cibles = ['.enemy-sprite', '.hp-bar', '.hp-label', '.enemy-name', '.serment', '.quest', '.zone-header']
    return [...document.querySelectorAll('.standard')].flatMap(e => {
      const a = e.querySelector('svg').getBoundingClientRect()
      const vus = cibles.filter(c => [...document.querySelectorAll(c)].some(n => {
        const b = n.getBoundingClientRect()
        return a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1
      }))
      return a.left < 0 || a.right > innerWidth ? [...vus, 'hors écran'] : vus
    })
  })
  ck('elles ne couvrent rien et restent à l’écran', gene.length === 0, [...new Set(gene)].join(', '))
  const tailles = await page.locator('.standard svg').evaluateAll(l => l.map(e => Math.round(e.getBoundingClientRect().width)))
  ck('elles sont assez grandes pour être vues', tailles.every(t => t >= 18), tailles.join())
  if (vp.width > 900) {
    const libre = await page.evaluate(() => document.querySelector('.actives').getBoundingClientRect().top - document.querySelector('.compo').getBoundingClientRect().bottom)
    ck('la composition reste au-dessus des compétences', libre >= 0, `${Math.round(libre)} px`)
  }
  ck('le panneau dit que les reliques dorment', await page.locator('.relic-dorment').count() === 1)
  ck('pas de débordement horizontal', !(await debordement(page)))
  await page.locator('.zone-header').evaluate(e => e.scrollIntoView({ block: 'start' }))
  await photo(page, 'run-et-sceaux', vp)
  propre(erreurs)
  await ctx.close()
}

const sansArmee = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }
const toucher = (page) => page.evaluate(() => {
  const b = document.querySelector('.standard-geste')
  const r = b.getBoundingClientRect()
  const points = [[0.5, 0.5], [0.5, 0.08], [0.5, 0.92], [0.08, 0.5], [0.92, 0.5]]
  return {
    largeur: Math.round(r.width), hauteur: Math.round(r.height),
    dehors: r.left < 0 || r.right > innerWidth,
    rates: points.filter(([x, y]) => document.elementFromPoint(r.left + r.width * x, r.top + r.height * y) !== b).map(String),
  }
})
for (const vp of [...ECRANS, { width: 1100, height: 900 }, { width: 768, height: 900 }]) {
  for (const [nom, counts] of [['sans armée', sansArmee], ['grande armée', grandeArmee]]) {
    titre(`2 bis. ${vp.width}, ${nom} : la bannière se touche`)
    const { ctx, page, erreurs } = await ouvrir(nav, fini({ counts, sceaux: { pelerin: 13, mains: 15, solde: 19 }, currentZone: 9, zonesUnlocked: 9, zonesCleared: 8 }), vp)
    await page.locator('.standard-geste').evaluate(e => e.scrollIntoView({ block: 'center' }))
    await jusqua(page, () => page.evaluate(() => [...document.querySelectorAll('.standard')].every(e => e.getAnimations().every(a => a.constructor.name !== 'CSSAnimation'))))
    await page.waitForTimeout(900)
    const t = await toucher(page)
    ck('au moins 44 px sur 44', t.largeur >= 44 && t.hauteur >= 44, `${t.largeur} x ${t.hauteur}`)
    ck('entière à l\'écran', !t.dehors)
    ck('le doigt la touche au centre et aux bords', t.rates.length === 0, t.rates.join(' '))
    const bouge = () => page.locator('.standard.actif').evaluate(e => e.getAnimations().some(a => a.constructor.name === 'Animation'))
    await page.locator('.enemy-sprite').click({ force: true })
    ck('frapper l\'ennemi ne la fait pas réagir', !(await bouge()))
    await page.locator('.standard-geste').click()
    ck('la toucher la fait réagir', await bouge())
    await photo(page, `banniere-${nom === 'sans armée' ? 'seule' : 'armee'}`, vp)
    propre(erreurs)
    await ctx.close()
  }
}

for (const vp of ECRANS) {
  titre(`3. ${vp.width} : la cible tombe, le Sceau arrive`)
  const { ctx, page, erreurs } = await ouvrir(nav, devantBoss(13, { serment: { id: 'pelerin', cible: 13 } }), vp)
  ck('le Sceau gagné est annoncé', await jusqua(page, () => page.isVisible('.zone-transition-sceau'), { pas: 100, max: 100 }))
  await page.waitForTimeout(900)
  const coupes = await page.evaluate(() => [...document.querySelectorAll('.zone-transition button')].filter(b => {
    const r = b.getBoundingClientRect()
    return ![r.top + 3, r.bottom - 3].every(y => b.contains(document.elementFromPoint(r.left + r.width / 2, y)))
  }).length)
  const boutons = await page.locator('.zone-transition button').count()
  ck('les trois voies se touchent sans défiler', boutons >= 3 && coupes === 0, `${boutons} boutons, ${coupes} coupés`)
  await photo(page, 'sceau-gagne', vp)
  ck('sa bannière est plantée', (await page.locator('.standard[data-serment="pelerin"]').count()) === 1)
  ck('le Sceau est sauvé', await jusqua(page, async () => (await save(page)).sceaux?.pelerin === 13))
  propre(erreurs)
  await ctx.close()
}

for (const vp of ECRANS) {
  titre(`4. ${vp.width} : partir avant la cible, rien n'est perdu`)
  const { ctx, page, erreurs } = await ouvrir(nav, fini({ serment: { id: 'solde', cible: 15 }, sceaux: { solde: 10 } }), vp)
  await ouvrirCroisade(page)
  ck('la fenêtre prévient', ((await page.textContent('.crusade-serment')) ?? '').includes('zone 15'))
  await page.locator('.modal-btn.primary', { hasText: 'Croisade' }).click()
  ck('un message le dit', await jusqua(page, () => page.isVisible('.serment-toast'), { pas: 100 }))
  await photo(page, 'serment-manque', vp)
  const s = await save(page)
  ck('le Serment est fini, le Sceau reste', s.serment === null && s.sceaux.solde === 10)
  ck('le bandeau a disparu', (await page.locator('.serment').count()) === 0)
  ck('pas de débordement horizontal', !(await debordement(page)))
  propre(erreurs)
  await ctx.close()
}

titre('5. Avant l\'Arbre fini, on voit sans pouvoir jurer')
{
  const { ctx, page, erreurs } = await ouvrir(nav, fini({ treeNodes: ARBRE.slice(0, -2), sceaux: { mains: 16 } }))
  await ouvrirCroisade(page)
  ck('les nœuds manquants sont comptés', ((await page.textContent('.serments')) ?? '').includes('encore 2 nœuds'))
  ck('aucun Serment à toucher', (await page.locator('button.serment-choix').count()) === 0)
  ck('le Sceau gagné reste dans la liste', (await page.locator('.serment-choix').count()) === 1)
  propre(erreurs)
  await ctx.close()
}
{
  const { ctx, page, erreurs } = await ouvrir(nav, fini({ treeNodes: ['racine'] }))
  await ouvrirCroisade(page)
  ck('au début du jeu, rien n\'en parle', (await page.locator('.serments').count()) === 0)
  ck('ni bannière sur l\'armée', (await page.locator('.standard').count()) === 0)
  propre(erreurs)
  await ctx.close()
}

titre('6. Chaque règle change vraiment les chiffres du jeu')
{
  const nombre = (texte) => Number(texte.replace(/[^\d,]/g, '').replace(',', '.')) * (/M/.test(texte) ? 1e6 : 1)
  const chiffres = async (serment) => {
    const partie = fini({ counts: { ...armee, paysan: 3, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }, serment, currentZone: 1,
      zonesUnlocked: 4, zonesCleared: 0, equipped: { arme: RELIQUE, armure: null, banniere: null, amulette: null } })
    const { ctx, page, erreurs } = await ouvrir(nav, partie)
    const degats = nombre(await page.textContent('.dps-value'))
    const prix = nombre((await page.locator('.unit-cost').first().textContent()).replace(/×\d+/, ''))
    propre(erreurs)
    await ctx.close()
    return { degats, prix }
  }
  const libre = await chiffres(null)
  const [pelerin, mains, solde] = [await chiffres({ id: 'pelerin', cible: 13 }), await chiffres({ id: 'mains', cible: 15 }), await chiffres({ id: 'solde', cible: 10 })]
  const vu = (c) => `${JSON.stringify(libre)} puis ${JSON.stringify(c)}`
  ck('sans l\'Arbre, l\'armée frappe au moins deux fois moins fort', pelerin.degats > 0 && pelerin.degats * 2 < libre.degats, vu(pelerin))
  ck('sans reliques, l\'armée frappe moins fort', mains.degats > 0 && mains.degats < libre.degats, vu(mains))
  ck('sans reliques, les recrues gardent leur prix', mains.prix === libre.prix, vu(mains))
  ck('sous la Solde, la recrue coûte un million de fois plus', solde.prix / libre.prix > 5e5 && solde.prix / libre.prix < 2e6, vu(solde))
  ck('sous la Solde, l\'armée frappe comme avant', solde.degats === libre.degats, vu(solde))
}

await nav.close()
bilan()
