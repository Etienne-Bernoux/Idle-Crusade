import { chromium, ouvrir, ck, titre, bilan, jusqua, save, SAVE, BRANCHE } from './_socle.mjs'
import { TREE, branchNodes } from '../../src/lib/tree.js'
import { formatNumber } from '../../src/lib/format.js'
import { zoneAt } from '../../src/lib/content.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const COMPLET = TREE.map(n => n.id)
const DOIGT = 44
const BUREAU = { width: 1280, height: 900 }
const TELEPHONE = { width: 375, height: 740 }
const relique = (uid, defId, rarity) => ({ uid, defId, rarity, level: 0, equippedAt: Date.now() })
const PORTEES = {
  arme: relique(1, 'lame_rouillee', 'legendaire'), armure: relique(2, 'cotte_maille', 'rare'),
  banniere: null, amulette: null,
}
const fronte = (o = {}) => SAVE({
  gold: 0, counts: { paysan: 300, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }, autoRecruitOn: false,
  currentZone: 9, zonesUnlocked: 9, zonesCleared: 8, zonesBattues: 8, wavesCleared: 90, deepestEver: 9, wave: 2,
  treeNodes: COMPLET, equipped: PORTEES, nextReliqueUid: 3, prestigeCount: 3, ...o,
})
const photo = async (page, nom) => {
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${nom}.png` })
}
const deborde = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
const ouvreArbre = async (page) => {
  await page.locator('.header-btn', { hasText: '🌳' }).click()
  await page.waitForSelector('.tree-node-g')
  await page.waitForTimeout(450)
}
const etats = (page) => page.evaluate(() => {
  const n = (s) => document.querySelectorAll(`.tree-node-g${s}`).length
  return { tous: n(''), acquis: n('.owned'), ouverts: n('.open'), mysteres: n('.mystery') }
})
const surveilleLeNom = (page) => page.evaluate(() => {
  const vus = window.__vus = { pops: 0, reliques: 0, pas: 0, touches: [], sortis: [] }
  const touche = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
  const pas = () => {
    const nom = document.querySelector('.enemy-name')
    if (nom) {
      const texte = document.createRange()
      texte.selectNodeContents(nom)
      const cadre = texte.getBoundingClientRect()
      const pops = [...document.querySelectorAll('.pop:not(.visiteur-pop)')]
      const reliques = [...document.querySelectorAll('.orbit .level > *')]
      vus.pas++
      vus.pops = Math.max(vus.pops, pops.length)
      vus.reliques = Math.max(vus.reliques, reliques.length)
      for (const e of pops) {
        const { left, right } = e.getBoundingClientRect()
        if ((left < 0 || right > innerWidth) && !vus.sortis.includes(e.classList[1])) vus.sortis.push(e.classList[1])
      }
      for (const e of [...pops, ...reliques]) {
        if (!touche(e.getBoundingClientRect(), cadre)) continue
        const qui = pops.includes(e) ? e.classList[1] : 'relique'
        if (!vus.touches.includes(qui)) vus.touches.push(qui)
      }
    }
    requestAnimationFrame(pas)
  }
  requestAnimationFrame(pas)
})
const nomLibre = async (page, qui) => {
  const vus = await page.evaluate(() => window.__vus)
  ck(`${qui} : ni chiffre ni relique sur le nom de l ennemi`, vus.pas > 100 && vus.pops > 0 && vus.reliques === 2 && vus.touches.length === 0, JSON.stringify(vus))
  ck(`${qui} : aucun chiffre ne sort de l ecran`, vus.sortis.length === 0, vus.sortis.join(', '))
}
const doigts = (page) => page.evaluate(() => {
  const boites = [...document.querySelectorAll('.tree-node-halo')].map(e => e.getBoundingClientRect())
  const milieu = (b) => [b.left + b.width / 2, b.top + b.height / 2]
  let ecart = Infinity
  boites.forEach((a, i) => boites.slice(i + 1).forEach(b => {
    const [[x, y], [u, v]] = [milieu(a), milieu(b)]
    ecart = Math.min(ecart, Math.hypot(x - u, y - v))
  }))
  return { taille: Math.min(...boites.map(b => b.width)), ecart: Math.round(ecart) }
})

titre('1. L Arbre pousse : on ne voit que le voisinage')
const etapes = [
  ['vierge', [], 5], ['racine', ['racine'], 12], ['milieu', BRANCHE('guerre').slice(0, 7), 80], ['complet', COMPLET, 90000],
]
for (const [vp, taille] of [[BUREAU, 1280], [TELEPHONE, 375]]) {
  let avant = 0
  for (const [nom, treeNodes, gloire] of etapes) {
    const { ctx, page, erreurs } = await ouvrir(nav, SAVE({ treeNodes, gloire, autoRecruitOn: false }), vp)
    await ouvreArbre(page)
    const vu = await etats(page)
    ck(`${taille} ${nom} : ${treeNodes.length} acquis, l Arbre grandit`, vu.acquis === treeNodes.length && vu.tous > avant, JSON.stringify(vu))
    if (nom !== 'complet') ck(`${taille} ${nom} : une partie reste cachee`, vu.mysteres > 0 && vu.tous < TREE.length, String(vu.tous))
    avant = vu.tous
    ck(`${taille} ${nom} : pas de debordement`, !(await deborde(page)))
    if (taille === 375) {
      const d = await doigts(page)
      ck(`${nom} : chaque noeud se touche du doigt`, d.taille >= DOIGT && d.ecart >= DOIGT, JSON.stringify(d))
    }
    const carte = await page.evaluate(() => {
      const c = document.querySelector('.next-node')?.getBoundingClientRect()
      return !!c && c.left >= 0 && c.right <= innerWidth
    })
    ck(`${taille} ${nom} : la carte du prochain noeud est la`, carte)
    await page.locator('.next-node').click()
    await page.waitForTimeout(500)
    const cible = await page.evaluate(() => {
      const c = document.querySelector('.tree-canvas').getBoundingClientRect()
      const n = document.querySelector('.tree-node-g.selected .tree-node-circle')?.getBoundingClientRect()
      return !!n && n.left >= c.left && n.right <= c.right && n.top >= c.top && n.bottom <= c.bottom
    })
    ck(`${taille} ${nom} : la carte amene au noeud, sous les yeux`, cible)
    await photo(page, `arbre-${nom}-${taille}`)
    ck(`${taille} ${nom} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }
}

