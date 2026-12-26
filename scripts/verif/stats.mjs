import { chromium, ouvrir, ck, titre, bilan, jusqua, SAVE, viser } from './_socle.mjs'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const captures = process.argv[4]
const vues = [{ width: 1280, height: 900 }, { width: 375, height: 740 }, { width: 320, height: 640 }]
const troupes = (o = {}) => ({ paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0, ...o })
const loin = (o = {}) => SAVE({ counts: troupes({ paysan: 5 }), currentZone: 5, zonesUnlocked: 5, zonesCleared: 4, ...o })

const nombre = (texte) => Number(texte.replace(/[^\d,]/g, '').replace(',', '.'))
const lire = async (page, sel) => nombre(await page.locator(sel).first().innerText())
const pv = (page) => page.locator('.hp-label > span').nth(1).locator('span').innerText().then(nombre)
const present = async (page, sel) => (await page.locator(sel).count()) > 0
const ouvrirStats = async (page) => {
  if (!(await present(page, '.header-btn.stats'))) return false
  await page.locator('.header-btn.stats').click()
  await page.waitForSelector('.stats-modal')
  return true
}

const geometrie = (page) => page.evaluate(() => {
  const corps = document.querySelector('.stats-body')
  const croise = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1
  const chevauchements = [...corps.querySelectorAll('.row, .pairs li, .subtotal')].filter(ligne => {
    const boites = [...ligne.children].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height)
    return boites.some((a, i) => boites.slice(i + 1).some(b => croise(a, b)))
  }).map(e => e.textContent.trim().slice(0, 30))
  const bord = corps.getBoundingClientRect()
  const debordants = [...corps.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > bord.right + 1)
    .map(e => `${e.tagName}.${e.className}`).slice(0, 4)
  return {
    page: document.documentElement.scrollWidth - window.innerWidth,
    corps: corps.scrollWidth - corps.clientWidth,
    chevauchements,
    debordants,
  }
})

const fermetureVisible = (page) => page.evaluate(() => {
  const corps = document.querySelector('.stats-body')
  corps.lastElementChild.scrollIntoView({ block: 'end' })
  const b = document.querySelector('.stats-close')
  const r = b.getBoundingClientRect()
  const dessus = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  return { ok: r.top >= 0 && r.bottom <= window.innerHeight && dessus === b, cote: Math.min(r.width, r.height) }
})

for (const vp of vues) {
  titre(`Écran des statistiques — ${vp.width}px`)
  const { ctx, page, erreurs } = await ouvrir(nav, loin({ counts: troupes({ paysan: 120, soldat: 40, chevalier: 30 }), elan: { id: 'ban', ticks: 20 } }), vp)
  const entree = await present(page, '.header-btn.stats')
  ck('l entete propose les statistiques', entree)
  if (!entree) { await ctx.close(); continue }
  const bouton = await page.locator('.header-btn.stats').boundingBox()
  ck('entree d au moins 44 px', Math.min(bouton.width, bouton.height) >= 44, `${bouton.width}x${bouton.height}`)
  await ouvrirStats(page)
  for (const nom of ['damage', 'strike', 'crit', 'armor', 'gold', 'glory', 'relics', 'enemy', 'skills', 'records']) {
    ck(`section ${nom}`, await present(page, `section[data-stats="${nom}"]`))
  }
  const g = await geometrie(page)
  ck('aucun debordement horizontal', g.page <= 0 && g.corps <= 0 && !g.debordants.length, JSON.stringify(g))
  ck('aucun chevauchement', !g.chevauchements.length, g.chevauchements.join(' | '))
  const f = await fermetureVisible(page)
  ck('la croix reste a portee en bas de page', f.ok && f.cote >= 44, JSON.stringify(f))
  await page.keyboard.press('Escape')
  ck('Echap ferme', await jusqua(page, async () => !(await present(page, '.stats-modal')), { pas: 100, max: 15 }))
  ck('sans erreur', !erreurs.length, erreurs.join(' | '))
  await ctx.close()
}

