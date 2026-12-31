import { chromium, ouvrir, ck, titre, bilan, jusqua, save, SAVE, BRANCHE } from './_socle.mjs'
import { TREE, BRANCHES, branchNodes, buyEchoMax } from '../../src/lib/tree.js'
import { treeView, nextNode, tabOf } from '../../src/lib/tree-view.js'
import { formatNumber } from '../../src/lib/format.js'
import { zoneAt } from '../../src/lib/content.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const COMPLET = TREE.map(n => n.id)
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
const lisDansLeCadre = () => {
  const cadre = document.querySelector('.tree-canvas').getBoundingClientRect()
  const dedans = (r) => r.top >= cadre.top - 1 && r.bottom <= cadre.bottom + 1 && r.left >= cadre.left - 1 && r.right <= cadre.right + 1
  return [...document.querySelectorAll('.phone-node')].map(e => {
    const plaque = e.querySelector('.plate')
    return {
      id: e.dataset.node, nomme: !!plaque && !!e.querySelector('.node-name').textContent.trim(),
      entier: dedans(e.querySelector('.disc').getBoundingClientRect()) && (!plaque || dedans(plaque.getBoundingClientRect())),
    }
  })
}
const lisibles = async (page) => (await page.evaluate(lisDansLeCadre)).filter(n => n.entier && n.nomme).length
const auDefilement = async (page) => {
  const vus = new Set()
  const cadre = await page.locator('.tree-canvas').boundingBox()
  await page.mouse.move(cadre.x + cadre.width / 2, cadre.y + cadre.height / 2)
  await page.locator('.tree-canvas').evaluate(e => { e.scrollTop = e.scrollHeight })
  await page.waitForTimeout(150)
  for (let i = 0; i < 40; i++) {
    for (const n of await page.evaluate(lisDansLeCadre)) if (n.entier) vus.add(n.id)
    const avant = await page.locator('.tree-canvas').evaluate(e => e.scrollTop)
    await page.mouse.wheel(0, -60)
    await page.waitForTimeout(60)
    if (avant === await page.locator('.tree-canvas').evaluate(e => e.scrollTop)) break
  }
  return vus
}
const defauts = (page) => page.evaluate(() => {
  const boite = (e) => e.getBoundingClientRect()
  const touche = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5
  const cadre = boite(document.querySelector('.tree-canvas'))
  const noeuds = [...document.querySelectorAll('.phone-node')]
  const pieces = noeuds.flatMap(n => [...n.querySelectorAll('.disc, .plate')].map(e => ({ id: n.dataset.node, r: boite(e) })))
  const coupes = noeuds.filter(n => {
    const plaque = n.querySelector('.plate')
    if (!plaque) return false
    const texte = document.createRange()
    texte.selectNodeContents(plaque)
    const [t, p] = [texte.getBoundingClientRect(), boite(plaque)]
    return t.left < p.left || t.right > p.right || t.bottom > p.bottom + 1 || p.left < cadre.left || p.right > cadre.right
  }).map(n => n.dataset.node)
  const chevauche = pieces.flatMap((a, i) => pieces.slice(i + 1).filter(b => a.id !== b.id && touche(a.r, b.r)).map(b => `${a.id}/${b.id}`))
  const petits = [...document.querySelectorAll('.modal button')].filter(e => boite(e).width < 44 || boite(e).height < 44)
    .map(e => e.dataset.node ?? e.className)
  const entete = [...document.querySelectorAll('.top > *')].map(e => {
    const texte = document.createRange()
    texte.selectNodeContents(e)
    return texte.getBoundingClientRect()
  })
  const debords = [...document.querySelectorAll('.modal *')]
    .filter(e => boite(e).width && (boite(e).left < -1 || boite(e).right > innerWidth + 1)).map(e => e.getAttribute('class') ?? e.tagName)
  const sansPrix = noeuds.filter(n => n.matches('.open') && !n.querySelector('.node-price')).map(n => n.dataset.node)
  const sansNom = noeuds.filter(n => !n.matches('.mystery') && !n.querySelector('.node-name')).map(n => n.dataset.node)
  return { coupes, chevauche, petits, debords, sansPrix, sansNom, titre: entete[0].right <= entete[1].left ? [] : ['le titre touche la Gloire'] }
})
const sousLePouce = (page) => page.evaluate(() => {
  const boite = (s) => document.querySelector(s)?.getBoundingClientRect()
  const [cadre, disque, fiche, achat] = ['.tree-canvas', '.phone-node.selected .disc', '.tree-detail', '.buy'].map(boite)
  return {
    noeud: !!disque && disque.top >= cadre.top && disque.bottom <= cadre.bottom,
    fiche: !!disque && (fiche.top >= disque.bottom || fiche.left >= disque.right),
    achat: !!achat && achat.top >= 0 && achat.bottom <= innerHeight && achat.right <= innerWidth && achat.height >= 44,
  }
})