titre('2. Un noeud mystere tait son nom, puis s ouvre')
{
  const { ctx, page } = await ouvrir(nav, SAVE({ treeNodes: ['racine'], gloire: 12 }))
  await ouvreArbre(page)
  const mystere = page.locator('[data-node="guerre-tronc2"]')
  ck('il s appelle Noeud mystere', (await mystere.getAttribute('aria-label')) === 'Nœud mystère')
  await mystere.dispatchEvent('click')
  const detail = async () => (await page.textContent('.tree-detail')) ?? ''
  await page.waitForTimeout(100)
  ck('son prix se lit, pas son nom', (await detail()).includes('37') && !(await detail()).includes('Fauchage'), (await detail()).trim())
  await page.locator('[data-node="guerre-tronc1"]').dispatchEvent('click')
  await page.locator('.tree-detail .primary').click()
  ck('acquerir le voisin le revele', await jusqua(page, async () => (await mystere.getAttribute('aria-label')) === 'Fauchage'))
  await ctx.close()
}

titre('3. Au bout d une branche, l Echo')
{
  const { ctx, page } = await ouvrir(nav, SAVE({ treeNodes: ['racine', ...branchNodes('guerre').map(n => n.id)], gloire: 100000 }))
  await ouvreArbre(page)
  await page.locator('[data-node="echo-guerre"]').dispatchEvent('click')
  await page.locator('.tree-detail .primary').click()
  ck('l Echo passe au niveau 1', await jusqua(page, async () => (await save(page)).echoes?.guerre === 1))
  ck('son cercle est dessine', await page.isVisible('.echo-ring'))
  await ctx.close()
}