titre('Le chiffre affiché est celui du combat')
{
  const { ctx, page } = await ouvrir(nav, loin({ counts: troupes({ paysan: 30, soldat: 3 }) }))
  if (await ouvrirStats(page)) {
    const entete = await lire(page, '.dps-value')
    const ecran = await lire(page, '[data-stats="dps"]')
    ck('degats par seconde egaux a ceux du combat', entete === ecran && ecran > 0, `${entete} / ${ecran}`)
    const coups = [await lire(page, '[data-stats="army-hit"]'), await lire(page, '[data-stats="army-crit"]')]
    const pertes = []
    let avant = await pv(page)
    for (let i = 0; i < 120 && pertes.length < 6; i++) {
      await page.waitForTimeout(100)
      const apres = await pv(page)
      if (apres < avant) pertes.push(avant - apres)
      avant = apres
    }
    ck('l ennemi perd a chaque battement le coup annonce', pertes.length >= 4 && pertes.every(p => coups.some(c => Math.abs(p - c) <= 1)), `${pertes.join(' ')} / ${coups.join(' ou ')}`)
    const ennemi = () => page.locator('section[data-stats="enemy"]').innerText()
    const vies = await ennemi()
    await page.waitForTimeout(1700)
    ck('les points de vie bougent sur l ecran', (await ennemi()) !== vies)
    await page.keyboard.press('Escape')
    await ouvrirStats(page)
    const depart = await lire(page, '[data-stats="dps"]')
    await page.evaluate(() => [...document.querySelectorAll('.unit')].find(u => u.textContent.includes('Paysan')).click())
    ck('acheter une troupe change le chiffre', await jusqua(page, async () => (await lire(page, '[data-stats="dps"]')) > depart, { pas: 100, max: 20 }))
  } else ck('degats par seconde egaux a ceux du combat', false, 'pas d ecran')
  await ctx.close()
}

titre('Une compétence apparaît avec son temps puis disparaît')
{
  const { ctx, page } = await ouvrir(nav, loin({ counts: troupes({ paysan: 30 }) }))
  const avant = await lire(page, '.dps-value')
  await page.locator('.active-btn', { hasText: 'Cri de Guerre' }).click()
  if (await ouvrirStats(page)) {
    const ligne = 'li[data-factor="skills"]'
    ck('la competence est listee', await jusqua(page, async () => present(page, ligne), { pas: 100, max: 20 }))
    const texte = await page.locator(ligne).innerText()
    ck('avec son nom et son temps restant', /Cri de Guerre, encore \d+ s/.test(texte), texte.replace(/\n/g, ' '))
    const double = await lire(page, '[data-stats="dps"]')
    ck('le total double', Math.abs(double - avant * 2) <= 1, `${avant} -> ${double}`)
    await page.waitForTimeout(2200)
    const plusTard = await page.locator(ligne).innerText()
    ck('le temps restant descend', plusTard !== texte, plusTard.replace(/\n/g, ' '))
    ck('puis elle disparait', await jusqua(page, async () => !(await present(page, ligne)), { pas: 500, max: 30 }))
  } else ck('la competence est listee', false, 'pas d ecran')
  await ctx.close()
}

titre('Un bonus de visiteur apparaît puis disparaît')
{
  const { ctx, page } = await ouvrir(nav, loin({ counts: troupes({ paysan: 30 }), elan: { id: 'ban', ticks: 7 } }))
  if (await ouvrirStats(page)) {
    const ligne = 'li[data-factor="surge"]'
    ck('le visiteur est liste avec son temps', await present(page, ligne) && /Encore \d+ s/.test(await page.locator(ligne).innerText()))
    ck('meme chiffre que le combat sous le bonus', await lire(page, '[data-stats="dps"]') === await lire(page, '.dps-value'))
    ck('puis il disparait', await jusqua(page, async () => !(await present(page, ligne)), { pas: 500, max: 30 }))
  } else ck('le visiteur est liste avec son temps', false, 'pas d ecran')
  await ctx.close()
}

titre('Le clic en rythme')
{
  const { ctx, page } = await ouvrir(nav, SAVE({ gold: 0, counts: troupes(), currentZone: 5, zonesUnlocked: 5, deepestEver: 4, frappeNiveau: 2 }))
  await page.evaluate(() => { Math.random = () => 0.99 })
  await ouvrirStats(page)
  const annonce = await lire(page, '[data-stats="beat-max"]')
  await page.keyboard.press('Escape')
  await page.waitForSelector('.stats-modal', { state: 'detached' })
  const b = await page.locator('[aria-label^="Frapper "]').boundingBox()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
  await viser(page)
  const vies = await pv(page)
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
  await page.waitForTimeout(150)
  const perte = vies - await pv(page)
  ck('un clic parfait retire les degats annonces', await page.getAttribute('.tambour', 'data-verdict') === 'parfait' && perte === annonce, `${perte} / ${annonce}`)
  await ctx.close()
}

