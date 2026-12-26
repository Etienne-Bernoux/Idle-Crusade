// Sonde : le son part-il vraiment ?
//
// La preuve retenue n'est pas « un bouton son existe » mais le nombre de sources
// Web Audio réellement créées (oscillateurs de synthèse et échantillons) —
// c'est objectif, et ça ne ment pas.
import { chromium, URL_JEU, ck, titre, bilan, SAVE, jusqua } from './_socle.mjs'

// Zéro troupe : sinon l'armée tue entre deux clics, et ceux qui tombent
// pendant un respawn sont ignorés — on compterait moins de sons que de clics
// sans que le jeu ait tort.
const save = (o = {}) => SAVE({ soundOn: true, volume: 0.5, counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0 }, ...o })
const b=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required']})
async function boot(st,vp={width:1280,height:900},{bloque=false}={}){
  const ctx=await b.newContext({viewport:vp,serviceWorkers:'block'})
  await ctx.addInitScript(([k,v])=>localStorage.setItem(k,v),['croisade.save',JSON.stringify(st)])
  const demandes=[]
  await ctx.route('**/*.m4a', r=>{ demandes.push(r.request().url()); return bloque ? r.abort() : r.continue() })
  const p=await ctx.newPage();const e=[]
  p.on('pageerror',x=>e.push(String(x)))
  p.on('console',m=>{if(m.type()==='error'&&!(bloque&&m.text().includes('Failed to load resource'))&&!(m.location()?.url??'').endsWith('/favicon.ico'))e.push(m.text())})
  // On espionne Web Audio : compter les sources créées est la seule preuve
  // objective qu'un son part réellement.
  await p.addInitScript(() => {
    window.__osc = 0
    window.__echantillons = []
    window.__decodes = 0
    const O = window.AudioContext || window.webkitAudioContext
    if (!O) return
    const orig = O.prototype.createOscillator
    O.prototype.createOscillator = function () { window.__osc++; return orig.call(this) }
    const source = O.prototype.createBufferSource
    O.prototype.createBufferSource = function () {
      const noeud = source.call(this)
      const start = noeud.start.bind(noeud)
      noeud.start = (...a) => { window.__echantillons.push(noeud.buffer?.duration ?? 0); start(...a) }
      return noeud
    }
    const decoder = O.prototype.decodeAudioData
    O.prototype.decodeAudioData = function (octets, ok, ko) {
      return decoder.call(this, octets, (t) => { window.__decodes++; ok?.(t) }, ko)
    }
  })
  await p.goto(URL_JEU,{waitUntil:'domcontentloaded'});await p.waitForSelector('.game')
  await p.waitForTimeout(500)
  return {ctx,p,e,demandes}
}
const osc=p=>p.evaluate(()=>(window.__osc??0)+(window.__echantillons?.length??0))
const audio=p=>p.evaluate(()=>({osc:window.__osc,echantillons:window.__echantillons,decodes:window.__decodes}))
const frapper=async(p,n)=>{ for(let i=0;i<n;i++){ await p.click('.enemy-sprite',{force:true}); await p.waitForTimeout(90) } }

