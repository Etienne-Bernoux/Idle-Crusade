import { chromium, URL_JEU, ck, titre, bilan, SAVE, ouvrir, save, jusqua } from './_socle.mjs'
import { zoneAt } from '../../src/lib/content.js'
import { LEGEND_LEVEL, RANK_LEVELS } from '../../src/lib/upgrades.js'
import { TROOP_ORDER } from '../../src/lib/content.js'

const CLICHES = process.argv[4] ?? null
const TEL = { width: 375, height: 812, hasTouch: true, isMobile: true }
const BUREAU = { width: 1280, height: 900 }
const VUES = { '375': TEL, '1280': BUREAU }

const QUATRIEME = Object.fromEntries(TROOP_ORDER.map(id => [id, LEGEND_LEVEL]))
const TROISIEME = Object.fromEntries(TROOP_ORDER.map(id => [id, RANK_LEVELS.at(-1)]))
const partie = (o = {}) => SAVE({
  troopUpgrades: QUATRIEME,
  currentZone: 14, zonesUnlocked: 14, zonesCleared: 13, deepestEver: 14, legendeDeepest: 14, legendeCount: 1,
  counts: { paysan: 1, soldat: 1, chevalier: 1, champion: 1, paladin: 1 }, ...o,
})

const cliche = async (page, nom, o = {}) => { if (CLICHES) await page.screenshot({ path: `${CLICHES}/${nom}.png`, ...o }) }
const vague = (page) => page.getByText(/Vague \d+ \//).first().textContent().then(t => Number(t.match(/\d+/)[0]))
const costumes = (page) => page.evaluate(() => [...new Set([...document.querySelectorAll('img')]
  .filter(i => !i.closest('.modal') && !i.closest('.scene'))
  .map(i => i.src.match(/(\w+)_legende/)?.[1]).filter(Boolean))].sort())

const faceAuBoss = (zone, pct, legendTroops, o = {}) => {
  const { waves, boss } = zoneAt(zone)
  return partie({
    legendTroops, currentZone: zone, zonesUnlocked: zone, zonesCleared: zone - 1, deepestEver: zone, legendeDeepest: zone,
    wave: waves, enemyName: boss.name, enemyHp: Math.floor(boss.hpMax * pct / 100), bossFired: [], ...o,
  })
}
const vie = async (page) => {
  await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
  const { enemyHp, currentZone } = await save(page)
  return Math.round(enemyHp / zoneAt(currentZone).boss.hpMax * 100)
}
const libre = (page) => page.evaluate(() => {
  const boutons = [...document.querySelectorAll('.game button')].filter(b => {
    const r = b.getBoundingClientRect()
    return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && !b.disabled
  })
  return boutons.length > 0 && boutons.every(b => {
    const r = b.getBoundingClientRect()
    return !document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.scene')
  })
})
const titreLibre = (page) => page.evaluate(() => {
  const t = document.querySelector('.scene .titre')?.getBoundingClientRect()
  const a = document.querySelector('.annonce')?.getBoundingClientRect()
  if (!t) return { ok: false, detail: 'pas de titre' }
  if (!a) return { ok: false, detail: 'pas de bandeau à comparer' }
  return { ok: t.top >= a.bottom || t.bottom <= a.top, detail: `titre ${Math.round(t.top)}, bandeau ${Math.round(a.top)}-${Math.round(a.bottom)}` }
})
const dansLeCombat = (page) => page.evaluate(() => {
  const s = document.querySelector('.scene')?.getBoundingClientRect()
  const c = document.querySelector('.combat')?.getBoundingClientRect()
  if (!s || !c) return { ok: false, detail: 'pas de scène ou pas de zone de combat' }
  const dedans = s.top >= c.top - 1 && s.bottom <= c.bottom + 1 && s.left >= c.left - 1 && s.right <= c.right + 1
  return { ok: dedans && s.height < innerHeight, detail: `scène ${Math.round(s.top)}-${Math.round(s.bottom)}, combat ${Math.round(c.top)}-${Math.round(c.bottom)}, écran ${innerHeight}` }
})
const scenes = (page) => page.locator('.scene').count()
const parait = (page, scene) => jusqua(page, async () => (await page.locator(`.scene.${scene}`).count()) > 0, { pas: 50, max: 80 })

async function ouvrirAvecHorloge(partieJouee, vue) {
  const { width, height, ...reste } = vue
  const ctx = await navigateur.newContext({ viewport: { width, height }, ...reste })
  await ctx.clock.install()
  await ctx.addInitScript(s => localStorage.setItem('croisade.save', s), JSON.stringify(partieJouee))
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', e => erreurs.push(String(e)))
  await page.goto(URL_JEU, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.game')
  return { ctx, page, erreurs }
}

const navigateur = await chromium.launch({ channel: 'chrome', headless: true })

for (const [largeur, vue] of Object.entries(VUES)) {
  titre(`Écran de la Légende (${largeur} px)`)
  const { ctx, page, erreurs } = await ouvrir(navigateur, partie({ legendePoints: 550, troopUpgrades: {} }), vue)
  await page.locator('.header-btn', { hasText: 'Légende' }).click()
  await page.getByRole('tab', { name: 'Troupes' }).click()
  await page.waitForSelector('.troupes-legende')
  await jusqua(page, () => page.evaluate(() => [...document.querySelectorAll('.troupe img')].every(i => i.complete && i.naturalWidth > 0)), { pas: 100 })
  const ouvre = await page.locator('.troupe-ouvre').allTextContents()
  ck('chaque carte dit ce qu\'elle ouvre, sans rien exiger', ouvre.length === 5 && ouvre[0].includes('trois entraînements de plus et la 4ᵉ étoile du Paysan'), ouvre[0])
  const mesure = await page.evaluate(() => {
    const boutons = [...document.querySelectorAll('.troupe-bouton')].map(b => b.getBoundingClientRect().height)
    const modale = document.querySelector('.troupes-legende').closest('.modal')
    return {
      lignes: boutons.length, min: Math.min(...boutons), achetables: document.querySelectorAll('.troupe-bouton:not(:disabled)').length,
      deborde: document.documentElement.scrollWidth > innerWidth || modale.scrollWidth > modale.clientWidth,
      images: [...document.querySelectorAll('.troupe img')].every(i => i.naturalWidth > 0),
    }
  })
  ck('cinq troupes listées, images chargées', mesure.lignes === 5 && mesure.images)
  ck('les cinq sont achetables', mesure.achetables === 5, `${mesure.achetables}`)
  ck('aucun débordement horizontal', !mesure.deborde)
  ck('boutons de 44 px au moins', mesure.min >= 44, `${mesure.min}`)
  await page.locator('.troupes-legende').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await cliche(page, `legende-section-${largeur}`)
  await page.locator('.troupe[data-legende="charge"]').scrollIntoViewIfNeeded()
  await cliche(page, `legende-section-suite-${largeur}`)
  await page.locator('.troupe[data-legende="jacquerie"] button').click()
  await page.waitForSelector('.modal.deblocage')
  await page.waitForTimeout(400)
  await cliche(page, `legende-confirmation-${largeur}`)
  await page.locator('.modal.deblocage .ghost').click()
  await page.waitForSelector('.modal.deblocage', { state: 'detached' })
  ck('annuler ne dépense rien', (await save(page)).legendePoints === 550)
  for (const id of ['jacquerie', 'lances', 'charge', 'geant', 'jugement']) {
    await page.locator(`.troupe[data-legende="${id}"] button`).click()
    await page.locator('.modal.deblocage .primary').click()
    await page.waitForSelector('.modal.deblocage', { state: 'detached' })
  }
  const apres = await save(page)
  ck('cinq achats enregistrés aussitôt', apres.legendePoints === 50 && apres.legendTroops.join() === 'jacquerie,lances,charge,geant,jugement', `${apres.legendePoints} ${apres.legendTroops}`)
  const sommeils = await page.locator('.troupe-sommeil').allTextContents()
  ck('les cinq cartes attendent la 4ᵉ étoile', sommeils.length === 5 && sommeils[0].includes('S\'éveille à la 4ᵉ étoile du Paysan'), sommeils[0])
  ck('débloquer ne joue aucune évolution', await page.locator('.evolution').count() === 0)
  ck('aucun débordement après achat', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.locator('.troupe[data-legende="jacquerie"]').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await cliche(page, `legende-achetee-${largeur}`)
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()

  const rang = (lieu) => lieu.locator('.stars').getAttribute('aria-label')
  const ouvrirForge = async (p) => {
    await p.locator('.header-btn', { hasText: 'Améliorer' }).click()
    await p.waitForSelector('.barracks-list')
    await p.waitForTimeout(400)
  }
  const mesureForge = (p) => p.evaluate(() => {
    const modale = document.querySelector('.barracks-list').closest('.modal')
    return {
      deborde: document.documentElement.scrollWidth > innerWidth || modale.scrollWidth > modale.clientWidth,
      petits: [...modale.querySelectorAll('*')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).length,
      min: Math.min(...[...modale.querySelectorAll('button')].map(b => b.getBoundingClientRect().height)),
    }
  })
  const propre = (m) => !m.deborde && m.petits === 0 && m.min >= 44

  titre(`Améliorer, troupe non débloquée (${largeur} px)`)
  const ferme = await ouvrir(navigateur, partie({ legendePoints: 150, troopUpgrades: TROISIEME, gold: 1e12 }), vue)
  await ouvrirForge(ferme.page)
  const close = ferme.page.locator('.barracks-troop[data-troop="paysan"]')
  ck('la quatrième étoile est grisée', await close.locator('.barracks-role .fourth.missing').count() === 1 && await close.locator('.pip').count() === 13)
  ck('une ligne renvoie à l\'écran Légende', (await close.locator('.barracks-sommeil').innerText()).includes('se débloque à l\'écran Légende, 100 points'))
  ck('l\'entraînement s\'arrête à 12, sans achat', await close.locator('.barracks-train').isDisabled() && await close.locator('.barracks-max').count() === 0 && (await close.locator('.barracks-train').innerText()).includes('Entraînement au maximum'))
  const mesureFermee = await mesureForge(ferme.page)
  ck('sans débordement, 12 px et 44 px au moins', propre(mesureFermee), JSON.stringify(mesureFermee))
  await cliche(ferme.page, `ameliorer-verrouillee-${largeur}`)
  await ferme.ctx.close()

  titre(`Améliorer, troupe débloquée (${largeur} px)`)
  const forge = await ouvrir(navigateur, partie({ legendTroops: ['jacquerie'], troopUpgrades: { ...TROISIEME, paysan: 13 }, gold: 1e12 }), vue)
  const fiche = forge.page.locator('.barracks-troop[data-troop="paysan"]')
  await ouvrirForge(forge.page)
  ck('quinze pastilles et l\'étoile violette', await fiche.locator('.pip').count() === 16 && await fiche.locator('.pip.done').count() === 13 && await fiche.locator('.pip.fourth.asleep').count() === 1)
  const pastilles = await fiche.locator('.pip').evaluateAll(els => els.map(e => e.getBoundingClientRect().width))
  ck('chaque pastille reste visible', pastilles.every(l => l >= 6), pastilles.map(Math.round).join(' '))
  const mesureOuverte = await mesureForge(forge.page)
  ck('sans débordement, 12 px et 44 px au moins', propre(mesureOuverte), JSON.stringify(mesureOuverte))
  await cliche(forge.page, `ameliorer-en-cours-${largeur}`)
  await fiche.locator('.barracks-train').click()
  await fiche.locator('.barracks-train').click()
  ck('au niveau 15 l\'étoile dort encore', await rang(fiche.locator('.barracks-role')) === 'Rang 3 sur 4, quatrième étoile endormie', await rang(fiche.locator('.barracks-role')))
  ck('le bouton propose de faire évoluer en or', (await fiche.locator('.barracks-train').innerText()).includes('Faire évoluer'))
  await fiche.locator('.barracks-train').click()
  await forge.page.locator('.evolution[data-etoile="awake"]').waitFor()
  ck('la scène dévoile le costume', /_legende/.test(await forge.page.locator('.evolution-figure img').getAttribute('src')))
  await forge.page.waitForTimeout(1000)
  await cliche(forge.page, `ameliorer-evolution-${largeur}`)
  await jusqua(forge.page, async () => await forge.page.locator('.evolution').count() === 0)
  ck('quatre étoiles sur quatre', await rang(fiche.locator('.barracks-role')) === 'Rang 4 sur 4')
  ck('le niveau 16 est sauvé', await jusqua(forge.page, async () => (await save(forge.page)).troopUpgrades.paysan === LEGEND_LEVEL))
  await cliche(forge.page, `ameliorer-apres-${largeur}`)
  await forge.page.locator('.modal-btn', { hasText: 'Fermer' }).click()
  await forge.page.waitForSelector('.modal', { state: 'detached' })
  ck('l\'armée porte la quatrième étoile', await rang(forge.page.locator('.army-rank[data-troop="paysan"]')) === 'Rang 4 sur 4')
  ck('les autres troupes restent à trois', await rang(forge.page.locator('.army-rank[data-troop="soldat"]')) === 'Rang 3 sur 3')
  await forge.page.waitForTimeout(1500)
  await cliche(forge.page, `armee-quatre-etoiles-${largeur}`)
  ck('aucune erreur', forge.erreurs.length === 0, forge.erreurs[0])
  await forge.ctx.close()

  titre(`Ancienne partie déjà payée, sous la 4ᵉ étoile (${largeur} px)`)
  const dort = await ouvrir(navigateur, partie({ legendTroops: ['jacquerie'], troopUpgrades: { paysan: RANK_LEVELS[1] } }), vue)
  await ouvrirForge(dort.page)
  const endormie = dort.page.locator('.barracks-troop[data-troop="paysan"]')
  ck('la quatrième étoile est acquise mais endormie', await endormie.getAttribute('data-etoile') === 'asleep' && await endormie.locator('.barracks-role .fourth.asleep').count() === 1)
  await endormie.scrollIntoViewIfNeeded()
  await cliche(dort.page, `ameliorer-endormie-${largeur}`)
  await dort.page.locator('.modal-btn', { hasText: 'Fermer' }).click()
  await dort.page.locator('.header-btn', { hasText: 'Légende' }).click()
  await dort.page.getByRole('tab', { name: 'Troupes' }).click()
  const sommeil = await dort.page.locator('.troupe-sommeil').allTextContents()
  ck('la carte dit qu\'elle attend la 4ᵉ étoile', sommeil.length === 1 && sommeil[0].includes('S\'éveille à la 4ᵉ étoile du Paysan'), sommeil[0])
  await dort.page.locator('.troupe[data-legende="jacquerie"]').scrollIntoViewIfNeeded()
  await dort.page.waitForTimeout(500)
  await cliche(dort.page, `legende-endormie-${largeur}`)
  await dort.ctx.close()

  titre(`Costumes dans l'armée (${largeur} px)`)
  const TOUTES = ['jacquerie', 'lances', 'charge', 'geant', 'jugement']
  const simple = await ouvrir(navigateur, partie({ legendTroops: TOUTES, troopUpgrades: Object.fromEntries(TROOP_ORDER.map(id => [id, LEGEND_LEVEL - 1])) }), vue)
  await simple.page.waitForTimeout(2500)
  const aucun = await costumes(simple.page)
  ck('sous la 4ᵉ étoile, chaque troupe garde son apparence', aucun.length === 0, aucun.join(' '))
  await cliche(simple.page, `armee-sous-le-rang-${largeur}`, { fullPage: true })
  await simple.ctx.close()
  const armee = await ouvrir(navigateur, partie({ legendTroops: TOUTES }), vue)
  await jusqua(armee.page, async () => (await costumes(armee.page)).length === 5)
  const vus = await costumes(armee.page)
  ck('à la 4ᵉ étoile les cinq costumes paraissent', vus.length === 5, vus.join(' '))
  await armee.page.waitForTimeout(2500)
  const largeurs = await armee.page.evaluate(() => [...document.querySelectorAll('.army-stars .stars')].map(e => Math.round(e.getBoundingClientRect().width)))
  ck('quatre étoiles ne prennent pas plus de place que trois (28 px)', largeurs.length === 5 && largeurs.every(l => l <= 28), largeurs.join(' '))
  await cliche(armee.page, `armee-${largeur}`, { fullPage: true })
  await armee.ctx.close()

  for (const [id, scene, depart, nom] of [['jacquerie', 'jacquerie', 5, 'la Jacquerie'], ['charge', 'charge', 1, 'la Grande Charge']]) {
    titre(`Scène de ${nom} (${largeur} px)`)
    const jeu = await ouvrir(navigateur, partie({ legendTroops: [id], wave: depart }), vue)
    const parue = await jusqua(jeu.page, async () => (await jeu.page.locator(`.scene.${scene}`).count()) > 0, { pas: 50, max: 80 })
    const bornee = await dansLeCombat(jeu.page)
    await jeu.page.waitForTimeout(650)
    await cliche(jeu.page, `scene-${scene}-${largeur}`)
    const degage = await titreLibre(jeu.page)
    ck('la scène paraît', parue)
    ck('la scène reste dans la zone de combat', bornee.ok, bornee.detail)
    ck('le titre ne chevauche pas le bandeau', degage.ok, degage.detail)
    ck('la scène laisse passer le doigt', await libre(jeu.page))
    ck('la vague avance', await vague(jeu.page) === 6, `${await vague(jeu.page)}`)
    ck('la scène se retire', await jusqua(jeu.page, async () => (await jeu.page.locator('.scene').count()) === 0))
    await jeu.page.waitForTimeout(1700)
    ck('une seule fois : la vague suivante résiste', await vague(jeu.page) === 6)
    ck('aucune erreur', jeu.erreurs.length === 0, jeu.erreurs[0])
    await jeu.ctx.close()
  }

  for (const [id, pct, reste, instant, nom] of [['lances', 75, 67, 650, 'la Pluie de lances'], ['geant', 58, 33, 850, 'le Géant']]) {
    titre(`Boss : ${nom} (${largeur} px)`)
    const jeu = await ouvrir(navigateur, faceAuBoss(14, pct, [id]), vue)
    const parue = await parait(jeu.page, id)
    const bornee = await dansLeCombat(jeu.page)
    await jeu.page.waitForTimeout(instant)
    await cliche(jeu.page, `scene-${id}-${largeur}`)
    const degage = await titreLibre(jeu.page)
    ck('la scène paraît', parue)
    ck('la scène reste dans la zone de combat', bornee.ok, bornee.detail)
    ck('le titre ne chevauche pas le bandeau', degage.ok, degage.detail)
    ck('la scène laisse passer le doigt', await libre(jeu.page))
    ck(`le boss tombe à ${reste} %`, await vie(jeu.page) === reste, `${await vie(jeu.page)}`)
    ck('la scène se retire', await jusqua(jeu.page, async () => await scenes(jeu.page) === 0))
    await jeu.page.waitForTimeout(2500)
    ck('une seule fois', await scenes(jeu.page) === 0 && await vie(jeu.page) === reste)
    ck('aucun débordement horizontal', await jeu.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    ck('aucune erreur', jeu.erreurs.length === 0, jeu.erreurs[0])
    await jeu.ctx.close()
  }

  titre(`Scène du Jugement (${largeur} px)`)
  const juge = await ouvrirAvecHorloge(faceAuBoss(16, 70, ['jugement']), vue)
  await juge.page.clock.runFor(60500)
  const parue = await parait(juge.page, 'jugement')
  const bornee = await dansLeCombat(juge.page)
  await juge.page.waitForTimeout(650)
  await cliche(juge.page, `scene-jugement-${largeur}`)
  const degage = await titreLibre(juge.page)
  ck('la scène paraît au sable écoulé', parue)
  ck('la scène reste dans la zone de combat', bornee.ok, bornee.detail)
  ck('le titre ne chevauche pas le bandeau', degage.ok, degage.detail)
  ck('la scène laisse passer le doigt', await libre(juge.page))
  ck('le boss garde ses blessures', await vie(juge.page) === 70, `${await vie(juge.page)}`)
  await juge.page.clock.runFor(2500)
  ck('la scène se retire', await scenes(juge.page) === 0)
  await juge.page.clock.runFor(121000)
  ck('une seule fois : au second sable le boss reprend ses forces', await vie(juge.page) === 100, `${await vie(juge.page)}`)
  ck('aucune seconde scène', await scenes(juge.page) === 0)
  ck('aucune erreur', juge.erreurs.length === 0, juge.erreurs[0])
  await juge.ctx.close()

  titre(`Deux exploits de suite (${largeur} px)`)
  const deux = await ouvrir(navigateur, faceAuBoss(14, 55, ['lances', 'geant'], { bossFired: [0] }), vue)
  ck('le Géant d\'abord', await parait(deux.page, 'geant'))
  ck('puis les lances, sans le couper', await parait(deux.page, 'lances'))
  ck('les deux retirent leur part', await vie(deux.page) === 22, `${await vie(deux.page)}`)
  await deux.ctx.close()
}

titre('Rattrapage : la règle s\'applique sans scène')
for (const [id, depart] of [['jacquerie', 5], ['charge', 1]]) {
  const ctx = await navigateur.newContext({ viewport: BUREAU })
  await ctx.addInitScript(([s]) => {
    localStorage.setItem('croisade.save', s)
    const maintenant = performance.now.bind(performance)
    window.__saut = 0
    window.__scenes = 0
    performance.now = () => maintenant() + window.__saut
    new MutationObserver(() => { if (document.querySelector('.scene')) window.__scenes++ })
      .observe(document, { childList: true, subtree: true })
  }, [JSON.stringify(partie({ legendTroops: [id], wave: depart }))])
  const page = await ctx.newPage()
  await page.goto(URL_JEU, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.game')
  await page.evaluate(() => { window.__saut = 8000 })
  const avance = await jusqua(page, async () => await vague(page) === 6, { pas: 100, max: 30 })
  ck(`${id} : la vague 6 est atteinte`, avance, `${await vague(page)}`)
  ck(`${id} : aucune scène`, await page.evaluate(() => window.__scenes) === 0)
  await ctx.close()
}

for (const [id, pct, reste] of [['lances', 75, 67], ['geant', 58, 33]]) {
  const ctx = await navigateur.newContext({ viewport: BUREAU })
  await ctx.addInitScript(([s]) => {
    localStorage.setItem('croisade.save', s)
    const maintenant = performance.now.bind(performance)
    window.__saut = 0
    window.__scenes = 0
    performance.now = () => maintenant() + window.__saut
    new MutationObserver(() => { if (document.querySelector('.scene')) window.__scenes++ })
      .observe(document, { childList: true, subtree: true })
  }, [JSON.stringify(faceAuBoss(14, pct, [id]))])
  const page = await ctx.newPage()
  await page.goto(URL_JEU, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.game')
  await page.evaluate(() => { window.__saut = 8000 })
  const applique = await jusqua(page, async () => await vie(page) === reste, { pas: 100, max: 30 })
  ck(`${id} : le boss tombe à ${reste} %`, applique, `${await vie(page)}`)
  ck(`${id} : aucune scène`, await page.evaluate(() => window.__scenes) === 0)
  await ctx.close()
}

titre('Sous la 4ᵉ étoile : débloquée mais endormie')
{
  const SOUS_LE_RANG = Object.fromEntries(TROOP_ORDER.map(id => [id, LEGEND_LEVEL - 1]))
  const toutes = ['jacquerie', 'lances', 'charge', 'geant', 'jugement']
  for (const depart of [1, 5]) {
    const { ctx, page } = await ouvrir(navigateur, partie({ legendTroops: toutes, troopUpgrades: SOUS_LE_RANG, wave: depart }))
    await page.waitForTimeout(2500)
    ck(`vague ${depart} inchangée, aucune scène`, await vague(page) === depart && await scenes(page) === 0)
    await ctx.close()
  }
  for (const pct of [75, 55]) {
    const { ctx, page } = await ouvrir(navigateur, faceAuBoss(14, pct, toutes, { troopUpgrades: SOUS_LE_RANG }))
    await page.waitForTimeout(2500)
    ck(`boss à ${pct} % intact, aucune scène`, await vie(page) === pct && await scenes(page) === 0)
    await ctx.close()
  }
  const juge = await ouvrirAvecHorloge(faceAuBoss(16, 70, toutes, { troopUpgrades: SOUS_LE_RANG }), BUREAU)
  await juge.page.clock.runFor(60500)
  ck('sable écoulé : le boss reprend ses forces, aucune scène', await vie(juge.page) === 100 && await scenes(juge.page) === 0)
  await juge.ctx.close()
}

titre('Sans amélioration, le boss est intact')
{
  const { ctx, page } = await ouvrir(navigateur, faceAuBoss(14, 55, []))
  await page.waitForTimeout(2500)
  ck('boss inchangé, aucune scène', await vie(page) === 55 && await scenes(page) === 0)
  await ctx.close()
}

titre('Sans amélioration, la vague résiste')
for (const depart of [1, 5]) {
  const { ctx, page } = await ouvrir(navigateur, partie({ wave: depart }))
  await page.waitForTimeout(2500)
  ck(`vague ${depart} inchangée`, await vague(page) === depart)
  await ctx.close()
}

async function ouvrirUneFois(partieJouee, vue) {
  const { width, height, ...reste } = vue
  const ctx = await navigateur.newContext({ viewport: { width, height }, ...reste })
  await ctx.addInitScript(s => {
    if (sessionStorage.getItem('pose')) return
    sessionStorage.setItem('pose', '1')
    localStorage.setItem('croisade.save', s)
  }, JSON.stringify(partieJouee))
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', e => erreurs.push(String(e)))
  await page.goto(URL_JEU, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.game')
  await page.waitForTimeout(1200)
  return { ctx, page, erreurs }
}

const sacrable = (o = {}) => partie({
  troopUpgrades: {}, legendePoints: 1500, pantheon: { fureur: 4 },
  counts: { paysan: 40, soldat: 30, chevalier: 20, champion: 10, paladin: 5 }, ...o,
})
const marque = (page) => page.evaluate(() => document.querySelector('.game').classList.contains('sacre'))
const hauteurEntete = (page) => page.evaluate(() => Math.round(document.querySelector('header').getBoundingClientRect().height))
const gabarit = (page) => page.evaluate(() => ['.combat', '.enemy', '.army'].map(q => Math.round(document.querySelector(q).getBoundingClientRect().height)).join(' / '))
const sansDebordement = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth
  && [...document.querySelectorAll('.combat, .modal')].every(e => e.scrollWidth <= e.clientWidth))
const touchables = (page) => page.evaluate(() => [...document.querySelectorAll('.enemy-sprite, .active-btn')].filter(b => {
  b.scrollIntoView({ block: 'nearest' })
  const r = b.getBoundingClientRect()
  return !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
}).map(b => b.className))
const enHaut = (page) => page.evaluate(() => document.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0 }))
const ouvrirPantheon = async (page) => {
  await page.locator('.header-btn', { hasText: 'Légende' }).click()
  await page.getByRole('tab', { name: 'Panthéon' }).click()
  await page.locator('.le-sacre').scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
}
const fermer = async (page) => {
  await page.locator('.modal-btn.ghost', { hasText: 'Fermer' }).click()
  await page.waitForSelector('.ecran-legende', { state: 'detached' })
}

for (const [largeur, vue] of Object.entries(VUES)) {
  titre(`Le Sacre (${largeur} px)`)
  const pauvre = await ouvrirUneFois(sacrable({ legendePoints: 999 }), vue)
  await ouvrirPantheon(pauvre.page)
  ck('carte montrée, grisée à 999 points', await pauvre.page.locator('.le-sacre .acheter').isDisabled())
  await cliche(pauvre.page, `sacre-carte-grisee-${largeur}`)
  await pauvre.ctx.close()

  const { ctx, page, erreurs } = await ouvrirUneFois(sacrable(), vue)
  ck('pas de sacre avant l\'achat', !(await marque(page)) && await page.locator('.sacre-cadre, .sacre-halo, .army-couronne').count() === 0)
  const entete = await hauteurEntete(page)
  const gabaritAvant = await gabarit(page)
  const degats = () => page.locator('.dps-value').textContent()
  const degatsAvant = await degats()
  await enHaut(page)
  await cliche(page, `sacre-jeu-avant-${largeur}`)
  await ouvrirPantheon(page)
  const taux = () => page.locator('.voies .biome-option-desc').allTextContents()
  ck('les quatre voies disent ×1,2', (await taux()).every(t => t.includes('(×1,2 par niveau)')))
  await cliche(page, `sacre-carte-avant-${largeur}`)
  await page.locator('.le-sacre .acheter').click()
  await page.waitForSelector('.modal.couronnement')
  await page.waitForTimeout(400)
  await cliche(page, `sacre-confirmation-${largeur}`)
  await page.locator('.modal.couronnement .ghost').click()
  await page.waitForSelector('.modal.couronnement', { state: 'detached' })
  ck('annuler ne dépense rien', (await save(page)).legendePoints === 1500 && !(await marque(page)))
  await page.locator('.le-sacre .acheter').click()
  await page.locator('.modal.couronnement .primary').click()
  ck('la scène du couronnement paraît', await jusqua(page, async () => await page.locator('.sacre-scene').count() === 1, { pas: 50 }))
  await page.waitForTimeout(1900)
  await cliche(page, `sacre-scene-${largeur}`)
  ck('puis elle s\'en va', await jusqua(page, async () => await page.locator('.sacre-scene').count() === 0, { pas: 200 }))
  const achete = await save(page)
  ck('1 000 points dépensés, achat gardé', achete.sacre === true && achete.legendePoints === 500, `${achete.legendePoints}`)
  ck('le jeu est consacré', await marque(page))
  ck('les dégâts de l\'armée montent avec le taux', await degats() !== degatsAvant, `${degatsAvant} puis ${await degats()}`)
  ck('cadre et lueur à l\'écran', await page.locator('.sacre-cadre').isVisible() && await page.locator('.sacre-halo').isVisible())
  const rangs = await page.locator('.army-rank').count()
  ck('chaque rang de l\'armée est couronné', rangs > 0 && await page.locator('.army-rank .army-couronne').count() === rangs && await page.locator('.army-couronne').first().isVisible(), `${rangs} rangs`)
  ck('le compteur de Légende est violet', await page.locator('.resource.legende .value').evaluate(e => getComputedStyle(e).color) === 'rgb(199, 125, 255)')
  ck('l\'en-tête n\'a pas grandi', await hauteurEntete(page) <= entete, `${entete} puis ${await hauteurEntete(page)}`)
  if (largeur === '1280') ck('le titre est couronné', await page.locator('.titre-sacre .couronne').isVisible())
  await page.waitForTimeout(3500)
  await enHaut(page)
  ck('le sacre ne déplace rien', await gabarit(page) === gabaritAvant, `${gabaritAvant} puis ${await gabarit(page)}`)
  ck('pas de rayons qui tournent', await page.locator('.sacre-rayons').count() === 0)
  await cliche(page, `sacre-jeu-apres-${largeur}`)
  if (CLICHES) await page.locator('header').screenshot({ path: `${CLICHES}/sacre-entete-${largeur}.png` }).catch(() => {})
  const masques = await touchables(page)
  ck('l\'ennemi et les compétences restent tapables', masques.length === 0, masques.join(' | '))
  ck('pas de débordement', await sansDebordement(page))
  await enHaut(page)
  await ouvrirPantheon(page)
  ck('les quatre voies disent ×1,3', (await taux()).every(t => t.includes('(×1,3 par niveau)')))
  ck('la carte est acquise', await page.locator('.le-sacre.acquis').count() === 1)
  ck('pas de débordement dans la fenêtre', await sansDebordement(page))
  await cliche(page, `sacre-carte-apres-${largeur}`)
  await fermer(page)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.game')
  await page.waitForTimeout(800)
  ck('le sacre survit au rechargement', await marque(page) && await page.locator('.sacre-cadre').isVisible())
  ck('aucune scène rejouée', await page.locator('.sacre-scene').count() === 0)
  await page.locator('.header-btn', { hasText: 'Légende' }).click()
  await page.getByRole('tab', { name: 'Entrer' }).click()
  await page.locator('.modal-btn.primary', { hasText: 'Entrer dans la Légende' }).click()
  await page.waitForTimeout(800)
  ck('la Légende garde le sacre', (await save(page)).sacre === true && await marque(page))
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

await navigateur.close()
bilan()
