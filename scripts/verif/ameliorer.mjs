import { chromium, ouvrir, save, ck, titre, bilan, jusqua, SAVE } from './_socle.mjs'
import { zoneAt } from '../../src/lib/content.js'
import { ROLES, roleName, techniqueLine } from '../../src/lib/roles.js'
import { LEGEND_LEVEL, RANK_LEVELS, TRAINING, trainingPrice } from '../../src/lib/upgrades.js'
import { formatNumber } from '../../src/lib/format.js'
import { TROOPS } from '../../src/lib/content.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const captures = process.env.CAPTURES
const vues = [{ width: 375, height: 740 }, { width: 1280, height: 900 }]
const PREMIER = RANK_LEVELS[0]
const prixDe = (niveaux) => Array.from({ length: niveaux }, (_, l) => trainingPrice(l, TROOPS.paysan.baseCost)).reduce((somme, p) => somme + p, 0)
const ZONE = 5
const troupes = (o) => ({ paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0, ...o })
const valeur = (id, rang) => ROLES[id].technique.values[rang - 1]
const partie = (o) => SAVE({ gold: 9e5, currentZone: ZONE, zonesUnlocked: ZONE, zonesCleared: ZONE - 1, deepestEver: ZONE - 1, ...o })
const nombre = (texte) => Number(texte.replace(/[^\d,]/g, '').replace(',', '.'))

async function sansChance(ctx, page) {
  await ctx.addInitScript(() => { Math.random = () => 0.999 })
  await page.reload()
  await page.waitForSelector('.hp-label')
  await page.evaluate(() => {
    const lire = () => document.querySelector('.hp-label > span:nth-child(2)').textContent.split('/').map(t => Number(t.replace(/\D/g, '')))
    const [vie, max] = lire()
    window.__pv = [{ vie, max }]
    new MutationObserver(() => {
      const [vie, max] = lire()
      const dernier = window.__pv.at(-1)
      if (vie !== dernier.vie || max !== dernier.max) window.__pv.push({ vie, max })
    }).observe(document.querySelector('.hp-label'), { subtree: true, childList: true, characterData: true })
  })
}

const pv = (page) => page.evaluate(() => window.__pv)
const pertes = async (page) => (await pv(page)).flatMap((p, i, tous) => i && p.vie > 0 && p.vie < tous[i - 1].vie ? [tous[i - 1].vie - p.vie] : [])
const effacer = (page) => page.evaluate(() => { window.__pv = window.__pv.slice(-1) })

async function forts(page, periode) {
  await effacer(page)
  await jusqua(page, async () => (await pertes(page)).length >= periode * 2 + 1, { pas: 400, max: 200 })
  const liste = await pertes(page)
  const normal = Math.min(...liste)
  return { liste, normal, places: liste.flatMap((p, i) => p > normal * 1.5 ? [i] : []) }
}

const compter = (page, pop) => page.evaluate((pop) => {
  window.__vus = 0
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList?.contains(pop)) window.__vus += 1 })))
    .observe(document.querySelector('.combat'), { subtree: true, childList: true })
}, pop)
const vus = (page) => page.evaluate(() => window.__vus)

const ecarts = (places) => places.slice(1).map((p, i) => p - places[i])

