import { chromium, ouvrir, ck, titre, bilan, jusqua, save, SAVE } from './_socle.mjs'
import { zoneAt } from '../../src/lib/content.js'
import { formatNumber } from '../../src/lib/format.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const zone = zoneAt(1, 'croisade', 1)
const mob = zone.mobs[2]
const blesse = (o = {}) => SAVE({
  gold: 0,
  counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 },
  wave: 3, mobIdx: 2, enemyName: mob.name,
  ...o,
})
const lire = (page) => page.evaluate(() => ({
  nom: document.querySelector('.enemy-name')?.textContent.trim(),
  pv: document.querySelector('.hp-label > span:last-child > span')?.textContent,
  usure: document.querySelector('.foe-look')?.dataset.wear,
}))

titre('1. Un ennemi blesse le reste apres chargement')
for (const [part, usure] of [[0.9, '0'], [0.7, '1'], [0.4, '2'], [0.2, '3']]) {
  const pv = Math.floor(mob.hpMax * part)
  const { ctx, page, erreurs } = await ouvrir(nav, blesse({ enemyHp: pv }))
  const vu = await lire(page)
  ck(`${part} : meme ennemi`, vu.nom === mob.name, vu.nom)
  ck(`${part} : PV conserves`, vu.pv === formatNumber(pv), `${vu.pv} / ${formatNumber(pv)}`)
  ck(`${part} : usure ${usure}`, vu.usure === usure, vu.usure)
  ck(`${part} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/vague-${usure}.png` })
  await ctx.close()
}

titre('2. Une valeur corrompue repart a pleins PV')
for (const enemyHp of [-4, 0, mob.hpMax * 10, 'abc', null]) {
  const { ctx, page, erreurs } = await ouvrir(nav, blesse({ enemyHp }))
  const vu = await lire(page)
  const attendu = zone.mobs.find(m => m.name === vu.nom)
  ck(`${enemyHp} : pleins PV`, !!attendu && vu.pv === formatNumber(attendu.hpMax), `${vu.nom} ${vu.pv}`)
  ck(`${enemyHp} : aucune usure`, vu.usure === '0', vu.usure)
  ck(`${enemyHp} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('3. Un coup porte est ecrit par la sauvegarde automatique')
{
  const { ctx, page } = await ouvrir(nav, blesse({ enemyHp: mob.hpMax }))
  await page.locator('.enemy-sprite').click({ force: true })
  ck('les PV entames sont sauvegardes', await jusqua(page, async () => (await save(page)).enemyHp < mob.hpMax))
  await ctx.close()
}

await nav.close()
bilan()