titre('4. Les Merveilles se voient dans la scene')
for (const [vp, taille] of [[BUREAU, 1280], [TELEPHONE, 375]]) {
  const mob = zoneAt(9, 'croisade', 1).mobs[1]
  const { ctx, page, erreurs } = await ouvrir(nav, fronte({
    counts: { paysan: 40, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }, mobIdx: 1, enemyName: mob.name, enemyHp: mob.hpMax, golden: true, vein: 1,
  }), vp)
  await surveilleLeNom(page)
  ck(`${taille} Halo : les deux reliques portees tournent`, (await page.locator('.orbit .relic').count()) === 2)
  ck(`${taille} Halo : la legendaire brille`, (await page.locator('.orbit .legendary').count()) === 1)
  ck(`${taille} Etendards : le compte des zones`, (await page.textContent('.flags strong')) === '8')
  ck(`${taille} Ennemi d or : il est dore et porte son prix`, await page.isVisible('.enemy-sprite.golden') && (await page.textContent('.price')).includes('×3'))
  ck(`${taille} Acharnement : l aura rouge monte`, await jusqua(page, () => page.evaluate(() =>
    Number(document.querySelector('.rage')?.style.getPropertyValue('--rage')) > 0.99)))
  await page.locator('.active-btn:not([disabled])').nth(0).click()
  await page.locator('.active-btn:not([disabled])').nth(0).click()
  ck(`${taille} Embrasement : deux competences, le feu prend`, await jusqua(page, () => page.isVisible('.blaze'), { pas: 100 }))
  await photo(page, `scene-${taille}`)
  ck(`${taille} : pas de debordement`, !(await deborde(page)))
  const charge = await jusqua(page, () => page.isVisible('.charge'), { pas: 200, max: 280 })
  ck(`${taille} Grande Charge : les chevaux passent avant une minute`, charge)
  ck(`${taille} Grande Charge : le coup s annonce`, await jusqua(page, () => page.isVisible('.charge-pop'), { pas: 50 }))
  await photo(page, `charge-${taille}`)
  await nomLibre(page, `${taille} face a l ennemi`)
  ck(`${taille} : pas de debordement pendant la charge`, !(await deborde(page)))
  ck(`${taille} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('5. Une victime en or paie, le filon suit, le fauchage entame le suivant')
{
  const { ctx, page } = await ouvrir(nav, fronte({
    currentZone: 2, wave: 3, mobIdx: 1, enemyName: zoneAt(2, 'croisade', 1).mobs[1].name, enemyHp: 1, golden: true, vein: 1,
  }))
  ck('les pieces pleuvent', await jusqua(page, () => page.locator('.coins').count(), { pas: 40, max: 60 }))
  ck('le second porte la pioche', await jusqua(page, async () => ((await page.locator('.price').allTextContents())[0] ?? '').includes('⛏️'), { pas: 30, max: 60 }))
  ck('le fauchage retire des PV au suivant', await jusqua(page, () => page.locator('.reap-pop').count(), { pas: 40, max: 60 }))
  await ctx.close()
}

titre('6. Le boss : Eveil, puis les recompenses de la zone')
for (const [vp, taille] of [[BUREAU, 1280], [TELEPHONE, 375]]) {
  const z = zoneAt(6, 'croisade', 1)
  const { ctx, page, erreurs } = await ouvrir(nav, fronte({
    currentZone: 6, wave: z.waves - 1, enemyName: 'x', enemyHp: null, counts: { paysan: 200, soldat: 60, chevalier: 0, champion: 0, paladin: 0 },
    cooldowns: { cri: 40000 },
  }), vp)
  await surveilleLeNom(page)
  ck(`${taille} Eveil : deux reliques, 2 % de moins`, await jusqua(page, async () => ((await page.locator('.awaken-pop').allTextContents())[0] ?? '').includes('2 %'), { pas: 60, max: 400 }))
  await photo(page, `boss-${taille}`)
  const victoire = await jusqua(page, () => page.isVisible('.zone-feats'), { pas: 200, max: 400 })
  await nomLibre(page, `${taille} face au boss`)
  const textes = (await page.locator('.zone-feat').allTextContents()).join(' ')
  ck(`${taille} Coffre et Exploit : annonces a la victoire`, victoire && textes.includes('🎁') && textes.includes('🏆'), textes)
  await page.waitForTimeout(700)
  await photo(page, `victoire-${taille}`)
  ck(`${taille} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('7. Les elans : la banniere les allonge, l appeau se voit')
{
  const { ctx, page } = await ouvrir(nav, fronte({ elan: { id: 'ban', ticks: 30 }, counts: { paysan: 40 } }))
  ck('l elan depasse sa duree de base', Number(await page.textContent('.elan .reste')) > 16, await page.textContent('.elan .reste'))
  ck('la banniere est sur le badge', (await page.textContent('.elan .sprite')).includes('🚩'))
  await page.evaluate(() => { window.__visiteur = 'oie' })
  await ctx.close()
  const visite = await ouvrir(nav, fronte({ counts: { paysan: 40 } }), BUREAU, '?verif=1')
  await visite.page.evaluate(() => { window.__visiteur = 'oie' })
  ck('le visiteur porte la plume', await jusqua(visite.page, () => visite.page.locator('.visiteur .plume').count()))
  await visite.ctx.close()
}

titre('8. Sous le Pelerin, les Merveilles dorment')
{
  const { ctx, page } = await ouvrir(nav, fronte({ serment: { id: 'pelerin', cible: 13 }, golden: true, enemyHp: 1000, counts: { paysan: 40 } }))
  ck('ni reliques en orbite, ni etendards, ni aura', (await page.locator('.orbit .relic, .flags, .rage').count()) === 0)
  await ctx.close()
}

titre('9. Une ancienne partie : la Gloire des noeuds disparus revient')
{
  const anciens = ['racine', 'champion', 'guerre-tronc1', 'guerre-tronc2', 'guerre-lame1', 'guerre-lame2', 'guerre-lame3', 'guerre-lame4']
  const { ctx, page } = await ouvrir(nav, SAVE({ version: 4, gloire: 7, treeNodes: anciens }))
  const lue = await save(page)
  ck('190 Gloire rendue, sept noeuds gardes', lue.version === 5 && lue.gloire === 197 && lue.treeNodes.length === 7, `${lue.gloire} ${lue.treeNodes}`)
  ck('elle s affiche', (await page.textContent('.resource.gloire .value')) === formatNumber(197))
  await ctx.close()
}

await nav.close()
bilan()