const mesures = (page) => page.evaluate(() => {
  const modale = document.querySelector('.modal')
  const textes = [...modale.querySelectorAll('*')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
  const vue = modale.getBoundingClientRect()
  const premiere = document.querySelector('.barracks-troop .barracks-train').getBoundingClientRect()
  return {
    petits: textes.filter(e => parseFloat(getComputedStyle(e).fontSize) < 12).map(e => e.className),
    boutons: [...modale.querySelectorAll('button')].map(b => Math.round(b.getBoundingClientRect().height)),
    debord: Math.max(document.documentElement.scrollWidth - window.innerWidth, modale.scrollWidth - modale.clientWidth),
    actionVisible: premiere.bottom <= Math.min(vue.bottom, window.innerHeight),
  }
})

const fiche = (page, id) => page.locator(`.barracks-troop[data-troop="${id}"]`)
const ouvrirFenetre = async (page) => {
  await page.locator('.header-btn', { hasText: 'Améliorer' }).click()
  await page.waitForSelector('.barracks-list')
  await page.waitForTimeout(300)
}

for (const vp of vues) {
  titre(`Du niveau ${PREMIER - 1} à l'évolution du Paysan — ${vp.width}px`)
  const { ctx, page, erreurs } = await ouvrir(nav, partie({ counts: troupes({ paysan: 20 }), troopUpgrades: { paysan: PREMIER - 1 } }), vp)
  await sansChance(ctx, page)
  const periode = valeur('paysan', 1)
  const avant = await forts(page, Math.ceil(periode / 2))
  ck('sans rang, aucun coup ne sort du lot', avant.liste.length > periode && avant.places.length === 0, avant.liste.join(' '))
  ck('aucune etoile sous le rang', await page.locator('.army-rank[data-troop="paysan"] .army-stars').count() === 0)

  await ouvrirFenetre(page)
  const paysan = fiche(page, 'paysan')
  const annonce = await paysan.locator('.barracks-next').innerText()
  ck('la fiche annonce la prochaine evolution et son effet', annonce.includes(`dans 1 : ${roleName('paysan', 1)}`) && annonce.includes(techniqueLine('paysan', 1)), annonce)
  const bouton = await paysan.locator('.barracks-train').innerText()
  ck('le bouton dit que le niveau d evolution renforce de moitie', bouton.includes('Force +50\u202f%'), bouton)
  ck('deux boutons par troupe, un niveau et le Max', await paysan.locator('button').count() === 2)
  await paysan.locator('.barracks-train').click()
  const scene = page.locator('.evolution')
  await scene.waitFor()
  ck('la scene nomme le nouveau rang et son effet', await scene.locator('.evolution-nom').innerText().then(t => t.toLowerCase()) === roleName('paysan', 1).toLowerCase()
    && (await scene.locator('.evolution-effet').innerText()) === techniqueLine('paysan', 1))
  await page.waitForTimeout(1000)
  if (captures) await page.screenshot({ path: `${captures}/evolution-${vp.width}.png` })
  ck('la fiche porte le nouveau rang', await paysan.getAttribute('data-rang') === '1' && (await paysan.locator('.barracks-effect').innerText()) === techniqueLine('paysan', 1))
  ck('la scene s efface seule', await jusqua(page, async () => await scene.count() === 0))
  await page.locator('.modal-btn', { hasText: 'Fermer' }).click()
  await page.waitForSelector('.modal', { state: 'detached' })

  ck('une etoile sous les paysans', await page.locator('.army-rank[data-troop="paysan"] .army-stars').count() === 1)
  await compter(page, 'technique-pop')
  const apres = await forts(page, periode)
  ck(`un coup sur ${periode} est critique, exactement`, apres.places.length >= 2 && ecarts(apres.places).every(e => e === periode), `${apres.liste.join(' ')}`)
  ck('le coup se voit au combat', await vus(page) >= 2)
  await jusqua(page, async () => (await save(page)).troopUpgrades?.paysan === PREMIER)
  ck('le niveau est sauve', (await save(page)).troopUpgrades?.paysan === PREMIER)
  ck('sans erreur', erreurs.length === 0, erreurs.join(' | '))
  await ctx.close()
}

for (const vp of [{ width: 320, height: 640 }, ...vues]) {
  titre(`Le Max, d un seul geste — ${vp.width}px`)
  const { ctx, page, erreurs } = await ouvrir(nav, partie({ gold: 2e7, counts: troupes({ paysan: 20, soldat: 5 }) }), vp)
  await ouvrirFenetre(page)
  const paysan = fiche(page, 'paysan')
  const max = paysan.locator('.barracks-max')
  const libelle = (await max.innerText()).replace(/\s+/g, ' ')
  ck('le bouton Max dit les niveaux et le prix', libelle.includes('+12 niveaux') && libelle.includes(formatNumber(prixDe(TRAINING.maxLevel))), libelle)
  if (captures) await page.screenshot({ path: `${captures}/max-avant-${vp.width}.png` })
  const tailles = await mesures(page)
  ck('tout bouton fait 44 px', tailles.boutons.every(h => h >= 44), tailles.boutons.join(' '))
  ck('aucun debordement horizontal', tailles.debord <= 0, String(tailles.debord))
  const sortis = await page.locator('.barracks-buy').evaluateAll(boutons => boutons.filter(b => {
    const bord = b.getBoundingClientRect()
    return [...b.children].some(e => e.getBoundingClientRect().left < bord.left || e.getBoundingClientRect().right > bord.right)
  }).map(b => b.textContent.trim()))
  ck('rien ne sort des boutons', sortis.length === 0, sortis.join(' | '))
  await page.evaluate(() => {
    window.__scenes = []
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.classList?.contains('evolution')) window.__scenes.push(n.dataset.rang)
    }))).observe(document.body, { subtree: true, childList: true })
  })
  await max.click()
  const scene = page.locator('.evolution')
  await scene.waitFor()
  ck('la scene part du nom que la troupe portait', (await scene.locator('.evolution-avant').innerText()).toLowerCase() === roleName('paysan', 0).toLowerCase())
  await jusqua(page, async () => await scene.count() === 0)
  await page.waitForTimeout(600)
  ck('une seule scene, celle du dernier rang', (await page.evaluate(() => window.__scenes.join(' '))) === '3')
  ck('la troupe est au sommet, sans bouton Max', await paysan.locator('.pip.done').count() === TRAINING.maxLevel && await max.count() === 0)
  ck('le niveau est sauve', (await save(page)).troopUpgrades?.paysan === TRAINING.maxLevel)
  if (captures) await page.screenshot({ path: `${captures}/max-apres-${vp.width}.png` })
  const frappe = page.locator('.barracks-frappe')
  await frappe.locator('.barracks-max').click()
  ck('la Frappe est affutee a fond d un geste', await jusqua(page, async () => await frappe.locator('.barracks-frappe-max').count() === 1))
  ck('sans erreur', erreurs.length === 0, erreurs.join(' | '))
  await ctx.close()
}