titre('Le clic de Frappe et son butin')
{
  const { ctx, page } = await ouvrir(nav, SAVE({ gold: 0, counts: troupes(), frappeNiveau: 2 }))
  if (await ouvrirStats(page)) {
    ck('sans troupe, l ecran le dit', (await page.locator('section[data-stats="damage"]').innerText()).includes('Aucune troupe'))
    const coups = [await lire(page, '[data-stats="strike-hit"]'), await lire(page, '[data-stats="strike-crit"]')]
    const butin = await lire(page, '[data-stats="gold-kill"]')
    await page.keyboard.press('Escape')
    await page.waitForSelector('.stats-modal', { state: 'detached' })
    const vies = await pv(page)
    const b = await page.locator('[aria-label^="Frapper "]').boundingBox()
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await viser(page, 400)
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
    await page.waitForTimeout(150)
    const perte = vies - await pv(page)
    ck('un clic retire les degats annonces', coups.includes(perte), `${perte} / ${coups.join(' ou ')}`)
    const gagne = () => lire(page, '.gold')
    for (let i = 0; i < 40 && (await gagne()) === 0; i++) {
      await page.locator('[aria-label^="Frapper "]').click({ force: true })
      await page.waitForTimeout(200)
    }
    ck('une victime rapporte l or annonce', await jusqua(page, async () => (await gagne()) > 0, { pas: 200, max: 20 }) && (await gagne()) === butin, `${await gagne()} / ${butin}`)
  } else ck('sans troupe, l ecran le dit', false, 'pas d ecran')
  await ctx.close()
}

if (captures) {
  const moments = {
    debut: SAVE({ gold: 0, counts: troupes() }),
    milieu: SAVE({ counts: troupes({ paysan: 60, soldat: 30, chevalier: 8 }), currentZone: 4, zonesUnlocked: 4, zonesCleared: 3, wavesCleared: 60, compagnonnages: ['milice'], troopUpgrades: { paysan: { entrainement: 2 } }, frappeNiveau: 2, wavesTotal: 420, bossKills: 12, critCount: 90, deepestEver: 4 }),
    fin: SAVE({ gold: 9e9, counts: troupes({ paysan: 450, soldat: 320, chevalier: 120, champion: 40, paladin: 12 }), currentZone: 12, zonesUnlocked: 12, zonesCleared: 11, wavesCleared: 400, gloire: 5000, treeNodes: ['racine', 'champion', 'guerre-tronc-1', 'guerre-tronc-2', 'guerre-lame-1', 'guerre-lame-2', 'chatiment', 'paladin'], pantheon: { fureur: 4, opulence: 3, renom: 2 }, legendeCount: 2, compagnonnages: ['milice', 'ecuyers', 'lances', 'freres'], troopUpgrades: { paysan: { entrainement: 5, equipement: 5 }, soldat: { entrainement: 3 }, champion: { doctrine: 3 } }, frappeNiveau: 6, achievements: [], inventory: [], wavesTotal: 182000, bossKills: 900, critCount: 75000, activesCast: 4000, prestigeCount: 31, deepestEver: 24, goldTotal: 8.4e12, nextReliqueUid: 1500, elan: { id: 'ban', ticks: 400 } }),
  }
  for (const [moment, s] of Object.entries(moments)) {
    for (const vp of vues.slice(0, 2)) {
      const { ctx, page } = await ouvrir(nav, s, vp)
      if (moment !== 'debut') await page.locator('.active-btn', { hasText: 'Cri de Guerre' }).click()
      await ouvrirStats(page)
      await page.waitForTimeout(600)
      await page.screenshot({ path: `${captures}/${moment}-${vp.width}.png` })
      const hauteur = await page.locator('.stats-body').evaluate(e => e.scrollHeight)
      await page.setViewportSize({ width: vp.width, height: Math.ceil((hauteur + 120) / 0.9) })
      await page.locator('.stats-modal').screenshot({ path: `${captures}/${moment}-${vp.width}-entier.png` })
      await ctx.close()
    }
  }
}

await nav.close()
bilan()
