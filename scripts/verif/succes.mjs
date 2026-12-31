// Les succès : un bonus compte à l'instant où il est accordé, sans rechargement.
// La mesure porte sur les dégâts réellement infligés à l'ennemi, pas sur un
// libellé, et se compare à ce que la même partie frappe après rechargement.
//
//   node scripts/verif/succes.mjs [port] [chemin playwright]

import { chromium, URL_JEU, ck, titre, bilan, SAVE, ouvrir, save, jusqua } from './_socle.mjs'

const navigateur = await chromium.launch()

async function ouvrirFige(save, viewport = { width: 1280, height: 900 }) {
  const ctx = await navigateur.newContext({ viewport })
  await ctx.addInitScript(s => {
    Math.random = () => 0.99
    if (sessionStorage.getItem('semee')) return
    sessionStorage.setItem('semee', '1')
    localStorage.setItem('croisade.save', s)
  }, JSON.stringify(save))
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', e => erreurs.push(String(e)))
  await page.clock.install()
  await charger(page, () => page.goto(URL_JEU))
  return { ctx, page, erreurs }
}

async function charger(page, aller) {
  await aller()
  await page.waitForSelector('.game')
  await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 2000)
}

async function frappe(page) {
  const attente = await page.evaluate(() => {
    const phase = document.querySelector('.tambour .anneau').getAnimations()[0].startTime
    return 4000 + (800 - ((performance.now() - phase - 400) % 800 + 800) % 800)
  })
  await page.clock.runFor(Math.round(attente))
  const avant = await page.locator('.pop.damage-pop').count()
  await page.click('.enemy-sprite', { force: true })
  const verdict = await page.getAttribute('.tambour', 'data-verdict')
  if (verdict !== 'rate') throw new Error(`clic attendu a contretemps, juge ${verdict}`)
  const texte = await page.locator('.pop.damage-pop').nth(avant).textContent()
  return Number(texte.replace(/[^\d]/g, ''))
}

async function fenetre(page) {
  await page.click('.header-btn:has-text("Succès")')
  const texte = await page.locator('.modal').textContent()
  await page.click('.modal .modal-btn:has-text("Fermer")')
  return texte.replace(/\s+/g, ' ')
}

titre('1. Une partie créditée à l’ouverture frappe avec son bonus, sans rechargement')
{
  const { ctx, page, erreurs } = await ouvrirFige(SAVE({
    frappeNiveau: 6, counts: { paysan: 0 }, wavesTotal: 1e6, bossKills: 1e5, critCount: 1e6,
    activesCast: 1e5, forgeCount: 1e5, fuseCount: 1e5, goldTotal: 1e15, prestigeCount: 500,
  }))
  const tout = await fenetre(page)
  const sur = await frappe(page)
  await charger(page, () => page.reload())
  const apres = await frappe(page)
  ck('le bonus est annoncé dès l’ouverture', !tout.includes('Aucun bonus') && /×\d+,\d+/.test(tout))
  ck('le clic inflige autant avant qu’après rechargement', sur === apres && sur > 61, `${sur} puis ${apres}`)
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()
}

titre('2. Un succès gagné en jouant majore les dégâts sur-le-champ')
{
  const { ctx, page, erreurs } = await ouvrirFige(SAVE({
    frappeNiveau: 60, gold: 1e15, counts: { paysan: 9 }, currentZone: 30, zonesUnlocked: 30, deepestEver: 30,
  }))
  const avant = await frappe(page)
  await page.click('.unit:has-text("Paysan")')
  const sur = await frappe(page)
  const tout = await fenetre(page)
  await charger(page, () => page.reload())
  const apres = await frappe(page)
  ck('la fenêtre Succès dit le bonus sans rechargement', !tout.includes('Aucun bonus') && /×\d+,\d+/.test(tout))
  ck('le clic inflige plus dès l’achat', sur > avant, `${avant} puis ${sur}`)
  ck('le clic inflige autant avant qu’après rechargement', sur === apres, `${sur} puis ${apres}`)
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()
}

titre('3. La fenêtre range les succès par famille, lisible à 375 px')
{
  const { ctx, page, erreurs } = await ouvrirFige(SAVE({ counts: { paysan: 30 } }), { width: 375, height: 740 })
  await page.click('.header-btn:has-text("Succès")')
  const vue = await page.evaluate(() => {
    const cartes = [...document.querySelectorAll('.achievement')]
    const paysans = cartes.find(c => c.querySelector('.achievement-title')?.textContent.includes('Paysans'))
    const grille = document.querySelector('.achievement-grid')
    return {
      cartes: cartes.length,
      paysans: paysans?.textContent.replace(/\s+/g, ' ').trim() ?? '',
      barre: paysans?.querySelector('.achievement-bar span')?.style.width ?? '',
      deborde: document.documentElement.scrollWidth > innerWidth || grille.scrollWidth > grille.clientWidth + 1,
      obtenusVisibles: [...document.querySelectorAll('.achievement-grid li')].filter(li => li.checkVisibility()).length,
      total: document.querySelector('.modal-title').textContent.trim(),
      bonus: document.querySelector('.achievement-bonus').textContent.replace(/\s+/g, ' ').trim(),
    }
  })
  ck('une carte par famille et par exploit, pas une par succès', vue.cartes > 0 && vue.cartes < 60, `${vue.cartes}`)
  ck('la famille montre le prochain palier et x/y', /2 \/ 8 obtenus/.test(vue.paysans) && /30 \/ 50/.test(vue.paysans), vue.paysans)
  ck('la barre suit la progression', vue.barre === '60%', vue.barre)
  ck('les succès obtenus sont repliés', vue.obtenusVisibles === 0, `${vue.obtenusVisibles}`)
  ck('le total est en tête', /\d+ \/ 236$/.test(vue.total), vue.total)
  ck('le bonus dit ce qu il multiplie', vue.bonus.includes('Dégâts des troupes et de la Frappe ×'), vue.bonus)
  ck('rien ne déborde', !vue.deborde)
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()
}