for (const vp of [{ width: 320, height: 640 }, ...vues]) {
  titre(`Les trois entraînements d une troupe débloquée — ${vp.width}px`)
  const { ctx, page, erreurs } = await ouvrir(nav, partie({ gold: 1e12, legendTroops: ['jacquerie'], legendeCount: 1, counts: troupes({ paysan: 20 }), troopUpgrades: { paysan: TRAINING.maxLevel } }), vp)
  await ouvrirFenetre(page)
  const paysan = fiche(page, 'paysan')
  const max = paysan.locator('.barracks-max')
  const libelle = (await max.innerText()).replace(/\s+/g, ' ')
  const lot = [12, 13, 14, 15].reduce((somme, l) => somme + trainingPrice(l, TROOPS.paysan.baseCost, LEGEND_LEVEL), 0)
  ck('le Max inclut les niveaux ouverts', libelle.includes('+4 niveaux') && libelle.includes(formatNumber(lot)), libelle)
  ck('quinze pastilles et l étoile violette', await paysan.locator('.pip').count() === LEGEND_LEVEL && await paysan.locator('.pip.fourth.asleep').count() === 1)
  const tailles = await mesures(page)
  ck('tout bouton fait 44 px', tailles.boutons.every(h => h >= 44), tailles.boutons.join(' '))
  ck('aucun debordement horizontal', tailles.debord <= 0, String(tailles.debord))
  await max.click()
  await page.locator('.evolution[data-etoile="awake"]').waitFor()
  ck('le niveau 16 est sauve', await jusqua(page, async () => (await save(page)).troopUpgrades?.paysan === LEGEND_LEVEL))
  ck('plus de bouton Max au sommet', await max.count() === 0)
  ck('sans erreur', erreurs.length === 0, erreurs.join(' | '))
  await ctx.close()
}

const image = (page, selecteur) => page.locator(selecteur).first().getAttribute('src')
const finale = (src) => /_final-[^/]*\.webp$/.test(src)
const TOUTES = ['paysan', 'soldat', 'chevalier', 'champion', 'paladin']