titre('1. L Arbre pousse : on ne voit que le voisinage')
const etapes = [
  ['vierge', [], 5], ['racine', ['racine'], 12], ['milieu', BRANCHE('guerre').slice(0, 7), 80], ['complet', COMPLET, 90000],
]
for (const [vp, taille] of [[BUREAU, 1280]]) {
  let avant = 0
  for (const [nom, treeNodes, gloire] of etapes) {
    const { ctx, page, erreurs } = await ouvrir(nav, SAVE({ treeNodes, gloire, autoRecruitOn: false }), vp)
    await ouvreArbre(page)
    const vu = await etats(page)
    ck(`${taille} ${nom} : ${treeNodes.length} acquis, l Arbre grandit`, vu.acquis === treeNodes.length && vu.tous > avant, JSON.stringify(vu))
    if (nom !== 'complet') ck(`${taille} ${nom} : une partie reste cachee`, vu.mysteres > 0 && vu.tous < TREE.length, String(vu.tous))
    avant = vu.tous
    ck(`${taille} ${nom} : pas de debordement`, !(await deborde(page)))
    const etoile = await page.evaluate(() => {
      const [c, f] = ['.tree-canvas', '.tree-detail'].map(s => document.querySelector(s).getBoundingClientRect())
      const vus = [...document.querySelectorAll('.tree-node-circle')].map(e => e.getBoundingClientRect())
      return {
        entiere: vus.every(r => r.left >= c.left && r.right <= c.right && r.top >= c.top && r.bottom <= c.bottom),
        aGauche: c.right <= f.left, onglets: document.querySelectorAll('.tab, .phone-node').length,
      }
    })
    ck(`${taille} ${nom} : l etoile entiere a gauche, la fiche a droite, rien du telephone`,
      etoile.entiere && etoile.aGauche && etoile.onglets === 0, JSON.stringify(etoile))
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

titre('1 bis. Au telephone, une branche a la fois')
const MINIMUM = { vierge: 1, racine: 2, milieu: 5, complet: 6 }
const ONGLETS = ['Tronc', ...BRANCHES.map(b => b.name)]
for (const [largeur, hauteur] of [[375, 740], [320, 568]]) {
  for (const [nom, treeNodes, gloire] of etapes) {
    const vue = treeView(treeNodes, {}, gloire)
    const prochain = nextNode(vue)
    const { ctx, page, erreurs } = await ouvrir(nav, SAVE({ treeNodes, gloire, autoRecruitOn: false }), { width: largeur, height: hauteur, hasTouch: true, isMobile: true })
    await page.locator('.header-btn', { hasText: '🌳' }).tap()
    await page.waitForSelector('.phone-node')
    await page.waitForTimeout(600)
    const ici = `${largeur} ${nom}`
    const ouvert = await page.evaluate(() => ({
      noeud: document.querySelector('.phone-node.selected')?.dataset.node,
      onglet: [...document.querySelectorAll('.tab')].findIndex(e => e.ariaPressed === 'true'),
    }))
    const attendu = ['tronc', ...BRANCHES.map(b => b.id)].indexOf(tabOf(prochain))
    ck(`${ici} : l Arbre s ouvre sur le prochain noeud`, ouvert.noeud === prochain.id && ouvert.onglet === attendu, JSON.stringify(ouvert))
    const pouce = await sousLePouce(page)
    ck(`${ici} : le noeud est en vue, la fiche ne le couvre pas, le bouton est la`, pouce.noeud && pouce.fiche && pouce.achat, JSON.stringify(pouce))
    ck(`${ici} : la carte du prochain noeud est la`, await page.isVisible('.next-node'))
    await photo(page, `arbre-${nom}-${largeur}`)

    const vus = new Set()
    let compte = 0
    for (const onglet of ONGLETS) {
      await page.locator('.tab', { hasText: onglet }).tap()
      await page.waitForTimeout(450)
      compte = Math.max(compte, await lisibles(page))
      const d = await defauts(page)
      ck(`${ici} ${onglet} : rien de coupe, de superpose, de trop petit ni hors de l ecran`, Object.values(d).every(l => l.length === 0), JSON.stringify(d))
      const defiles = await auDefilement(page)
      const dessines = await page.locator('.phone-node').evaluateAll(l => l.map(e => e.dataset.node))
      const rates = dessines.filter(id => !defiles.has(id))
      ck(`${ici} ${onglet} : chaque noeud s atteint en defilant`, dessines.length > 0 && rates.length === 0, `${defiles.size}/${dessines.length} ${rates}`)
      dessines.forEach(id => vus.add(id))
    }
    ck(`${ici} : les cinq onglets montrent tout ce que l etoile montre`, vus.size === vue.nodes.length, `${vus.size}/${vue.nodes.length}`)
    if (largeur === 375) ck(`${ici} : au moins ${MINIMUM[nom]} noeuds lisibles d un coup, avec leur nom`, compte >= MINIMUM[nom], String(compte))
    const large = await page.evaluate(() => Math.max(innerWidth, document.documentElement.scrollWidth))
    ck(`${ici} : pas de debordement`, large === largeur, String(large))
    await page.locator('.next-node').tap()
    ck(`${ici} : la carte ramene au prochain noeud`, await jusqua(page, async () => (await sousLePouce(page)).noeud
      && await page.evaluate(() => document.querySelector('.phone-node.selected').dataset.node) === prochain.id, { pas: 100 }))
    ck(`${ici} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }
}

titre('1 ter. Au telephone, acheter allume la ligne et fait pousser la branche')
{
  const { ctx, page } = await ouvrir(nav, SAVE({ treeNodes: ['racine', 'guerre-tronc1'], gloire: 30, autoRecruitOn: false }), { ...TELEPHONE, hasTouch: true, isMobile: true })
  await page.locator('.header-btn', { hasText: '🌳' }).tap()
  await page.locator('.tab', { hasText: 'Guerre' }).tap()
  await page.waitForTimeout(500)
  const ligne = page.locator('[data-edge="guerre-tronc1>guerre-tronc2"]')
  const trait = () => ligne.evaluate(e => { const s = getComputedStyle(e); return { couleur: s.stroke, epais: parseFloat(s.strokeWidth), plein: e.matches('.owned') } })
  const eteinte = await trait()
  const anneau = () => page.locator('.tab', { hasText: 'Guerre' }).evaluate(e => Number(e.style.getPropertyValue('--part')))
  const partAvant = await anneau()
  await photo(page, 'achat-avant-375')
  await page.locator('.buy').tap()
  await page.waitForTimeout(120)
  const animes = await page.evaluate(() => document.getAnimations().map(a => a.animationName ?? '').join())
  ck('le noeud eclot et la lumiere remonte la ligne', /bloom/.test(animes) && /flow/.test(animes), animes)
  await photo(page, 'achat-pendant-375')
  ck('le noeud est achete et sauve', await jusqua(page, async () => { const s = await save(page); return s.treeNodes.includes('guerre-tronc2') && s.gloire === 5 }))
  await page.waitForTimeout(800)
  const allumee = await trait()
  ck('la ligne s allume, plus epaisse', !eteinte.plein && allumee.plein && allumee.epais > eteinte.epais && allumee.couleur === 'rgb(196, 30, 58)', JSON.stringify({ eteinte, allumee }))
  ck('trois voies s ouvrent au dessus, avec leur nom', (await page.locator('.phone-node.open .node-name').allTextContents()).join() === 'Lame Affûtée,Précision,Riposte',
    (await page.locator('.phone-node.open .node-name').allTextContents()).join())
  ck('l anneau de la branche avance', (await anneau()) > partAvant)
  const pouce = await sousLePouce(page)
  ck('le noeud achete reste sous les yeux', pouce.noeud && pouce.fiche, JSON.stringify(pouce))
  ck('la fiche dit qu il est acquis', (await page.textContent('.tree-detail')).includes('✓ Acquis'))
  await photo(page, 'achat-apres-375')
  await ctx.close()
}
{
  const { ctx, page } = await ouvrir(nav, SAVE({ treeNodes: COMPLET, gloire: 3000, autoRecruitOn: false }), { ...TELEPHONE, hasTouch: true, isMobile: true })
  await page.locator('.header-btn', { hasText: '🌳' }).tap()
  await page.waitForTimeout(500)
  await page.locator('.buy').tap()
  ck('l Echo s achete au telephone', await jusqua(page, async () => (await save(page)).echoes?.guerre === 1))
  ck('ses trois lignes s allument', (await page.locator('.limb.owned[data-edge$="echo-guerre"]').count()) === 3)
  await ctx.close()
}
{
  const { ctx, page } = await ouvrir(nav, SAVE({ treeNodes: BRANCHE('guerre'), gloire: 80, autoRecruitOn: false }), { width: 740, height: 360, hasTouch: true, isMobile: true })
  await page.locator('.header-btn', { hasText: '🌳' }).tap()
  await page.waitForTimeout(600)
  const pouce = await sousLePouce(page)
  const haut = Math.round((await page.locator('.tree-canvas').boundingBox()).height)
  ck('telephone couche : l Arbre garde sa hauteur, le noeud et le bouton restent en vue', haut >= 240 && pouce.noeud && pouce.fiche && pouce.achat, JSON.stringify({ haut, ...pouce }))
  await photo(page, 'arbre-couche-740')
  await page.setViewportSize(BUREAU)
  ck('elargir la fenetre rend l etoile', await jusqua(page, () => page.isVisible('.tree-node-g')) && !(await page.isVisible('.tab')))
  await ctx.close()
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

titre('3 bis. Le Max des Echos : dès deux niveaux a portee, au pouce comme a la souris')
for (const [vp, taille] of [[BUREAU, 1280], [{ ...TELEPHONE, hasTouch: true, isMobile: true }, 375], [{ width: 320, height: 568, hasTouch: true, isMobile: true }, 320]]) {
  const treeNodes = ['racine', ...branchNodes('guerre').map(n => n.id)]
  for (const [gloire, attendu] of [[2499, null], [5000, { levels: 3, cost: 4750 }], [1e12, buyEchoMax('guerre', treeNodes, {}, 1e12)]]) {
    const { ctx, page, erreurs } = await ouvrir(nav, SAVE({ treeNodes, gloire, autoRecruitOn: false }), vp)
    await page.locator('.header-btn', { hasText: '🌳' }).click()
    await page.waitForTimeout(600)
    if (taille !== 1280) await page.locator('.tab', { hasText: 'Guerre' }).click()
    await page.locator('[data-node="echo-guerre"]').dispatchEvent('click')
    await page.waitForTimeout(500)
    const ici = `${taille} avec ${gloire} Gloire`
    const max = page.locator('.echo-max')
    if (!attendu) {
      ck(`${ici} : un seul niveau a portee, pas de bouton Max`, await max.count() === 0)
    } else {
      const texte = await max.textContent()
      ck(`${ici} : le Max dit ses niveaux et son prix`, texte.includes(`+${formatNumber(attendu.levels)}`) && texte.includes(formatNumber(attendu.cost)), texte)
      const tenue = await max.evaluate(e => {
        const [r, f] = [e, document.querySelector('.tree-detail')].map(x => x.getBoundingClientRect())
        return {
          haut: r.height, large: r.width, dedans: r.top >= f.top && r.bottom <= f.bottom && r.right <= f.right && r.left >= f.left,
          coupe: e.scrollWidth > e.clientWidth, visible: r.bottom <= innerHeight,
        }
      })
      ck(`${ici} : le Max est dans la fiche, entier${taille === 1280 ? '' : ', a 44 px'}`,
        tenue.dedans && tenue.visible && !tenue.coupe && (taille === 1280 || (tenue.haut >= 44 && tenue.large >= 44)), JSON.stringify(tenue))
      ck(`${ici} : pas de debordement`, !(await deborde(page)))
      await photo(page, `echo-max-${taille}-${gloire}`)
      await max.click()
      if (taille !== 1280) {
        await page.waitForTimeout(120)
        const animes = await page.evaluate(() => document.getAnimations().map(a => a.animationName ?? '').join())
        ck(`${ici} : le noeud eclot`, /bloom/.test(animes), animes)
      }
      ck(`${ici} : tous les niveaux sont pris et sauves`, await jusqua(page, async () => {
        const s = await save(page)
        return s.echoes?.guerre === attendu.levels && s.gloire === gloire - attendu.cost
      }))
      ck(`${ici} : le Max se retire`, await jusqua(page, async () => await max.count() === 0))
      await photo(page, `echo-max-apres-${taille}-${gloire}`)
    }
    ck(`${ici} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }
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
  ck(`${taille} Eveil : deux reliques, 2 % de moins`, await jusqua(page, async () => ((await page.locator('.awaken-pop').allTextContents())[0] ?? '').includes('2\u202f%'), { pas: 60, max: 400 }))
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
  ck('190 Gloire rendue, sept noeuds gardes', lue.version === 6 && lue.gloire === 197 && lue.treeNodes.length === 7, `${lue.gloire} ${lue.treeNodes}`)
  ck('elle s affiche', (await page.textContent('.resource.gloire .value')) === formatNumber(197))
  await ctx.close()
}

titre('10. Le point sur le bouton, le sommeil sous Serment, les prix lisibles')
{
  const bouton = (p) => p.locator('.header-btn').filter({ hasText: '🌳' })
  const vide = await ouvrir(nav, SAVE({ gloire: 0, treeNodes: ['racine'] }))
  ck('sans rien à acheter, pas de point', await vide.page.locator('.header-dot').count() === 0)
  await vide.ctx.close()
  const riche = await ouvrir(nav, SAVE({ gloire: 100, treeNodes: ['racine'] }))
  ck('un nœud à portée allume un point sur l Arbre', await bouton(riche.page).locator('.header-dot').count() === 1)
  await bouton(riche.page).click()
  ck('sans Serment, pas de bandeau de sommeil', await riche.page.locator('.tree-asleep').count() === 0)
  await riche.ctx.close()

  for (const vp of [{ width: 1280, height: 900 }, { width: 375, height: 740 }]) {
    const { ctx, page, erreurs } = await ouvrir(nav, SAVE({
      gloire: 1500, treeNodes: TREE.map(n => n.id), serment: { id: 'pelerin', cible: 15 },
    }), vp)
    await bouton(page).click()
    await page.waitForTimeout(900)
    ck(`${vp.width} : l Arbre dit qu il dort`, await page.locator('.tree-asleep').count() === 1 && await page.isVisible('.tree-asleep'))
    if (vp.width === 1280) {
      const prix = await page.locator('.tree-node-price').evaluateAll(els => els.map(e => ({
        px: e.getScreenCTM().a * parseFloat(getComputedStyle(e).fontSize), t: e.textContent.trim(),
      })))
      ck('arbre complet : les prix font au moins 11 px', prix.length > 0 && prix.every(p => p.px >= 11), prix.map(p => p.px.toFixed(1)).join(', '))
      ck('aucun « ∞ 0 »', prix.every(p => !/∞\s*0$/.test(p.t)), prix.map(p => p.t).join(' / '))
    }
    ck(`${vp.width} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }
}

titre('11. Le Grand Coffre : touche au pouce, achete, et le sac passe a 90 places')
for (const [vp, taille] of [[{ ...TELEPHONE, hasTouch: true, isMobile: true }, 375], [BUREAU, 1280]]) {
  const { ctx, page, erreurs } = await ouvrir(nav, SAVE({
    treeNodes: ['racine', 'intendant'], gloire: 750, autoRecruitOn: false, inventory: [relique(1, 'lame_rouillee', 'rare')], nextReliqueUid: 2,
  }), vp)
  await page.locator('.header-btn', { hasText: '🌳' }).click()
  await page.waitForTimeout(600)
  if (taille === 375) await page.locator('.tab', { hasText: 'Tronc' }).click()
  await page.locator('[data-node="grand-coffre"]').click()
  ck(`${taille} : la fiche du Grand Coffre dit ce qu il fait`, (await page.textContent('.tree-detail')).includes('Le sac tient 90 reliques'))
  const image = await page.locator('[data-node="grand-coffre"]').locator('img, image').first().evaluate(el => {
    const url = el.getAttribute('src') ?? el.getAttribute('href')
    return fetch(url).then(r => r.ok && url.includes('noeud_grand_coffre'))
  })
  ck(`${taille} : le Grand Coffre porte son image`, image === true)
  if (taille === 375) {
    const cote = await page.locator('[data-node="grand-coffre"]').boundingBox()
    ck(`${taille} : le noeud fait au moins 44 px`, cote.width >= 44 && cote.height >= 44, JSON.stringify(cote))
  }
  await photo(page, `coffre-offert-${taille}`)
  await page.locator(taille === 375 ? '.buy' : '.tree-detail .primary').click()
  ck(`${taille} : le Grand Coffre est acquis`, await jusqua(page, async () => (await save(page)).treeNodes.includes('grand-coffre')))
  await page.waitForTimeout(500)
  await photo(page, `coffre-acquis-${taille}`)
  ck(`${taille} : pas de debordement`, !(await deborde(page)))
  await page.keyboard.press('Escape')
  await page.locator('.bag-open').click()
  ck(`${taille} : le sac annonce 90 places`, await jusqua(page, async () => (await page.locator('.bag-places').textContent()).trim() === '1 / 90 places'))
  await page.waitForTimeout(600)
  await photo(page, `coffre-sac-${taille}`)
  ck(`${taille} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

await nav.close()
bilan()
