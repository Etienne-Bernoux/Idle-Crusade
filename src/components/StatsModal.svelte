<script>
  import { fade } from 'svelte/transition'
  import { formatNumber, formatMult, formatExact, formatFactor } from '../lib/format.js'
  import { BASE_CRIT_CHANCE, BASE_CRIT_MULT, ENEMY_TYPES, armorMult, critOverflow, perSecond } from '../lib/combat.js'
  import { FERVOR_FACTORS, damageChain, factorList, hitPreview, product, troopFactors } from '../lib/factors.js'
  import { ACTIVES } from '../lib/actives.js'
  import { ROLES, roleName, roleValue, techniqueLine } from '../lib/roles.js'
  import { ELANS } from '../lib/elan.js'
  import { rankOf } from '../lib/upgrades.js'
  import { TREE } from '../lib/tree.js'
  import { PANTHEON } from '../lib/legende.js'
  import { TELEGRAPHS } from '../lib/boss.js'
  import { VOEUX } from '../lib/voeux.js'
  import { SERMENTS } from '../lib/serments.js'
  import { VOIES } from '../lib/route.js'
  import { BIOMES } from '../lib/biomes.js'
  import { RARITIES, effectLabel, sumEffects } from '../lib/reliques.js'
  import { gloireGain } from '../lib/prestige.js'

  export let stats
  export let onClose = () => {}

  const NNBSP = '\u202f'

  function onKeydown(event) {
    if (event.key === 'Escape') onClose()
  }

  const seconds = ms => `${formatNumber(Math.ceil(ms / 1000))} s`
  const percent = value => `${formatExact(value)}${NNBSP}%`
  const times = mult => `×${formatFactor(mult)}`

  function duration(total) {
    if (!Number.isFinite(total)) return '∞'
    if (total < 60) return `${formatNumber(Math.ceil(total))} s`
    if (total < 3600) return `${formatNumber(total / 60)} min ${formatNumber(Math.ceil(total) % 60)} s`
    return `${formatNumber(total / 3600)} h ${formatNumber((total % 3600) / 60)} min`
  }

  function nodes(s, key) {
    return TREE.filter(n => s.treeNodes.includes(n.id) && n.effect[key]).map(n => n.name)
  }

  function treeSource(s, ...keys) {
    const names = keys.flatMap(k => nodes(s, k))
    if (!names.length) return 'Branches de l\'Arbre'
    return names.length > 3 ? `${names.slice(0, 3).join(', ')} et ${names.length - 3} autres` : names.join(', ')
  }

  function skillSource(s, key) {
    if (s.muet) return `${VOEUX.silence.name} : compétences permanentes, affaiblies`
    return ACTIVES.filter(a => s.activeState[a.id]?.active && a.effect[key])
      .map(a => `${a.name}, encore ${seconds(s.activeLeft[a.id] ?? 0)}`).join(' · ')
  }

  function curseSource(s, key) {
    return s.bossMissed.filter(id => TELEGRAPHS[id]?.malus?.[key] != null).map(id => `${TELEGRAPHS[id].name} du boss`).join(', ')
  }

  function pantheonSource(s, effect) {
    return PANTHEON.filter(v => v.effect === effect).map(v => `${v.name} (niveau ${formatNumber(s.pantheon[v.id] ?? 0)})`).join(', ')
  }

  const currentRole = (s, id) => roleName(id, rankOf(s.troopUpgrades, id))

  function rolesSource(s) {
    return Object.entries(ROLES)
      .filter(([, r]) => r.effect === 'armyDmgPct')
      .map(([id]) => ({ id, value: roleValue(id, s.alignes[id], s.roleMults[id]) }))
      .filter(x => x.value > 0)
      .map(x => `${currentRole(s, x.id)} +${percent(x.value)}`).join(' · ')
  }

  function relicSource(s, type) {
    const names = [...new Set(s.relicEffects
      .filter(e => e.type === type && (!e.contre || e.contre === s.enemy.type || (e.contre === 'boss' && s.isBoss)))
      .map(e => s.relics[e.defId]?.name).filter(Boolean))]
    return names.join(', ')
  }

  const road = s => VOIES[s.voie]?.nom ?? 'Route'
  const biomeName = s => BIOMES.find(b => b.id === s.biome)?.name ?? 'Biome'
  const vowName = s => SERMENTS[s.serment?.id]?.name ?? VOEUX[s.voeu]?.name ?? 'Vœu'

  const SOURCES = {
    skills: s => ['📯', 'Compétence', skillSource(s, 'dmgMult')],
    tree: s => ['🌳', 'Arbre de Gloire', treeSource(s, 'dmgPct', 'dmgMult')],
    pantheon: s => ['🏛️', 'Panthéon', pantheonSource(s, 'dmgMult')],
    achievements: s => ['🏅', 'Succès', `${formatNumber(s.achievements.length)} obtenus`],
    roles: s => ['⚔️', 'Rôle des troupes', rolesSource(s)],
    relics: s => ['💎', 'Reliques portées', relicSource(s, 'dmg')],
    halo: s => ['💠', 'Halo des reliques', treeSource(s, 'haloPct')],
    banner: s => ['🚩', 'Zones franchies', `${treeSource(s, 'bannerPct')}, ${formatNumber(s.zonesCleared)} zones`],
    rage: s => ['👹', 'Acharnement', 'L\'ennemi tient bon'],
    blaze: s => ['☄️', 'Embrasement', 'Deux compétences en même temps'],
    surge: s => [ELANS[s.elan?.id]?.sprite ?? '✨', ELANS[s.elan?.id]?.nom ?? 'Visiteur', `Encore ${seconds((s.elan?.ticks ?? 0) * s.tickMs)}`],
    volley: s => ['🏹', 'Volée du Pas de tir', `Encore ${seconds(s.tir.ticks * s.tickMs)}`],
    curse: s => ['🔻', 'Annonce ratée', curseSource(s, 'dmgTakenMult')],
    appetit: s => ['🐲', 'Appétit du Dragon', `${formatNumber(s.dragonBoss)} boss avalés`],
    dragon: s => ['🐉', 'Dragon', 'Ses coups s\'ajoutent à ceux de l\'armée'],
    breach: s => ['💥', 'Faille du boss', `Encore ${seconds(s.breachTicksLeft * s.tickMs)}`],
    armor: s => ['🛡️', 'Armure de l\'ennemi', `Elle retient ${percent(Math.round(100 * (1 - armorMult(s.headerArgs.armorPct, s.headerArgs.ignoreArmor, s.headerArgs.armorPen))))} des coups normaux`],
    crits: s => ['💥', 'Coups critiques, en moyenne', `${percent(critOverflow(s.critChance, s.critMult).chance)} de chances`],
  }

  const GOLD_SOURCES = {
    road: s => ['🛣️', 'Route choisie', road(s)],
    vow: s => ['🕊️', 'Vœu ou Serment', vowName(s)],
    curse: s => ['🔻', 'Annonce ratée', curseSource(s, 'goldMult')],
    relics: s => ['💎', 'Reliques portées', relicSource(s, 'gold')],
    tree: s => ['🌳', 'Arbre de Gloire', treeSource(s, 'goldPct', 'goldMult')],
    pantheon: s => ['🏛️', 'Panthéon', pantheonSource(s, 'goldMult')],
    achievements: s => ['🏅', 'Succès', `${formatNumber(s.achievements.length)} obtenus`],
    biomeReward: s => ['🌍', 'Butin du biome', biomeName(s)],
    biomeRule: s => ['📜', 'Règle du biome', biomeName(s)],
    skills: s => ['📯', 'Compétence', skillSource(s, 'goldMult')],
    surge: s => [ELANS[s.elan?.id]?.sprite ?? '✨', ELANS[s.elan?.id]?.nom ?? 'Visiteur', `Encore ${seconds((s.elan?.ticks ?? 0) * s.tickMs)}`],
    golden: s => ['✨', 'Ennemi en or', treeSource(s, 'goldenMult')],
    boss: s => ['👑', 'Boss', treeSource(s, 'bossGoldMult')],
  }

  const GLORY_SOURCES = {
    tree: s => ['🌳', 'Arbre de Gloire', treeSource(s, 'gloirePct', 'gloireMult')],
    pantheon: s => ['🏛️', 'Panthéon', pantheonSource(s, 'gloireMult')],
    achievements: s => ['🏅', 'Succès', `${formatNumber(s.achievements.length)} obtenus`],
    vow: s => ['🕊️', 'Vœu ou Serment', vowName(s)],
    march: s => ['🩸', 'Marche forcée', 'Zones franchies en marche forcée'],
    feats: s => ['🎖️', 'Boss vaincus', treeSource(s, 'featPct')],
    biomeReward: s => ['🌍', 'Butin du biome', biomeName(s)],
    biomeRule: s => ['📜', 'Règle du biome', biomeName(s)],
  }

  function describe(sources, s, factor) {
    const [icon, name, detail] = sources[factor.id](s)
    return { ...factor, icon, name, detail }
  }

  const TROOP_FACTOR_NAMES = {
    milestones: ['🎖️', 'Paliers'],
    companions: ['🤝', 'Compagnonnage'],
    affinity: ['🎯', 'Point faible'],
    training: ['⚒', 'Entraînement'],
  }

  function troopRows(s) {
    const rows = s.order.filter(id => s.alignes[id] > 0).map(id => {
      const factors = troopFactors(id, s.counts, s.troopUpgrades, s.compagnonnages, s.enemy.type)
      return {
        id,
        troop: s.troops[id],
        count: s.alignes[id],
        unit: perSecond(s.troops[id].dps, s.tickMs),
        factors: factors.filter(f => f.mult !== 1).map(f => ({
          ...f,
          icon: TROOP_FACTOR_NAMES[f.id][0],
          name: f.id !== 'affinity' ? TROOP_FACTOR_NAMES[f.id][1] : `${f.mult > 1 ? 'Fort' : 'Faible'} contre ${ENEMY_TYPES[s.enemy.type].name}`,
        })),
        total: perSecond(s.troops[id].dps * s.alignes[id] * product(factors), s.tickMs),
      }
    })
    const max = Math.max(...rows.map(r => r.total), 1)
    return rows.map(r => ({ ...r, share: 100 * r.total / max }))
  }

  $: s = stats
  $: tickSeconds = formatExact(s.tickMs / 1000)
  $: troops = troopRows(s)
  $: techniqueRows = s.order.filter(id => s.alignes[id] > 0 && rankOf(s.troopUpgrades, id))
    .map(id => ({ id, icon: ROLES[id].sprite, name: currentRole(s, id), effect: techniqueLine(id, rankOf(s.troopUpgrades, id)) }))
  $: chain = damageChain(s.headerArgs, s.armyChain, s.surge)
  $: steps = chain.steps.map(f => describe(SOURCES, s, f))
  $: weight = f => Math.min(100, Math.max(6, 100 * Math.abs(Math.log(f.mult || 0.01)) / Math.log(4)))
  $: army = hitPreview({ ...s.headerArgs, globalMult: s.headerArgs.globalMult * s.surge })
  $: strike = hitPreview(s.strikeArgs)
  $: [enRythme, parfait] = s.rythmeArgs.map(hitPreview)
  $: strikeSteps = s.armyChain
    .filter(f => ['skills', 'tree', 'pantheon', 'achievements', 'roles', 'relics', 'curse', 'breach'].includes(f.id) && f.mult !== 1)
    .map(f => describe(SOURCES, s, f))
  $: strikeArmor = armorMult(s.strikeArgs.armorPct, s.strikeArgs.ignoreArmor, s.strikeArgs.armorPen)
  $: critSources = [
    { icon: '⚔️', name: 'Chance de départ', value: `${percent(BASE_CRIT_CHANCE)}` },
    { icon: '💎', name: 'Reliques portées', value: sum(s.relicEffects.filter(e => e.type === 'crit').map(e => e.pct), 'pts') },
    { icon: '📯', name: 'Compétence', value: sum([s.activeFx.critBonus], 'pts') },
    { icon: '🌾', name: currentRole(s, 'paysan'), value: sum([s.roleFx.critChance], 'pts') },
    { icon: '🌳', name: 'Arbre de Gloire', value: sum([s.meta.critChanceBonus], 'pts') },
    { icon: '🥁', name: 'La Transe du Tambour', value: sum([s.cadenceCrit], 'pts') },
  ].filter(x => x.value)
  $: critPower = [
    { icon: '⚔️', name: 'Puissance de départ', value: times(BASE_CRIT_MULT) },
    { icon: '🛡️', name: currentRole(s, 'champion'), value: bonus(s.roleFx.critMultBonus) },
    { icon: '🌳', name: 'Arbre de Gloire', value: bonus(s.meta.critMultBonus) },
    { icon: '🔻', name: curseSource(s, 'critMult') || 'Annonce ratée', value: s.bossFx.critMult !== 1 ? times(s.bossFx.critMult) : '' },
    { icon: '✨', name: 'Chance au-delà de 100 %', value: bonus(critOverflow(s.critChance, s.critMult).mult - Math.max(1, s.critMult)) },
  ].filter(x => x.value)

  const sum = (values, unit) => {
    const total = values.reduce((a, b) => a + b, 0)
    return total ? `+${formatExact(total)} ${unit}` : ''
  }
  const bonus = value => (value > 0.0001 ? `+${formatExact(value)}` : '')

  $: baseArmor = s.enemy.armor ?? 0
  $: finalArmor = Math.round(100 * (1 - armorMult(s.headerArgs.armorPct, s.headerArgs.ignoreArmor, s.headerArgs.armorPen)))

  $: goldSteps = [
    ...s.goldChain.filter(f => f.mult !== 1),
    ...factorList(FERVOR_FACTORS, Object.fromEntries(s.fervorChain.map(f => [f.id, f.mult]))).filter(f => f.mult !== 1),
  ].map(f => describe(GOLD_SOURCES, s, f))
  $: glorySteps = s.gloryChain.filter(f => f.mult !== 1).map(f => describe(GLORY_SOURCES, s, f))

  $: rarityTotal = Object.values(s.dropWeights).reduce((a, b) => a + b, 0)
  $: wornEffects = sumEffects(s.relicEffects)
  $: enemyDamage = chain.total > 0 ? perSecond(chain.total, s.tickMs) : 0
  $: family = ENEMY_TYPES[s.enemy.type]

  $: skills = ACTIVES.filter(a => a.requiresMeta ? s.meta.activesUnlocked.includes(a.requiresMeta) && s.zonesUnlocked >= a.unlockZone : s.zonesUnlocked >= a.unlockZone).map(a => ({
    ...a,
    running: !!s.activeState[a.id]?.active,
    left: s.activeLeft[a.id] ?? 0,
    wait: s.cooldownLeft[a.id] ?? 0,
    timing: s.activeTiming[a.id],
  }))

  $: records = [
    ['🗡️', 'Ennemis vaincus', s.records.wavesTotal],
    ['👑', 'Boss vaincus', s.records.bossKills],
    ['💥', 'Coups critiques', s.records.critCount],
    ['📯', 'Compétences lancées', s.records.activesCast],
    ['🏆', 'Croisades', s.records.prestigeCount],
    ['🌟', 'Entrées en Légende', s.records.legendeCount],
    ['🗺️', 'Zone la plus lointaine', s.records.deepestEver],
    ['🪙', 'Or gagné en tout', s.records.goldTotal],
    ['💎', 'Reliques trouvées', s.records.relicsFound],
    ['✨', 'Reliques légendaires', s.records.legendaryFound],
    ['🔨', 'Forges', s.records.forgeCount],
    ['⚗️', 'Fusions', s.records.fuseCount],
    ['🏅', 'Succès', s.records.achievements],
  ]