for (const vp of vues) {
  titre(`Au dernier rang, la troupe change d'apparence — ${vp.width}px`)
  const { ctx, page, erreurs } = await ouvrir(nav, partie({
    gold: 1e7, counts: troupes({ paysan: 450, soldat: 260, chevalier: 120, champion: 30, paladin: 20 }),
    treeNodes: ['racine', 'champion', 'paladin'],
    troopUpgrades: { paysan: TRAINING.maxLevel - 1, soldat: RANK_LEVELS[1], chevalier: TRAINING.maxLevel, champion: TRAINING.maxLevel, paladin: TRAINING.maxLevel },
  }), vp)
  const enFenetre = (id) => image(page, `.barracks-troop[data-troop="${id}"] .barracks-sprite`)
  const auCombat = (id) => image(page, `.army-rank[data-troop="${id}"] .army-figure`)
  const etat = async (lire) => (await Promise.all(TOUTES.map(lire))).map(finale).join(' ')
  await ouvrirFenetre(page)
  ck('avant le niveau 12, le Paysan garde son image, le Soldat au rang 2 aussi', await etat(enFenetre) === 'false false true true true')
  await fiche(page, 'paysan').locator('.barracks-train').click()
  await page.locator('.evolution[data-rang="3"]').waitFor()
  ck('la scene devoile la nouvelle image', finale(await image(page, '.evolution-figure img')))
  await page.waitForTimeout(1000)
  if (captures) await page.screenshot({ path: `${captures}/apparence-evolution-${vp.width}.png` })
  await jusqua(page, async () => await page.locator('.evolution').count() === 0)
  ck('la fenetre la montre', await etat(enFenetre) === 'true false true true true')
  if (captures) await page.screenshot({ path: `${captures}/apparence-fenetre-${vp.width}.png` })
  await page.locator('.modal-btn', { hasText: 'Fermer' }).click()
  await page.waitForSelector('.modal', { state: 'detached' })
  ck('le combat aussi', await etat(auCombat) === 'true false true true true')
  if (captures) await page.screenshot({ path: `${captures}/apparence-combat-${vp.width}.png` })
  ck('sans erreur', erreurs.length === 0, erreurs.join(' | '))
  await ctx.close()
}

titre('Le Soldat frappe deux fois')
{
  const periode = valeur('soldat', 1)
  const { ctx, page } = await ouvrir(nav, partie({ counts: troupes({ soldat: 8 }), troopUpgrades: { soldat: PREMIER } }))
  await sansChance(ctx, page)
  const { liste, normal, places } = await forts(page, periode)
  ck(`un coup sur ${periode} vaut le double`, places.length >= 2 && ecarts(places).every(e => e === periode) && places.every(i => Math.abs(liste[i] - 2 * normal) <= 2), liste.join(' '))
  await ctx.close()
}

const CHATEAU = { currentZone: 3, zonesUnlocked: 3, zonesCleared: 2, deepestEver: 3, wave: zoneAt(3).waves }
const comte = zoneAt(3).boss
const niveauDe = (rang) => rang ? RANK_LEVELS[rang - 1] : 0

for (const rang of [0, 1, 3]) {
  titre(`Le Chevalier ouvre l'armure du ${comte.name} — rang ${rang}`)
  const { ctx, page } = await ouvrir(nav, partie({ ...CHATEAU, counts: troupes({ chevalier: 1 }), troopUpgrades: { chevalier: niveauDe(rang) } }))
  await sansChance(ctx, page)
  await jusqua(page, async () => (await pv(page)).length >= 6)
  const vies = [comte.hpMax, ...(await pv(page)).map(p => p.vie).filter(v => v < comte.hpMax)]
  const coups = vies.slice(1, 6).map((v, i) => vies[i] - v)
  const entiers = coups.filter(c => c > coups.at(-1) * 1.1).length
  const attendus = rang ? valeur('chevalier', rang) : 0
  ck(`${attendus} coup(s) d ouverture plus forts que la suite`, coups.length === 5 && entiers === attendus, coups.join(' '))
  await ctx.close()
}

for (const rang of [0, 1]) {
  const { boss, waves } = zoneAt(4)
  const seuil = valeur('champion', 1) / 100
  titre(`Le Champion achève le ${boss.name} — rang ${rang}`)
  const { ctx, page } = await ouvrir(nav, partie({
    counts: troupes({ champion: 1 }), currentZone: 4, zonesUnlocked: 4, zonesCleared: 3, wave: waves,
    enemyName: boss.name, enemyHp: boss.hpMax * 0.09, troopUpgrades: { champion: niveauDe(rang) },
  }))
  await sansChance(ctx, page)
  await compter(page, 'finish-pop')
  await jusqua(page, async () => (await pv(page)).some(p => p.vie === 0 || p.max !== boss.hpMax), { pas: 200, max: 200 })
  const mourants = (await pv(page)).filter(p => p.max === boss.hpMax && p.vie > 0 && p.vie <= boss.hpMax * seuil)
  const crie = await vus(page) > 0
  ck(rang ? `personne ne survit sous ${seuil * 100} % de vie, et « ACHEVÉ » s affiche` : `il se bat encore sous ${seuil * 100} % de vie`,
    rang ? mourants.length === 0 && crie : mourants.length > 0 && !crie, (await pv(page)).map(p => p.vie).join(' '))
  await ctx.close()
}