titre('1. Frapper produit un son')
{
  const {ctx,p,e}=await boot(save())
  const avant=await osc(p)
  for(let i=0;i<5;i++){ await p.click('.enemy-sprite',{force:true}); await p.waitForTimeout(90) }
  const apres=await osc(p)
  ck('des sources sonores sont créées', apres>avant, `${avant} → ${apres}`)
  ck('un son par clic environ', apres-avant>=5, `${apres-avant} sons pour 5 clics`)
  ck('aucune erreur console', e.length===0, e.slice(0,2).join(' | '))
  await ctx.close()
}
titre('2. Couper le son coupe vraiment')
{
  const {ctx,p,e}=await boot(save({soundOn:false}))
  const avant=await osc(p)
  for(let i=0;i<5;i++){ await p.click('.enemy-sprite',{force:true}); await p.waitForTimeout(90) }
  ck('aucun son quand c est coupé', (await osc(p))===avant, `${avant} → ${await osc(p)}`)
  ck('aucune erreur console', e.length===0, e.slice(0,2).join(' | '))
  await ctx.close()
}
titre('3. Volume à zéro = silence')
{
  const {ctx,p}=await boot(save({volume:0}))
  const avant=await osc(p)
  for(let i=0;i<4;i++){ await p.click('.enemy-sprite',{force:true}); await p.waitForTimeout(90) }
  ck('silence à volume nul', (await osc(p))===avant)
  await ctx.close()
}
titre('4. Les réglages existent, s entendent, et persistent')
{
  const {ctx,p,e}=await boot(save())
  await p.click('.header-btn:has-text("Réglages")')
  await p.waitForSelector('.settings-ligne',{timeout:3000})
  ck('un interrupteur de son', await p.isVisible('.settings-ligne input[type=checkbox]'))
  ck('un curseur de volume', await p.isVisible('.settings-ligne input[type=range]'))
  const avant=await osc(p)
  await p.fill('.settings-ligne input[type=range]','0.3')
  await p.waitForTimeout(300)
  ck('régler donne un aperçu sonore', (await osc(p))>avant)
  await p.uncheck('.settings-ligne input[type=checkbox]')
  await p.waitForTimeout(400)
  const st=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('croisade.son'));return {on:s?.soundOn,v:s?.volume}})
  ck('le réglage est persisté', st.on===false && Math.abs(st.v-0.3)<0.01, JSON.stringify(st))
  const curseur=await p.evaluate(()=>document.querySelector('.settings-ligne input[type=range]').getBoundingClientRect().height)
  ck('le curseur offre une cible de 44 px', curseur>=44, `${curseur}`)
  await Promise.all([p.waitForNavigation(), p.click('.partie:has-text("Partie 2")')])
  await p.waitForSelector('.game')
  await p.click('.header-btn:has-text("Réglages")')
  await p.waitForSelector('.settings-ligne')
  ck('le son reste coupé dans la partie 2', !(await p.isChecked('.settings-ligne input[type=checkbox]'))
    && (await p.inputValue('.settings-ligne input[type=range]'))==='0.3')
  ck('le curseur se grise quand le son est coupé', await p.isVisible('.settings-ligne.muet'))
  ck('aucune erreur console', e.length===0, e.slice(0,2).join(' | '))
  await ctx.close()
}
titre('5. Mobile')
{
  const m=await boot(save(),{width:375,height:780})
  await m.p.click('.header-btn:has-text("Réglages")')
  await m.p.waitForSelector('.settings-ligne',{timeout:3000}); await m.p.waitForTimeout(200)
  const v=await m.p.evaluate(()=>({s:document.documentElement.scrollWidth,i:window.innerWidth}))
  ck('375 px : zéro débordement', v.s<=v.i, `${v.s} ≤ ${v.i}`)
  const petit=await m.p.evaluate(()=>[...document.querySelectorAll('.settings-ligne')]
    .filter(e=>e.getBoundingClientRect().height<38).length)
  ck('les réglages restent tapables', petit===0, `${petit} trop petits`)
  await m.ctx.close()
}
titre('6. Les échantillons sont chargés, décodés et joués')
{
  const {ctx,p,e,demandes}=await boot(save())
  await frapper(p,1)
  const tous=await jusqua(p, async()=>(await audio(p)).decodes===13, {pas:100})
  ck('les 13 fichiers sont demandés', demandes.length===13, `${demandes.length}`)
  ck('les 13 fichiers sont décodés', tous, `${(await audio(p)).decodes}`)
  const avant=await audio(p)
  await frapper(p,5)
  const apres=await audio(p)
  const joues=apres.echantillons.slice(avant.echantillons.length)
  ck('les frappes jouent des échantillons', joues.length>=5, `${joues.length} pour 5 clics`)
  ck('la frappe jouée reste très courte', joues.some(d=>d>0.1&&d<0.25), joues.map(d=>d.toFixed(3)).join(' '))
  ck('plus aucune synthèse', apres.osc===avant.osc, `${avant.osc} → ${apres.osc}`)
  ck('aucune erreur console', e.length===0, e.slice(0,2).join(' | '))
  await ctx.close()
}
titre('7. Fichiers bloqués : la synthèse prend le relais')
{
  const {ctx,p,e,demandes}=await boot(save(),undefined,{bloque:true})
  await frapper(p,1)
  await jusqua(p, async()=>demandes.length===13, {pas:100})
  await p.waitForTimeout(300)
  const avant=await audio(p)
  await frapper(p,5)
  const apres=await audio(p)
  ck('les fichiers ont été demandés puis bloqués', demandes.length===13, `${demandes.length}`)
  ck('aucun échantillon décodé ni joué', apres.decodes===0&&apres.echantillons.length===0)
  ck('la synthèse joue toujours', apres.osc-avant.osc>=5, `${apres.osc-avant.osc} pour 5 clics`)
  ck('aucune erreur console', e.length===0, e.slice(0,2).join(' | '))
  await ctx.close()
}
await b.close()
bilan()
