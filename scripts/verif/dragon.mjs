import { chromium, ck, titre, bilan, SAVE, ouvrir, save, jusqua, URL_JEU } from './_socle.mjs'
import { TREE } from '../../src/lib/tree.js'
import { RELIQUES } from '../../src/lib/reliques.js'

const CAPTURES = process.argv[4] ?? null
const VUES = [{ width: 375, height: 812, hasTouch: true, isMobile: true }, { width: 1280, height: 900 }]
const LARGEURS = [VUES[0], { width: 768, height: 900 }, { width: 920, height: 900 }, { width: 1100, height: 900 }, VUES[1]]
const nav = await chromium.launch({ channel: 'chrome', headless: true })

const RELIQUE_ARME = Object.keys(RELIQUES).find(id => RELIQUES[id].slot === 'arme')
const AUCUNE_TROUPE = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }
const partie = (o = {}) => SAVE({
  currentZone: 14, zonesUnlocked: 14, zonesCleared: 13, deepestEver: 20, wavesCleared: 200,
  legendeDeepest: 14, legendeCount: 1, counts: AUCUNE_TROUPE, ...o,
})
const BAS = { currentZone: 2, zonesUnlocked: 2, zonesCleared: 1 }
const FORTE = { paysan: 4000, soldat: 3000, chevalier: 2000, champion: 1000, paladin: 500 }
const armee = { paysan: 40, soldat: 30, chevalier: 20, champion: 10, paladin: 5 }
const dragon = (boss, o = {}) => partie({ dragonAchete: true, dragonBoss: boss, ...o })

const cliche = async (page, nom, vue) => {
  if (CAPTURES) await page.locator('.combat').screenshot({ path: `${CAPTURES}/${nom}-${vue.width}.png` })
}
const deborde = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
const etat = async (page) => {
  await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
  return save(page)
}
const ouvrirTroupes = async (page) => {
  await page.locator('.header-btn', { hasText: 'Légende' }).click()
  await page.getByRole('tab', { name: 'Troupes', exact: true }).click()
}
const couverts = (page) => page.evaluate(() => {
  const bete = document.querySelector('.combat .dragon').getBoundingClientRect()
  const touche = (b) => b.width && b.height && bete.left < b.right && b.left < bete.right && bete.top < b.bottom && b.top < bete.bottom
  return ['.enemy-sprite .foe-look', '.enemy-name', '.hp-bar', '.zone-progress', '.quests', '.header-btn', '.actives button', '.telegraph', '.dps-readout']
    .filter(sel => [...document.querySelectorAll(sel)].some(e => touche(e.getBoundingClientRect())))
})
const masque = (page) => page.evaluate(() => {
  const bete = document.querySelector('.combat .dragon')
  const b = bete.getBoundingClientRect()
  const style = document.createElement('style')
  style.textContent = '* { pointer-events: auto !important }'
  document.head.append(style)
  const dessus = new Set()
  for (const [x, y] of [[0.5, 0.5], [0.15, 0.15], [0.85, 0.15], [0.15, 0.85], [0.85, 0.85]]) {
    for (const e of document.elementsFromPoint(b.left + b.width * x, b.top + b.height * y)) {
      if (bete.contains(e)) break
      const gene = e.closest('.standard, .standard-geste, .army, .serment, .quests')
      if (gene) dessus.add(gene.classList[0])
    }
  }
  style.remove()
  return [...dessus]
})
const dansLaZone = (page) => page.evaluate(() => {
  const b = document.querySelector('.combat .dragon').getBoundingClientRect()
  const zone = document.querySelector('.combat').getBoundingClientRect()
  return b.left >= zone.left && b.right <= zone.right && b.top >= zone.top && b.bottom <= zone.bottom
})