</script>

<svelte:window on:keydown={onKeydown} />

<div class="modal-backdrop" transition:fade={{ duration: 200 }}>
  <div class="modal wide stats-modal" role="dialog" aria-label="Statistiques">
    <div class="stats-head">
      <div class="modal-title display">📊 Statistiques</div>
      <button class="stats-close" on:click={onClose} aria-label="Fermer les statistiques">✕</button>
    </div>

    <div class="stats-body">
      <section data-stats="damage">
        <h3 class="display">⚔️ Dégâts de ton armée</h3>
        {#if chain.total > 0}
          <div class="big"><span class="big-value" data-stats="dps">{formatMult(enemyDamage)}</span> <span class="big-unit">dégâts/s</span></div>

          <h4>Tes troupes</h4>
          <ul class="rows">
            {#each troops as t (t.id)}
              <li class="row" data-troop={t.id}>
                <span class="row-icon">
                  <img src={t.troop.spriteUrl} alt="" />
                </span>
                <span class="row-main">
                  <span class="row-name">{t.troop.name} : {formatNumber(t.count)} × {formatMult(t.unit)}</span>
                  {#if t.factors.length}
                    <span class="chips">
                      {#each t.factors as f (f.id)}
                        <span class="chip" class:bad={f.mult < 1}>{f.icon} {f.name} {times(f.mult)}</span>
                      {/each}
                    </span>
                  {/if}
                  <span class="bar"><span style:width="{t.share}%"></span></span>
                </span>
                <span class="row-value">{formatMult(t.total)}</span>
              </li>
            {/each}
            {#if s.headerArgs.heroDps}
              <li class="row" data-troop="dragon">
                <span class="row-icon">🐉</span>
                <span class="row-main"><span class="row-name">Dragon</span></span>
                <span class="row-value">{formatMult(perSecond(s.headerArgs.heroDps, s.tickMs))}</span>
              </li>
            {/if}
          </ul>
          <div class="subtotal"><span>Force des troupes</span><strong>{formatMult(perSecond(chain.raw, s.tickMs))}</strong></div>

          {#if steps.length}
            <h4>Puis chaque bonus s'applique</h4>
            <ul class="rows">
              {#each steps as f (f.id)}
                <li class="row" data-factor={f.id}>
                  <span class="row-icon">{f.icon}</span>
                  <span class="row-main">
                    <span class="row-name">{f.name}</span>
                    {#if f.detail}<span class="row-detail">{f.detail}</span>{/if}
                    <span class="bar" class:bad={f.mult < 1}><span style:width="{weight(f)}%"></span></span>
                  </span>
                  <span class="row-value">
                    <strong class:bad={f.mult < 1}>{times(f.mult)}</strong>
                    <small>= {formatMult(perSecond(f.total, s.tickMs))}</small>
                  </span>
                </li>
              {/each}
            </ul>
          {/if}
          <div class="subtotal final"><span>Résultat</span><strong>{formatMult(enemyDamage)} dégâts/s</strong></div>
          <p class="note">L'armée frappe une fois toutes les {tickSeconds} s :
            <span data-stats="army-hit">{formatNumber(army.normal)}</span> par coup,
            <span data-stats="army-crit">{formatNumber(army.crit)}</span> si le coup est critique.</p>
          {#if s.meta.chargeBonus}
            <p class="note">🐎 {treeSource(s, 'chargeBonus')} : dans {seconds(s.chargeWait * s.tickMs)}, un coup frappe {times(1 + s.meta.chargeBonus)} plus fort. Ce coup-là n'est pas compté dans les dégâts/s.</p>
          {/if}
          {#each techniqueRows as t (t.id)}
            <p class="note" data-stats="technique">{t.icon} {t.name} : {t.effect}. En plus des dégâts/s affichés.</p>
          {/each}
        {:else}
          <p class="note">Aucune troupe pour l'instant : recrute ton premier paysan et le calcul apparaîtra ici.</p>
        {/if}
      </section>

      <section data-stats="strike">
        <h3 class="display">👆 Ton bouton Frapper</h3>
        <div class="big"><span class="big-value" data-stats="strike-hit">{formatNumber(strike.normal)}</span> <span class="big-unit">dégâts par clic, hors du rythme</span></div>
        <ul class="rows">
          <li class="row">
            <span class="row-icon">👆</span>
            <span class="row-main"><span class="row-name">Frappe de niveau {formatNumber(s.frappeNiveau)}</span></span>
            <span class="row-value">{formatMult(s.strikeBase)}</span>
          </li>
          {#each strikeSteps as f (f.id)}
            <li class="row">
              <span class="row-icon">{f.icon}</span>
              <span class="row-main"><span class="row-name">{f.name}</span>{#if f.detail}<span class="row-detail">{f.detail}</span>{/if}</span>
              <span class="row-value"><strong class:bad={f.mult < 1}>{times(f.mult)}</strong></span>
            </li>
          {/each}
          {#if strikeArmor !== 1}
            <li class="row">
              <span class="row-icon">🛡️</span>
              <span class="row-main"><span class="row-name">Armure de l'ennemi</span></span>
              <span class="row-value"><strong class="bad">{times(strikeArmor)}</strong></span>
            </li>
          {/if}
        </ul>
        <p class="note">Hors du rythme, la Frappe ne profite ni des visiteurs, ni du Halo, ni des zones franchies, ni des points forts des troupes.</p>
        <h4>🥁 Quand tu frappes en rythme</h4>
        <ul class="pairs">
          <li><span>En rythme, sans cadence</span><strong data-stats="beat-hit">{formatNumber(enRythme.normal)}</strong></li>
          <li><span>Parfait, à pleine cadence</span><strong data-stats="beat-max">{formatNumber(parfait.normal)}</strong></li>
        </ul>
        <p class="note">En rythme, la Frappe compte triple et ajoute jusqu'à {s.armeePart}&#8239;% du coup de ton armée, avec tous ses bonus sauf les visiteurs.</p>
      </section>

      <section data-stats="crit">
        <h3 class="display">💥 Coup critique</h3>
        <div class="tiles">
          <div class="tile"><strong>{percent(strike.chance)}</strong><span>de chances</span></div>
          <div class="tile"><strong>{times(strike.mult)}</strong><span>plus fort</span></div>
          <div class="tile"><strong data-stats="strike-crit">{formatNumber(strike.crit)}</strong><span>Frappe critique</span></div>
        </div>
        <p class="note">Un coup critique ignore complètement l'armure de l'ennemi.</p>
        <h4>D'où vient la chance</h4>
        <ul class="pairs">
          {#each critSources as c (c.name)}<li><span>{c.icon} {c.name}</span><strong>{c.value}</strong></li>{/each}
        </ul>
        <h4>D'où vient la force</h4>
        <ul class="pairs">
          {#each critPower as c (c.name)}<li><span>{c.icon} {c.name}</span><strong>{c.value}</strong></li>{/each}
        </ul>
      </section>

      <section data-stats="armor">
        <h3 class="display">🛡️ Armure de l'ennemi</h3>
        <div class="big"><span class="big-value">{percent(finalArmor)}</span> <span class="big-unit">des coups normaux sont bloqués</span></div>
        <ul class="pairs">
          <li><span>🛡️ Armure de {s.enemy.name}</span><strong>{percent(baseArmor)}</strong></li>
          {#if s.bossFx.armorPts}<li><span>🔻 {curseSource(s, 'armorPts')}</span><strong>+{formatExact(s.bossFx.armorPts)} pts</strong></li>{/if}
          {#if s.activeFx.armorCut}<li><span>📯 Compétence</span><strong>−{percent(100 * s.activeFx.armorCut)}</strong></li>{/if}
          {#if s.activeFx.ignoreArmor}<li><span>🗡️ {skillSource(s, 'ignoreArmor')}</span><strong>armure ignorée</strong></li>{/if}
          {#if s.roleFx.armorPen}<li><span>🐎 {currentRole(s, 'chevalier')} (chevaliers)</span><strong>perce {formatExact(s.roleFx.armorPen)} pts</strong></li>{/if}
        </ul>
      </section>

      <section data-stats="gold">
        <h3 class="display">🪙 Or</h3>
        <div class="tiles">
          <div class="tile"><strong data-stats="gold-kill">{formatNumber(s.killGold)}</strong><span>pour cet ennemi</span></div>
          <div class="tile"><strong>{formatMult(s.revenue)}</strong><span>or/s en moyenne</span></div>
        </div>
        <ul class="rows">
          <li class="row">
            <span class="row-icon">👹</span>
            <span class="row-main"><span class="row-name">Valeur de {s.enemy.name}</span></span>
            <span class="row-value">{formatNumber(s.enemy.gold)}</span>
          </li>
          {#each goldSteps as f (f.id)}
            <li class="row">
              <span class="row-icon">{f.icon}</span>
              <span class="row-main"><span class="row-name">{f.name}</span>{#if f.detail}<span class="row-detail">{f.detail}</span>{/if}</span>
              <span class="row-value"><strong class:bad={f.mult < 1}>{times(f.mult)}</strong></span>
            </li>
          {/each}
        </ul>
        <p class="note">La moyenne par seconde compte les ennemis de la zone, sans tes compétences ni tes clics.</p>
      </section>

      <section data-stats="glory">
        <h3 class="display">🏆 Gloire</h3>
        <div class="tiles">
          <div class="tile"><strong>{formatNumber(s.gloire)}</strong><span>en réserve</span></div>
          <div class="tile"><strong data-stats="glory-pending">{formatNumber(s.pendingGloire)}</strong><span>en attente</span></div>
        </div>
        <ul class="rows">
          <li class="row">
            <span class="row-icon">🚩</span>
            <span class="row-main">
              <span class="row-name">Base</span>
              <span class="row-detail">{formatNumber(s.wavesCleared)} vagues vaincues, {formatNumber(s.zonesCleared)} zones franchies. Plus tu vas loin, plus chaque vague compte.</span>
            </span>
            <span class="row-value">{formatNumber(gloireGain(s.wavesCleared, s.profondeurGloire))}</span>
          </li>
          {#each glorySteps as f (f.id)}
            <li class="row">
              <span class="row-icon">{f.icon}</span>
              <span class="row-main"><span class="row-name">{f.name}</span>{#if f.detail}<span class="row-detail">{f.detail}</span>{/if}</span>
              <span class="row-value"><strong class:bad={f.mult < 1}>{times(f.mult)}</strong></span>
            </li>
          {/each}
        </ul>
        <p class="note">{s.canPrestige ? 'Ta Gloire en attente se touche en partant en Croisade.' : 'La Gloire en attente se touche en partant en Croisade, qui n\'est pas encore ouverte.'}</p>
      </section>

      <section data-stats="relics">
        <h3 class="display">💎 Reliques</h3>
        <div class="tiles">
          <div class="tile"><strong>{formatNumber(s.relicCount)}</strong><span>par boss vaincu</span></div>
          <div class="tile"><strong>{formatNumber(s.inventoryLength)} / {formatNumber(s.inventoryCap)}</strong><span>places prises au sac</span></div>
        </div>
        <ul class="pairs">
          {#each Object.entries(s.dropWeights) as [rarity, weight] (rarity)}
            <li><span style:color={RARITIES[rarity].color}>● {RARITIES[rarity].label}</span><strong>{percent(100 * weight / rarityTotal)}</strong></li>
          {/each}
        </ul>
        {#if s.reliquesDorment}
          <p class="note">{vowName(s)} : tes reliques dorment.</p>
        {:else if wornEffects.length}
          <h4>Ce que portent tes reliques</h4>
          <ul class="pairs">
            {#each wornEffects as e (e.label)}<li><span>💎 Bonus</span><strong>+{formatExact(e.pct)}{e.type === 'crit' ? ' pts de critique' : effectLabel(e).replace('%', `${NNBSP}%`)}</strong></li>{/each}
          </ul>
        {/if}
        {#if s.familles.length}
          <ul class="pairs" data-stats="familles">
            {#each s.familles as f (f.id)}<li><span>{f.emoji} {f.nom}</span><strong>{f.palier === 4 ? 4 : 2} pièces</strong></li>{/each}
          </ul>
        {/if}
      </section>

      <section data-stats="enemy">
        <h3 class="display">👹 Ennemi en face</h3>
        <ul class="pairs">
          <li><span>Nom</span><strong>{s.enemy.name}{s.isBoss ? ' (boss)' : ''}{s.golden ? ' en or' : ''}</strong></li>
          {#if family}<li><span>Famille</span><strong>{family.sprite} {family.name}</strong></li>{/if}
          <li><span>❤️ Points de vie</span><strong>{formatNumber(Math.max(0, Math.ceil(s.enemyHp)))} / {formatNumber(s.enemy.hpMax)}</strong></li>
          <li><span>⏱️ Vaincu en</span><strong data-stats="ttk">{enemyDamage > 0 ? duration(s.enemyHp / enemyDamage) : 'jamais sans troupes'}</strong></li>
        </ul>
      </section>

      <section data-stats="skills">
        <h3 class="display">📯 Compétences</h3>
        {#if skills.length}
          <ul class="rows">
            {#each skills as k (k.id)}
              <li class="row" data-skill={k.id}>
                <span class="row-icon">{k.sprite}</span>
                <span class="row-main">
                  <span class="row-name">{k.name}</span>
                  <span class="row-detail">{k.desc}{k.effect.burstHits ? '' : `, pendant ${seconds(k.timing.durationMs)}`} · recharge {seconds(k.timing.cooldownMs)}</span>
                </span>
                <span class="row-value">
                  {#if s.muet}<strong>permanente</strong>
                  {:else if k.running}<strong class="good">en cours {seconds(k.left)}</strong>
                  {:else if k.wait > 0}<strong>recharge {seconds(k.wait)}</strong>
                  {:else}<strong class="good">prête</strong>{/if}
                </span>
              </li>
            {/each}
          </ul>
        {:else}
          <p class="note">Aucune compétence débloquée.</p>
        {/if}
      </section>

      <section data-stats="records">
        <h3 class="display">📜 Tes exploits</h3>
        <ul class="pairs">
          {#each records as [icon, name, value] (name)}<li><span>{icon} {name}</span><strong>{formatNumber(value)}</strong></li>{/each}
        </ul>
      </section>
    </div>
  </div>
</div>

<style>
  .stats-modal {
    display: flex;
    flex-direction: column;
    padding: 0;
    overflow: hidden;
    text-align: left;
  }
  .stats-head {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.6rem 0.8rem;
    border-bottom: 1px solid var(--leather);
  }
  .stats-head .modal-title { margin: 0; }
  .stats-close {
    flex: none;
    width: 44px;
    height: 44px;
    font-size: 1.2rem;
    color: var(--parchment);
    background: none;
    border: 1px solid var(--gold);
    border-radius: 3px;
    cursor: pointer;
  }
  .stats-body {
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    padding: 0.6rem 0.8rem 1rem;
    overscroll-behavior: contain;
  }
  section {
    margin-bottom: 0.8rem;
    padding: 0.7rem;
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid var(--leather);
    border-radius: 4px;
  }
  h3 { margin: 0 0 0.4rem; font-size: 1.05rem; color: var(--gold); }
  h4 { margin: 0.7rem 0 0.2rem; font-size: 0.85rem; color: var(--parchment-dim); }
  ul { margin: 0; padding: 0; list-style: none; }
  .big { text-align: center; }
  .big-value {
    font-family: 'Cinzel', serif;
    font-size: 2.4rem;
    font-weight: 700;
    color: var(--blood-bright);
    overflow-wrap: anywhere;
  }
  .big-unit { font-size: 0.85rem; color: var(--parchment-dim); }
  .row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.35rem 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  }
  .row-icon { flex: none; width: 1.8rem; font-size: 1.3rem; text-align: center; }
  .row-icon img { width: 1.8rem; height: 1.8rem; object-fit: contain; }
  .row-main { display: flex; flex: 1; flex-direction: column; gap: 0.15rem; min-width: 0; }
  .row-name { font-size: 0.9rem; }
  .row-detail { font-size: 0.75rem; color: var(--parchment-dim); overflow-wrap: anywhere; }
  .row-value {
    display: flex;
    flex: none;
    flex-direction: column;
    align-items: flex-end;
    max-width: 40%;
    font-weight: 700;
    text-align: right;
  }
  .row-value small { font-weight: 400; color: var(--parchment-dim); }
  .row-value strong { color: var(--gold); }
  .row-value strong.good { color: #7ac74f; }
  .bad, .row-value strong.bad { color: #ff7a7a; }
  .chips { display: flex; flex-wrap: wrap; gap: 0.25rem; }
  .chip {
    padding: 0 0.35rem;
    font-size: 0.72rem;
    border: 1px solid rgba(212, 175, 55, 0.4);
    border-radius: 999px;
  }
  .chip.bad { border-color: #ff7a7a; }
  .bar { display: block; height: 6px; background: rgba(255, 255, 255, 0.08); border-radius: 3px; }
  .bar > span { display: block; height: 100%; background: var(--gold); border-radius: 3px; }
  .bar.bad > span { background: #ff7a7a; }
  .subtotal {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.4rem 0;
  }
  .subtotal.final {
    margin-top: 0.4rem;
    border-top: 2px solid var(--gold);
    font-size: 1.05rem;
    color: var(--gold);
  }
  .note { margin: 0.5rem 0 0; font-size: 0.78rem; color: var(--parchment-dim); }
  .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr)); gap: 0.4rem; margin-bottom: 0.4rem; }
  .tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.4rem;
    text-align: center;
    border: 1px solid rgba(212, 175, 55, 0.3);
    border-radius: 4px;
  }
  .tile strong { font-size: 1.35rem; color: var(--gold); overflow-wrap: anywhere; }
  .tile span { font-size: 0.72rem; color: var(--parchment-dim); }
  .pairs li {
    display: flex;
    justify-content: space-between;
    gap: 0.6rem;
    padding: 0.25rem 0;
    font-size: 0.85rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  }
  .pairs li span { min-width: 0; overflow-wrap: anywhere; }
  .pairs li strong { flex: none; max-width: 60%; text-align: right; }
</style>