const relique = (defId, rarity = 'commun') => ({ uid: defId.length, defId, rarity, level: 0 })
const MEUTE = { arme: relique('arc_lunaire', 'mythique'), armure: relique('peau_loup'), banniere: relique('banniere_loup'), amulette: relique('amulette_os') }
const gagne = (page, id) => jusqua(page, async () => (await save(page)).achievements.includes(id))

titre('4. Ce que la partie porte déjà est crédité à l’ouverture')
{
  const { ctx, page, erreurs } = await ouvrir(navigateur, SAVE({
    equipped: MEUTE, sceaux: { pelerin: 15 }, tir: { mult: 1, ticks: 0, recharge: 0, record: 2400 },
    departAchete: true, runDepart: 30, currentZone: 30, zonesUnlocked: 30, zonesCleared: 29, deepestEver: 40,
    legendTroops: ['jacquerie'], troopUpgrades: { paysan: 16 },
  }))
  for (const id of ['air-de-famille', 'familles-completes-1', 'premiere-mythique', 'premier-sceau', 'oeil-de-lynx',
    'depart-choisi', 'depart-lointain', 'troupes-legendaires-1', 'legende-vivante']) {
    ck(`${id} est crédité`, await gagne(page, id))
  }
  ck('les sortes portées sont retenues', (await save(page)).exploits.includes('sorte:arc_lunaire'))
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()
}

titre('5. Les exploits se gagnent par le geste qui les nomme')
{
  const { ctx, page, erreurs } = await ouvrir(navigateur, SAVE({
    gold: 1e9, deepestEver: 10, currentZone: 2, zonesUnlocked: 10, legendeCount: 1, pantheon: { fureur: 3 },
    equipped: { arme: relique('hache_brisee'), armure: null, banniere: null, amulette: null },
    sceaux: { pelerin: 13 }, oiseauGarde: 'aigle',
  }))
  await page.click('.standard-geste')
  ck('lâcher l’oiseau', await gagne(page, 'oiseau-lache'))
  await page.click('.relic-forge-max')
  ck('forger cinq niveaux avec Max', await gagne(page, 'coup-de-maitre'))
  await page.click('.header-btn.legende')
  await page.click('[role="tab"]:has-text("Panthéon")')
  await page.click('.respec')
  await page.click('.confirmation .modal-btn.primary')
  ck('redistribuer le Panthéon', await gagne(page, 'redistribution'))
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()
}

for (const [zone, id] of [[11, 'armee-comptee'], [16, 'sablier']]) {
  titre(`6. Le boss de la zone ${zone} vaut son exploit`)
  const { ctx, page, erreurs } = await ouvrir(navigateur, SAVE({
    currentZone: zone, zonesUnlocked: zone, zonesCleared: zone - 1, deepestEver: zone - 1, wave: 999,
    counts: { paysan: 300, soldat: 100, chevalier: 2000, champion: 1000 }, pantheon: { fureur: 200 },
  }))
  ck(`${id} est gagné`, await gagne(page, id))
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()
}

titre('7. Un pouvoir légendaire vu à l’écran vaut son exploit')
{
  const { ctx, page, erreurs } = await ouvrir(navigateur, SAVE({
    currentZone: 2, zonesUnlocked: 2, deepestEver: 2, wave: 1, counts: { paysan: 1, chevalier: 10 },
    legendTroops: ['charge'], troopUpgrades: { chevalier: 16 },
  }))
  ck('la Grande Charge est retenue', await gagne(page, 'pouvoir-charge'))
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()
}

for (const [width, height] of [[375, 740], [1280, 900]]) {
  const { ctx, page } = await ouvrir(navigateur, SAVE(), { width, height })
  await page.click('.header-btn:has-text("Succès")')
  await page.locator('.achievement', { hasText: 'Familles au complet' }).scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/succes-familles-${width}.png` })
  await page.locator('.achievement', { hasText: 'Trois fois parole' }).scrollIntoViewIfNeeded()
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/succes-uniques-${width}.png` })
  await ctx.close()
}

await navigateur.close()
bilan()