const VOISINS = ['.army-rank img', '.army-couronne', '.army-rank > *', '.standard', '.perchoir', '.enemy-sprite img', '.enemy-name', '.enemy-traits', '.hp-container', '.dps-readout', '.compo', '.quest', '.tir', '.zone-name', '.zone-progress', '.telegraph', '.breach', '.jetons', '.header-btn']
const recouverts = (page) => page.evaluate((voisins) => {
  const b = document.querySelector('.combat .dragon').getBoundingClientRect()
  return voisins.flatMap(sel => [...document.querySelectorAll(sel)].map(e => {
    const v = e.getBoundingClientRect()
    const aire = Math.max(0, Math.min(b.right, v.right) - Math.max(b.left, v.left)) * Math.max(0, Math.min(b.bottom, v.bottom) - Math.max(b.top, v.top))
    return aire > 0 ? `${sel} ${Math.round(v.left - b.left)},${Math.round(v.top - b.top)} ${Math.round(v.width)}x${Math.round(v.height)}` : ''
  }).filter(Boolean).slice(0, 1))
}, VOISINS)
const gabarit = (page) => page.evaluate(() => ['.combat', '.enemy', '.army'].map(s => Math.round(document.querySelector(s)?.getBoundingClientRect().height ?? 0)).join(' '))
const ARMEE = { paysan: 4000, soldat: 3000, chevalier: 2000, champion: 1000, paladin: 500 }
const DECORS = {
  enfer: {},
  'serment et oiseau': { serment: { id: 'mains-nues', zone: 16 }, sceaux: { 'mains-nues': 2, 'ost-uni': 2, 'sans-repit': 1 }, oiseauGarde: 'corbeau', currentZone: 18, zonesUnlocked: 18, zonesCleared: 17 },
  'bois sombre': { currentZone: 2, zonesUnlocked: 2, zonesCleared: 1 },
}
const ligne = (page) => page.locator('.unit-dragon')
const texte = async (page, sel) => (await page.locator(sel).textContent()).replace(/\s+/g, ' ').trim()
const taille = (page, id) => page.locator(`.combat .dragon[data-taille="${id}"]`).count()
const plein = async (page, nom, vue) => {
  if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/${nom}-${vue.width}.png` })
}
const combat = async (page) => page.locator('.combat').scrollIntoViewIfNeeded()

for (const vue of VUES) {
  titre(`1. ${vue.width} : verrouillé puis débloqué, l'œuf est là`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, partie({ legendePoints: 130, gold: 5000000, autoRecruitOn: false }), vue)
    ck('la ligne est là, verrouillée', (await ligne(page).getAttribute('class')).includes('locked'))
    ck('elle dit comment l\'ouvrir', (await ligne(page).textContent()).includes('Se débloque à l\'écran Légende : 100 points'))
    ck('ni œuf ni Dragon au combat', (await page.locator('.combat .dragon').count()) === 0)
    await ouvrirTroupes(page)
    const bouton = page.locator('.achat.dragon .acheter')
    await bouton.scrollIntoViewIfNeeded()
    ck('la cible d\'achat fait au moins 44 px', (await bouton.boundingBox()).height >= 44)
    ck('pas de débordement sur la carte', (await deborde(page)) <= 0)
    await bouton.click()
    ck('rien n\'est dépensé avant de confirmer', (await etat(page)).legendePoints === 130)
    await page.locator('.achat.dragon .confirmer').click()
    ck('débloqué et 100 points dépensés', await jusqua(page, async () => {
      const s = await save(page)
      return s.dragonAchete === true && s.legendePoints === 30
    }))
    await page.locator('.modal-btn', { hasText: 'Fermer' }).click()
    ck('la ligne est ouverte', !(await ligne(page).getAttribute('class')).includes('locked'))
    ck('un œuf est posé au combat', (await taille(page, 'oeuf')) === 1)
    ck('la ligne compte les boss', (await texte(page, '.dragon-faim')) === 'Œuf · 0 / 3 boss')
    ck('plus de bouton Nourrir', !(await ligne(page).textContent()).includes('Nourrir'))
    ck('la ligne n\'est pas un bouton', (await ligne(page).getAttribute('role')) === null)
    const avant = (await etat(page)).gold
    await ligne(page).scrollIntoViewIfNeeded()
    await ligne(page).click()
    ck('la toucher ne coûte rien', (await etat(page)).gold >= avant && (await etat(page)).dragonBoss === 0)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  for (const [boss, fissures, traits] of [[0, '0', 0], [1, '1', 1], [2, '2', 4]]) {
    titre(`2. ${vue.width} : l'œuf après ${boss} boss`)
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(boss, { counts: armee, currentZone: 60, zonesUnlocked: 60 }), vue)
    await combat(page)
    await page.waitForTimeout(600)
    ck('c\'est un œuf', (await taille(page, 'oeuf')) === 1)
    ck(`état de coquille ${fissures}`, (await page.locator('.combat .dragon').getAttribute('data-fissures')) === fissures)
    ck(`${traits} trait(s) de fissure`, (await page.locator('.combat .dragon .fissures path').count()) === traits)
    const dessus = await masque(page)
    ck('rien ne passe devant l\'œuf', dessus.length === 0, dessus.join(', '))
    ck('il reste dans la zone de combat', await dansLaZone(page))
    const caches = await couverts(page)
    ck('il ne couvre ni l\'ennemi, ni sa vie, ni un bouton', caches.length === 0, caches.join(', '))
    ck('il ne crache pas', !(await jusqua(page, async () => (await page.locator('.brulure, .jet').count()) > 0, { pas: 100, max: 30 })))
    ck(`la ligne dit ${boss} / 3`, (await texte(page, '.dragon-faim')) === `Œuf · ${boss} / 3 boss${['', ' · ×1,2 dégâts', ' · ×1,4 dégâts'][boss]}`)
    ck('pas de débordement horizontal', (await deborde(page)) <= 0)
    await cliche(page, `oeuf-${boss}`, vue)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  for (const [boss, avant, apres, nom] of [[2, 'oeuf', 'dragonnet', 'Dragonnet'], [9, 'dragonnet', 'drake', 'Drake'], [24, 'drake', 'grand', 'Grand dragon']]) {
    titre(`3. ${vue.width} : le boss avalé fait passer à ${nom}`)
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(boss, { counts: FORTE, wave: 999, dragonCavalier: 'paysan', ...BAS }), vue)
    ck(`avant le boss : ${avant}`, (await taille(page, avant)) === 1 || (await page.locator('.avalage').count()) === 1)
    await combat(page)
    ck('le boss est avalé à l\'écran', await jusqua(page, async () => (await page.locator('.avalage .proie').count()) === 1, { pas: 50, max: 200 }))
    if (avant !== 'oeuf') {
      const monte = await page.locator('.combat .dragon [data-cavalier]').count()
      ck(`${nom} : le Dragon qui gobe garde son cavalier`, (await page.locator('.avalage [data-cavalier]').count()) === monte && monte === 1)
    }
    await page.waitForTimeout(350)
    await plein(page, `avale-${apres}`, vue)
    await page.waitForTimeout(2000)
    ck(`${nom} : le carrefour reste à découvert`, (await page.locator('.carrefour').count()) === 1 && (await page.locator('.evolution').count()) === 0)
    await page.locator('.carrefour-voie').first().click()
    ck(`la scène annonce ${nom}`, await jusqua(page, async () => (await page.locator('.evolution-nom', { hasText: nom }).count()) === 1, { pas: 80, max: 60 }))
    ck('la coquille éclate seulement à l\'éclosion', (await page.locator('.evolution .coquille').count()) === (avant === 'oeuf' ? 2 : 0))
    await page.waitForTimeout(avant === 'oeuf' ? 500 : 900)
    await page.waitForTimeout(1200)
    await plein(page, `scene-${apres}`, vue)
    ck(`le combat montre ${apres}`, (await taille(page, apres)) === 1)
    ck('le compteur a avancé', (await etat(page)).dragonBoss > boss)
    ck('pas de débordement horizontal', (await deborde(page)) <= 0)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  const masquer = (page, cache) => page.evaluate((cache) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => cache })
    document.dispatchEvent(new Event('visibilitychange'))
  }, cache)
  for (const [cas, cacher, montrer] of [
    ['un panneau ouvert', (page) => page.locator('.header-btn', { hasText: 'Réglages' }).click(), (page) => page.locator('.modal-btn.ghost').click()],
    ['l\'onglet caché', (page) => masquer(page, true), (page) => masquer(page, false)],
  ]) {
    titre(`3 bis. ${vue.width} : l'éclosion pendant ${cas} est différée`)
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(2, { counts: FORTE, wave: 999, ...BAS }), vue)
    await cacher(page)
    ck('le boss est avalé sans scène', await jusqua(page, async () => (await etat(page)).dragonBoss === 3, { pas: 200, max: 100 })
      && (await page.locator('.evolution').count()) === 0)
    await page.waitForTimeout(13000)
    ck('toujours pas de scène', (await page.locator('.evolution').count()) === 0)
    await montrer(page)
    ck('elle joue au retour', await jusqua(page, async () => (await page.locator('.evolution-nom', { hasText: 'Dragonnet' }).count()) === 1, { pas: 100, max: 150 }))
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  titre(`4. ${vue.width} : sans le déblocage, un boss ne nourrit rien`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, partie({ counts: FORTE, wave: 999, ...BAS }), vue)
    ck('un boss tombe', await jusqua(page, async () => (await etat(page)).bossKills > 0, { pas: 100, max: 100 }))
    ck('ni avalage, ni compteur, ni œuf', (await page.locator('.avalage, .combat .dragon').count()) === 0 && (await etat(page)).dragonBoss === 0)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  for (const [boss, id] of [[3, 'dragonnet'], [10, 'drake'], [25, 'grand']]) {
    titre(`5. ${vue.width} : ${id} au combat, avec l'armée`)
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(boss, { counts: armee, currentZone: 60, zonesUnlocked: 60 }), vue)
    await combat(page)
    ck('il reste dans la zone de combat', await dansLaZone(page))
    const caches = await couverts(page)
    ck('il ne couvre ni l\'ennemi, ni sa vie, ni un bouton', caches.length === 0, caches.join(', '))
    ck('il ne prend aucun tap', await page.evaluate(() => getComputedStyle(document.querySelector('.combat .dragon')).pointerEvents === 'none'))
    ck('la ligne dit sa part de l\'armée', /\+\d.*dégâts\/s \(\+(10|20|30) % de l'armée\)/.test(await texte(page, '.unit-dragon .unit-stats')))
    ck('pas de débordement horizontal', (await deborde(page)) <= 0)
    await cliche(page, `taille-${id}`, vue)
    await ligne(page).scrollIntoViewIfNeeded()
    if (CAPTURES) await ligne(page).screenshot({ path: `${CAPTURES}/caserne-${id}-${vue.width}.png` })
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  titre(`6. ${vue.width} : le souffle et la brûlure`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(25, { counts: { ...AUCUNE_TROUPE, paysan: 20 } }), vue)
    await combat(page)
    ck('pas de flammes au départ', (await page.locator('.brulure').count()) === 0)
    ck('le jet de feu part', await jusqua(page, async () => (await page.locator('.dragon.breathing .jet').count()) === 1, { pas: 80, max: 200 }))
    await page.waitForTimeout(200)
    await cliche(page, 'souffle', vue)
    ck('l\'ennemi porte les flammes', await jusqua(page, async () => (await page.locator('.brulure').count()) === 1, { pas: 100 }))
    ck('la brûlure affiche ses dégâts', await jusqua(page, async () => (await page.locator('.brulure-pop').count()) > 0, { pas: 100 }))
    await cliche(page, 'brulure', vue)
    ck('les flammes s\'éteignent', await jusqua(page, async () => (await page.locator('.brulure').count()) === 0, { pas: 100 }))
    const sprite = page.locator('button.enemy-sprite')
    const pv = (await etat(page)).enemyHp
    await sprite.click({ force: true })
    ck('le tap atteint toujours l\'ennemi', await jusqua(page, async () => (await etat(page)).enemyHp < pv, { pas: 50 }))
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
}

const SCEAUX = { pelerin: 13, mains: 15, solde: 19 }
const GRANDE = { paysan: 12000, soldat: 1500, chevalier: 900, champion: 300, paladin: 90 }
for (const vue of [...VUES, { width: 768, height: 900 }, { width: 1100, height: 900 }]) {
  for (const [nom, o] of [['serment', { serment: { id: 'mains', cible: 16 } }], ['oiseau', { oiseauGarde: 'corbeau' }]]) {
    titre(`7. ${vue.width} : visible sous ${nom}, avec trois Sceaux`)
    for (const [boss, id] of [[2, 'oeuf'], [3, 'dragonnet'], [10, 'drake'], [25, 'grand']]) {
      const { ctx, page, erreurs } = await ouvrir(nav, dragon(boss, { counts: GRANDE, currentZone: 90, zonesUnlocked: 90, sceaux: SCEAUX, autoRecruitOn: false, ...o }), vue)
      await combat(page)
      await page.waitForTimeout(1200)
      const dessus = await masque(page)
      ck(`${id} : rien ne passe devant lui`, dessus.length === 0, dessus.join(', '))
      ck(`${id} : il reste dans la zone de combat`, await dansLaZone(page))
      if (VUES.includes(vue)) await cliche(page, `${nom}-${id}`, vue)
      ck(`${id} : aucune erreur console`, erreurs.length === 0, erreurs[0] ?? '')
      await ctx.close()
    }
  }
}

const relique = (uid, defId, rarity, level) => ({ uid, defId, rarity, ...(level ? { level } : {}) })
const SAC = [
  relique(1, RELIQUE_ARME, 'commun'), relique(2, RELIQUE_ARME, 'commun'),
  relique(3, RELIQUE_ARME, 'legendaire'), relique(4, RELIQUE_ARME, 'mythique'), relique(5, RELIQUE_ARME, 'rare', 2),
]
const sac = (o) => partie({ inventory: SAC, nextReliqueUid: 6, counts: { paysan: 1 }, ...o })
const ouvrirSac = async (page) => {
  await page.locator('.bag-open').click()
  await page.waitForSelector('.bag-screen')
}
const item = (page, rarete) => page.locator('.relic-item', { hasText: rarete })
const uids = async (page) => (await etat(page)).inventory.map(r => r.uid).sort().join()

for (const vue of VUES) {
  titre(`8. ${vue.width} : le sac, œuf et verrouillé`)
  for (const [nom, o, attendu] of [['verrouille', {}, 0], ['oeuf', { dragonAchete: true, dragonBoss: 2 }, 1]]) {
    const { ctx, page, erreurs } = await ouvrir(nav, sac(o), vue)
    await ouvrirSac(page)
    ck(`${nom} : ${attendu} bandeau Dragon`, (await page.locator('.bag-dragon').count()) === attendu)
    ck(`${nom} : pas de bouton Nourrir`, (await page.locator('.bag-feed').count()) === 0)
    if (attendu) ck('l\'œuf le dit', (await texte(page, '.bag-dragon')) === 'L\'œuf ne mange pas de relique')
    await page.waitForTimeout(500)
    await plein(page, `sac-${nom}`, vue)
    ck(`${nom} : aucune erreur console`, erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  titre(`9. ${vue.width} : le Dragon avale des reliques`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, sac({ dragonAchete: true, dragonBoss: 3, dragonEcailles: 8 }), vue)
    await ouvrirSac(page)
    await page.locator('.bag-feed').click()
    ck('le mode Nourrir est annoncé', (await texte(page, '.bag-help')).includes('avale pour de bon'))
    ck('la mythique est intouchable', await item(page, 'Mythique').isDisabled())
    ck('le bouton fait au moins 44 px', (await page.locator('.bag-feed').boundingBox()).height >= 44)
    ck('pas de débordement horizontal', (await deborde(page)) <= 0)
    await page.waitForTimeout(500)
    await plein(page, 'sac-nourrir', vue)
    await item(page, 'Commun').click()
    ck('une commune part en un tap : 9 écailles', await jusqua(page, async () => (await etat(page)).dragonEcailles === 9 && (await uids(page)).length === 7, { pas: 100 }), await uids(page))
    await item(page, 'Légendaire').click()
    ck('une légendaire demande confirmation', (await etat(page)).dragonEcailles === 9 && (await page.locator('.relic-item-confirm').count()) === 1)
    await plein(page, 'sac-confirmer', vue)
    await item(page, 'Légendaire').click()
    ck('confirmée : 19 écailles et un palier', await jusqua(page, async () => (await etat(page)).dragonEcailles === 19, { pas: 100 }))
    ck('le bandeau dit Cuivre', (await texte(page, '.bag-dragon')).includes('Écailles Cuivre · 19 / 30'))
    await item(page, 'Rare').click()
    ck('une forgée demande confirmation', (await etat(page)).dragonEcailles === 19)
    await item(page, 'Rare').click()
    ck('confirmée : 22 écailles', await jusqua(page, async () => (await etat(page)).dragonEcailles === 22, { pas: 100 }))
    ck('restent une commune et la mythique', (await uids(page)).split(',').length === 2 && (await uids(page)).includes('4'), await uids(page))
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  titre(`10. ${vue.width} : les paliers d'écailles se voient`)
  const teintes = new Set()
  for (const [ecailles, palier] of [[0, '0'], [10, '1'], [30, '2'], [75, '3'], [150, '4'], [300, '5']]) {
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(25, { dragonEcailles: ecailles, counts: armee, currentZone: 60, zonesUnlocked: 60 }), vue)
    await combat(page)
    ck(`${ecailles} écailles : palier ${palier}`, (await page.locator('.combat .dragon').getAttribute('data-ecailles')) === palier)
    teintes.add(await page.evaluate(() => getComputedStyle(document.querySelector('.combat .dragon img')).filter))
    ck(`${ecailles} écailles : +${30 + 4 * Number(palier)} % de l'armée`, (await texte(page, '.unit-dragon .unit-stats')).includes(`+${30 + 4 * Number(palier)} %`))
    await cliche(page, `ecailles-${palier}`, vue)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
  ck(`${vue.width} : six teintes différentes`, teintes.size === 6, `${teintes.size}`)
}

const semer = async (o) => {
  const ctx = await nav.newContext({ viewport: { width: 1280, height: 900 } })
  await ctx.addInitScript(([k, v]) => {
    if (sessionStorage.getItem('semee')) return
    sessionStorage.setItem('semee', '1')
    localStorage.setItem(k, v)
  }, ['croisade.save', JSON.stringify(o)])
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', e => erreurs.push(String(e)))
  await page.goto(URL_JEU, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.unit-dragon')
  return { ctx, page, erreurs }
}

titre('11. la Croisade rend un œuf, les écailles et le déblocage restent')
{
  const { ctx, page, erreurs } = await semer(dragon(12, { dragonEcailles: 41, wavesCleared: 400, gold: 1000, counts: { paysan: 1 } }))
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.combat .dragon[data-taille="drake"]')
  ck('12 boss et 41 écailles survivent au rechargement', (await etat(page)).dragonBoss === 12 && (await etat(page)).dragonEcailles === 41)
  await page.locator('.header-btn', { hasText: 'Croisade' }).click()
  await page.locator('.modal-btn.primary', { hasText: 'Croisade' }).click()
  ck('la Croisade remet les boss à zéro', await jusqua(page, async () => (await etat(page)).dragonBoss === 0))
  ck('de nouveau un œuf', (await taille(page, 'oeuf')) === 1)
  ck('les écailles restent', (await etat(page)).dragonEcailles === 41)
  ck('le déblocage reste', (await etat(page)).dragonAchete === true)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.combat .dragon')
  ck('pareil après rechargement', (await etat(page)).dragonEcailles === 41 && (await taille(page, 'oeuf')) === 1)
  ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
  await ctx.close()
}

titre('12. la Légende rend un œuf, les écailles et le déblocage restent')
{
  const { ctx, page, erreurs } = await semer(dragon(30, { dragonEcailles: 80, legendeDeepest: 60, deepestEver: 60, counts: { paysan: 1 } }))
  await page.locator('.header-btn', { hasText: 'Légende' }).click()
  await page.locator('.modal-btn.primary', { hasText: 'Entrer dans la Légende' }).click()
  ck('la Légende est entrée', await jusqua(page, async () => (await etat(page)).legendeCount === 2))
  ck('les boss repartent de zéro', (await etat(page)).dragonBoss === 0)
  ck('les écailles restent', (await etat(page)).dragonEcailles === 80)
  ck('le déblocage reste', (await etat(page)).dragonAchete === true)
  ck('de nouveau un œuf', (await taille(page, 'oeuf')) === 1)
  ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
  await ctx.close()
}

titre('13. un Dragon nourri d\'or garde sa taille')
for (const [niveau, id, boss] of [[1000, 'grand', 25], [12, 'drake', 10], [4, 'dragonnet', 3]]) {
  const { ctx, page, erreurs } = await ouvrir(nav, partie({ dragonAchete: true, dragonNiveau: niveau }))
  ck(`niveau d'or ${niveau} : ${id}`, (await taille(page, id)) === 1)
  ck(`niveau d'or ${niveau} : ${boss} boss`, (await etat(page)).dragonBoss === boss)
  ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
  await ctx.close()
}

for (const vue of LARGEURS) for (const [decor, o] of Object.entries(DECORS)) {
  titre(`14. ${vue.width} : le Dragon a sa place, ${decor}`)
  const monde = { counts: ARMEE, sacre: true, ...o }
  const sans = await ouvrir(nav, partie(monde), vue)
  await sans.page.waitForTimeout(1200)
  const avant = await gabarit(sans.page)
  await sans.ctx.close()
  for (const [id, boss] of [['oeuf', 2], ['dragonnet', 3], ['drake', 10], ['grand', 25]]) {
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(boss, monde), vue)
    await page.waitForTimeout(1200)
    const sur = await recouverts(page)
    ck(`${id} : ne touche ni troupe, ni couronne, ni étendard, ni ennemi, ni texte, ni bouton`, sur.length === 0, sur.join(', '))
    ck(`${id} : reste dans la zone de combat`, await dansLaZone(page))
    const apres = await gabarit(page)
    ck(`${id} : ne déplace rien`, apres === avant, `${avant} puis ${apres}`)
    const tailles = await page.evaluate(() => ({ bete: document.querySelector('.combat .dragon').offsetWidth, troupe: Math.max(...[...document.querySelectorAll('.army-rank img')].map(i => i.offsetWidth)) }))
    if (vue.width !== 920) ck(`${id} : plus gros qu'un soldat`, tailles.bete >= tailles.troupe * (id === 'oeuf' ? 1.2 : 1.3), `${tailles.bete} contre ${tailles.troupe}`)
    ck(`${id} : aucune erreur console`, erreurs.length === 0, erreurs[0] ?? '')
    if (CAPTURES && (vue.width === 375 || vue.width === 1280)) await page.locator('.combat').screenshot({ path: `${CAPTURES}/place-${decor.split(' ')[0]}-${id}-${vue.width}.png` })
    await ctx.close()
  }
}

const CAVALIERS = ['paysan', 'soldat', 'chevalier', 'champion', 'paladin']
const TOUTES = { treeNodes: TREE.filter(n => n.effect?.unlockActive || n.effect?.unlockTroop || n.effect?.unlockChampion).map(n => n.id) }
const monte = (boss, cavalier, o = {}) => dragon(boss, {
  ...TOUTES, counts: { paysan: 20, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }, currentZone: 14, zonesUnlocked: 14,
  autoRecruitOn: false, dragonCavalier: cavalier, ...o,
})
const enSelle = (page) => page.locator('.combat .dragon .cavalier').evaluateAll(l => l.map(e => e.dataset.cavalier).join())
const assis = (page, mini) => page.evaluate((mini) => {
  const b = document.querySelector('.combat .dragon .corps').getBoundingClientRect()
  const c = document.querySelector('.combat .dragon .cavalier').getBoundingClientRect()
  return { dedans: c.left >= b.left - 1 && c.right <= b.right + 1 && c.top >= b.top - 1 && c.bottom <= b.bottom + 1, part: c.width / b.width, visible: c.width >= mini, largeur: c.width }
}, mini)
const brulureVue = (page) => page.evaluate(() => new Promise(resolve => {
  const flammes = () => !!document.querySelector('.combat .brulure')
  let depart = 0
  const fin = performance.now() + 30000
  const horloge = setInterval(() => {
    if (!depart && flammes()) depart = performance.now()
    if ((depart && !flammes()) || performance.now() > fin) {
      clearInterval(horloge)
      resolve(depart ? performance.now() - depart : 0)
    }
  }, 50)
}))
const vuAuCombat = (page, sel, texte) => page.locator(sel, texte ? { hasText: texte } : {}).first()
  .waitFor({ state: 'attached', timeout: 30000 }).then(() => true, () => false)

for (const vue of VUES) {
  titre(`16. ${vue.width} : pas de cavalier sur un œuf`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, monte(2, 'paysan'), vue)
    ck('aucun choix sur la ligne de l\'œuf', (await page.locator('.selle').count()) === 0)
    ck('personne sur l\'œuf', (await enSelle(page)) === '')
    ck('le choix sauvé n\'est pas perdu', (await etat(page)).dragonCavalier === 'paysan')
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  for (const [boss, id] of [[3, 'dragonnet'], [10, 'drake'], [25, 'grand']]) {
    titre(`17. ${vue.width} : le cavalier sur le dos du ${id}`)
    const { ctx, page, erreurs } = await ouvrir(nav, monte(boss, null), vue)
    await page.waitForTimeout(1200)
    const avant = await gabarit(page)
    ck('cinq boutons de troupe', (await page.locator('.selle-troupe').count()) === 5)
    ck('personne au départ', (await enSelle(page)) === '')
    for (const cavalier of CAVALIERS) {
      const bouton = page.locator(`.selle-troupe[data-troupe="${cavalier}"]`)
      await bouton.scrollIntoViewIfNeeded()
      const boite = await bouton.boundingBox()
      ck(`${cavalier} : cible d'au moins 44 px`, boite.height >= 44 && boite.width >= 40, `${Math.round(boite.width)}x${Math.round(boite.height)}`)
      await bouton.click()
      ck(`${cavalier} : en selle`, await jusqua(page, async () => (await enSelle(page)) === cavalier, { pas: 50 }))
      ck(`${cavalier} : un seul bouton choisi`, (await page.locator('.selle-troupe[aria-pressed="true"]').count()) === 1)
      const place = await assis(page, vue.width < 600 ? 27 : 14)
      ck(`${cavalier} : tient dans la case du Dragon, lisible`, place.dedans && place.visible && place.part < 0.5, `${place.part.toFixed(2)}, ${Math.round(place.largeur)} px`)
      const sur = await recouverts(page)
      ck(`${cavalier} : rien de couvert`, sur.length === 0, sur.join(', '))
      await combat(page)
      await cliche(page, `cavalier-${id}-${cavalier}`, vue)
    }
    ck('rien n\'a bougé au combat', (await gabarit(page)) === avant, `${avant} puis ${await gabarit(page)}`)
    ck('une phrase dit l\'effet', (await texte(page, '.selle-effet')).startsWith('Paladin en selle :'))
    ck('pas de débordement horizontal', (await deborde(page)) <= 0)
    if (CAPTURES) await ligne(page).screenshot({ path: `${CAPTURES}/cavalier-caserne-${id}-${vue.width}.png` })
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  titre(`18. ${vue.width} : troupes verrouillées, choix gratuit et descente`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, monte(3, null, { treeNodes: [], currentZone: 2, zonesUnlocked: 2, zonesCleared: 1, gold: 500 }), vue)
    ck('trois troupes verrouillées', (await page.locator('.selle-troupe:disabled').count()) === 3)
    const or = (await etat(page)).gold
    await page.locator('.selle-troupe[data-troupe="soldat"]').click()
    ck('le choix est gratuit', (await etat(page)).gold >= or && (await etat(page)).dragonCavalier === 'soldat')
    await page.locator('.selle-troupe[data-troupe="soldat"]').click()
    ck('un second tap le fait descendre', await jusqua(page, async () => (await enSelle(page)) === '', { pas: 50 }))
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
}

titre('19. le cavalier survit au rechargement, à la Croisade et à la Légende')
for (const [nom, bouton, confirmer] of [['Croisade', 'Croisade', '.modal-btn.primary:has-text("Croisade")'], ['Légende', 'Légende', '.modal-btn.primary:has-text("Entrer dans la Légende")']]) {
  const { ctx, page, erreurs } = await semer(monte(12, null, { wavesCleared: 400, legendeDeepest: 60, deepestEver: 60 }))
  await page.locator('.selle-troupe[data-troupe="paysan"]').click()
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.combat .dragon')
  await page.waitForTimeout(600)
  ck(`${nom} : paysan retrouvé au rechargement`, (await enSelle(page)) === 'paysan')
  await page.locator('.header-btn', { hasText: bouton }).click()
  await page.locator(confirmer).click()
  ck(`${nom} : le Dragon redevient un œuf`, await jusqua(page, async () => (await taille(page, 'oeuf')) === 1))
  ck(`${nom} : le choix reste`, (await etat(page)).dragonCavalier === 'paysan')
  ck(`${nom} : aucune erreur console`, erreurs.length === 0, erreurs[0] ?? '')
  await ctx.close()
}

for (const vue of VUES) {
  titre(`20. ${vue.width} : paysan, l'ennemi en feu lâche de l'or`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, monte(25, 'paysan', { currentZone: 60, zonesUnlocked: 60 }), vue)
    await combat(page)
    ck('un pop d\'or pendant la brûlure', await vuAuCombat(page, '.gold-pop'))
    ck('l\'ennemi brûle encore', (await page.locator('.brulure').count()) === 1)
    await cliche(page, 'effet-paysan', vue)
    ck('l\'or monte sans un mort', (await etat(page)).gold > 5000 && (await etat(page)).wavesCleared === 200)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  titre(`21. ${vue.width} : soldat, la brûlure dure plus`)
  const durees = {}
  await Promise.all([null, 'soldat'].map(async cavalier => {
    const { ctx, page, erreurs } = await ouvrir(nav, monte(25, cavalier, { currentZone: 60, zonesUnlocked: 60 }), vue)
    durees[cavalier] = await brulureVue(page)
    ck(`${cavalier ?? 'sans cavalier'} : aucune erreur console`, erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }))
  ck('cinq battements sans lui, huit avec lui', Math.abs(durees.null - 4000) < 500 && Math.abs(durees.soldat - 6400) < 500, `${Math.round(durees.null)} puis ${Math.round(durees.soldat)} ms`)

  titre(`22. ${vue.width} : chevalier, l'armure est percée`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, monte(25, 'chevalier', { currentZone: 60, zonesUnlocked: 60, wave: 999 }), vue)
    await combat(page)
    ck('le boss a une armure', (await page.locator('.enemy-armor').count()) === 1 && (await page.locator('.enemy-armor.percee').count()) === 0)
    ck('le pop « Armure percée »', await vuAuCombat(page, '.perce-pop', 'Armure percée'))
    ck('la marque sur l\'armure', (await page.locator('.enemy-armor.percee').count()) === 1)
    await page.waitForTimeout(300)
    await cliche(page, 'effet-chevalier', vue)
    ck('pas de débordement horizontal', (await deborde(page)) <= 0)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  titre(`23. ${vue.width} : champion, le souffle critique`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, monte(25, 'champion', { currentZone: 60, zonesUnlocked: 60 }), vue)
    await page.evaluate(() => { Math.random = () => 0 })
    await combat(page)
    ck('les flammes s\'allument', await vuAuCombat(page, '.combat .brulure'))
    await page.evaluate(() => { Math.random = () => 0.99 })
    await page.waitForTimeout(2000)
    ck('la brûlure critique s\'affiche en critique', await jusqua(page, async () => (await page.locator('.crit-pop').count()) > 0 && (await page.locator('.brulure-pop').count()) === 0, { pas: 100, max: 30 }))
    await cliche(page, 'effet-champion', vue)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  titre(`24. ${vue.width} : paladin, les recharges avancent`)
  const gagne = {}
  await Promise.all([null, 'paladin'].map(async cavalier => {
    const { ctx, page, erreurs } = await ouvrir(nav, monte(25, cavalier, { currentZone: 60, zonesUnlocked: 60 }), vue)
    await combat(page)
    const bouton = page.locator('.active-btn', { hasText: 'Ferveur' })
    await bouton.click()
    const depart = await page.evaluate(() => performance.now())
    if (cavalier) {
      ck('« −2 s » sur le bouton', await vuAuCombat(page, '.raccourci', '−2'))
      await page.waitForTimeout(300)
      if (CAPTURES) await page.locator('.actives').screenshot({ path: `${CAPTURES}/effet-paladin-${vue.width}.png` })
    }
    await page.waitForTimeout(cavalier ? 9000 : 17000)
    const reste = (await etat(page)).cooldowns.ferveur
    gagne[cavalier] = 60000 - reste - (await page.evaluate(() => performance.now()) - depart)
    if (!cavalier) ck('sans lui, aucun « −2 s »', (await page.locator('.raccourci').count()) === 0)
    ck(`${cavalier ?? 'sans cavalier'} : aucune erreur console`, erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }))
  const souffles = Math.round(gagne.paladin / 2000)
  ck('sans lui, la recharge suit l\'horloge', Math.abs(gagne.null) < 400, `${Math.round(gagne.null)} ms`)
  ck('avec lui, 2 s de mieux par souffle', souffles >= 1 && souffles <= 3 && Math.abs(gagne.paladin - souffles * 2000) < 400, `${Math.round(gagne.paladin)} ms`)

  titre(`25. ${vue.width} : au rattrapage aussi`)
  const rattrapage = {}
  for (const cavalier of [null, 'paysan']) {
    const { ctx, page } = await ouvrir(nav, monte(25, cavalier, { currentZone: 90, zonesUnlocked: 90, counts: { ...AUCUNE_TROUPE, paysan: 20 } }), vue)
    await page.waitForTimeout(500)
    const avant = (await etat(page)).gold
    await page.evaluate(() => { const fin = performance.now() + 20000; while (performance.now() < fin); })
    await page.waitForTimeout(200)
    rattrapage[cavalier] = (await etat(page)).gold - avant
    await ctx.close()
  }
  ck('l\'or tombe aussi sans écran', rattrapage.null === 0 && rattrapage.paysan > 0, `${rattrapage.null} puis ${rattrapage.paysan}`)
}

const chiffre = (s) => {
  const brut = s.replace(/[^0-9,MdkB]/g, '')
  const unite = { '': 1, k: 1e3, M: 1e6, Md: 1e9, B: 1e12 }[brut.replace(/[0-9,]/g, '')]
  return Number(brut.replace(/[^0-9,]/g, '').replace(',', '.')) * unite
}
const statistiques = async (page, nom, vue) => {
  await page.locator('.header-btn.stats').click()
  await page.waitForTimeout(400)
  const dps = chiffre(await texte(page, '[data-stats="dps"]'))
  const ligneAppetit = page.locator('.row[data-factor="appetit"]')
  const appetit = await ligneAppetit.count() ? (await ligneAppetit.textContent()).replace(/\s+/g, ' ').trim() : ''
  if (CAPTURES && nom && appetit) {
    await ligneAppetit.scrollIntoViewIfNeeded()
    await plein(page, nom, vue)
  }
  await page.locator('.stats-close').click()
  await page.waitForTimeout(400)
  return { dps, appetit }
}
const TENACE = { counts: armee, currentZone: 60, zonesUnlocked: 60, autoRecruitOn: false }

for (const vue of VUES) {
  titre(`15. ${vue.width} : chaque boss avalé multiplie l'armée`)
  const lus = {}
  for (const [cle, boss, o] of [['zero', 0, {}], ['deux', 2, {}], ['sacre', 2, { sacre: true }], ['douze', 12, {}]]) {
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(boss, { ...TENACE, ...o }), vue)
    lus[cle] = await statistiques(page, cle === 'douze' ? 'mult-stats' : null, vue)
    lus[cle].ligne = await texte(page, '.dragon-faim')
    if (cle === 'douze') {
      await ligne(page).scrollIntoViewIfNeeded()
      if (CAPTURES) await ligne(page).screenshot({ path: `${CAPTURES}/mult-caserne-${vue.width}.png` })
      ck('pas de débordement horizontal', (await deborde(page)) <= 0)
    }
    ck(`${cle} : aucune erreur console`, erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
  const rapport = (cle) => lus[cle].dps / lus.zero.dps
  ck('œuf sans boss : pas de ligne aux Statistiques', lus.zero.appetit === '', lus.zero.appetit)
  ck('œuf à 2 boss : l\'armée frappe 1,44 fois plus', Math.abs(rapport('deux') - 1.44) < 0.03, String(rapport('deux')))
  ck('avec le Sacre : 1,69 fois plus', Math.abs(rapport('sacre') - 1.69) < 0.03, String(rapport('sacre')))
  ck('les Statistiques nomment l\'appétit', lus.douze.appetit.includes('Appétit du Dragon') && lus.douze.appetit.includes('12 boss avalés') && lus.douze.appetit.includes('×8,92'), lus.douze.appetit)
  ck('la Caserne dit le multiplicateur', lus.douze.ligne === 'Drake · 12 / 25 boss · ×8,9 dégâts', lus.douze.ligne)
  ck('l\'œuf sans boss ne l\'annonce pas', lus.zero.ligne === 'Œuf · 0 / 3 boss', lus.zero.ligne)

  const pertes = {}
  for (const boss of [0, 2]) {
    const { ctx, page } = await ouvrir(nav, dragon(boss, { ...TENACE, counts: { ...AUCUNE_TROUPE, paysan: 400 }, currentZone: 14, zonesUnlocked: 14, sacre: true }), vue)
    await page.evaluate(() => { Math.random = () => 0.99 })
    await page.waitForTimeout(1500)
    const avant = (await etat(page)).enemyHp
    await page.evaluate(() => { const fin = performance.now() + 20000; while (performance.now() < fin); })
    await page.waitForTimeout(100)
    pertes[boss] = avant - (await etat(page)).enemyHp
    await ctx.close()
  }
  ck('au rattrapage aussi', Math.abs(pertes[2] / pertes[0] - 1.69) < 0.15, `${pertes[2]} contre ${pertes[0]}`)

  for (const [boss, attendu, apres, counts] of [[11, '×8,9 dégâts', 'drake', FORTE], [2, '×1,7 dégâts', 'dragonnet', { ...AUCUNE_TROUPE, paysan: 300 }]]) {
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(boss, { counts, wave: 999, ...BAS }), vue)
    await combat(page)
    ck(`après le boss : ${attendu} près du Dragon`, await jusqua(page, async () => (await page.locator('.combat .dragon .gain', { hasText: attendu }).count()) === 1, { pas: 80, max: 300 }))
    await page.waitForTimeout(600)
    const devant = await page.evaluate(() => ['.zone-transition', '.evolution', '.avalage'].filter(sel => [...document.querySelectorAll(sel)].some(e => Number(getComputedStyle(e).opacity) > 0.6)))
    ck('rien ne la recouvre quand elle paraît', devant.length === 0, devant.join(', '))
    const dedans = await page.evaluate(() => {
      const r = document.querySelector('.combat .dragon .gain')?.getBoundingClientRect()
      return !!r && r.left >= 0 && r.right <= innerWidth
    })
    ck('l\'annonce tient dans l\'écran', dedans)
    await cliche(page, `mult-pop-${apres}`, vue)
    ck('elle s\'efface', await jusqua(page, async () => (await page.locator('.combat .dragon .gain').count()) === 0, { pas: 100, max: 60 }))
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
}

await nav.close()
bilan()