titre('Le Paladin juge les boss')
for (const [nom, zone, wave] of [['un ennemi', 5, 1], ['un boss', 4, zoneAt(4).waves]]) {
  const { ctx, page } = await ouvrir(nav, partie({ counts: troupes({ paladin: 1 }), currentZone: zone, wave, troopUpgrades: { paladin: PREMIER } }))
  await sansChance(ctx, page)
  await page.locator('.header-btn.stats').click()
  const annonce = nombre(await page.locator('[data-stats="army-hit"]').first().innerText())
  await jusqua(page, async () => (await pertes(page)).length >= 2)
  const vues = (await pertes(page)).slice(0, 2)
  const attendu = wave === 1 ? 1 : 1 + valeur('paladin', 1) / 100
  ck(`${nom} encaisse ×${attendu} le coup annonce`, vues.length >= 2 && vues.every(p => Math.abs(p / annonce - attendu) < 0.02), `${vues.join(' ')} / ${annonce}`)
  await page.keyboard.press('Escape')
  ck(wave === 1 ? 'aucun halo hors boss' : 'le paladin rayonne', await page.locator('.army-rank.juge').count() === (wave === 1 ? 0 : 1))
  await ctx.close()
}

for (const vp of vues) {
  titre(`Une ancienne partie, cinq troupes — ${vp.width}px`)
  const { ctx, page, erreurs } = await ouvrir(nav, { ...partie({
    counts: troupes({ paysan: 450, soldat: 260, chevalier: 120, champion: 30, paladin: 20 }),
    treeNodes: ['racine', 'champion', 'paladin'],
    troopUpgrades: {
      paysan: { entrainement: 5, equipement: 5, doctrine: 3 },
      soldat: { entrainement: 3, equipement: 2, doctrine: 1 },
      chevalier: { entrainement: 1, doctrine: 2 },
      champion: { entrainement: 2 },
    },
  }), version: 5 }, vp)
  await ouvrirFenetre(page)
  const niveaux = Object.fromEntries(await page.locator('.barracks-troop').evaluateAll(els => els.map(e => [e.dataset.troop, e.querySelectorAll('.pip.done').length])))
  ck('les anciennes lignes deviennent des niveaux', JSON.stringify(niveaux) === JSON.stringify({ paysan: TRAINING.maxLevel, soldat: 7, chevalier: 8, champion: 3, paladin: 0 }), JSON.stringify(niveaux))
  const doctrines = (await save(page)).oldDoctrines
  ck('la Doctrine deja payee reste en jeu', JSON.stringify(doctrines) === JSON.stringify({ paysan: 3, soldat: 1, chevalier: 2 }), JSON.stringify(doctrines))
  const m = await mesures(page)
  ck('aucun texte sous 12 px', m.petits.length === 0, m.petits.join(' | '))
  ck('tout bouton fait 44 px', m.boutons.every(h => h >= 44), m.boutons.join(' '))
  ck('aucun debordement horizontal', m.debord <= 0, String(m.debord))
  ck('la premiere troupe s ameliore sans defiler', m.actionVisible)
  ck('chaque troupe dit la suite', await page.locator('.barracks-next').count() === 5 && (await page.locator('.barracks-next').allInnerTexts()).every(t => t.trim()))
  await page.locator('.modal-btn', { hasText: 'Fermer' }).click()
  await page.waitForSelector('.modal', { state: 'detached' })
  const coupes = await page.locator('.unit').evaluateAll(els => els.filter(e => e.scrollWidth > e.clientWidth + 1 || e.querySelector('.unit-count').getBoundingClientRect().right > e.getBoundingClientRect().right).length)
  ck('aucune fiche de la Caserne ne deborde', coupes === 0, String(coupes))
  if (captures) await page.screenshot({ path: `${captures}/fin-${vp.width}.png` })
  ck('sans erreur', erreurs.length === 0, erreurs.join(' | '))
  await ctx.close()
}

await nav.close()
bilan()
