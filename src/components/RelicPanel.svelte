<script>
  import { fade } from 'svelte/transition'
  import RelicIcon from './RelicIcon.svelte'
  import { formatMult, formatNumber } from '../lib/format.js'
  import { RARITIES, RELIC_TIER_LEVELS, FUSE_COUNT, SLOT_LABELS, effectLabel } from '../lib/reliques.js'
  import { compareRelic, VERDICTS } from '../lib/relique-compare.js'

  export let dorment = false
  export let rows = []
  export let totals = []
  export let capNext = null
  export let capNextName = ''
  export let fusions = []
  export let items = []
  export let fx = null
  export let tierOpened = 0
  export let onForge = () => {}
  export let onSacrifice = () => {}
  export let onFuse = () => {}
  export let onEquip = () => {}
  export let closed = []

  const SLOT_ICONS = { arme: '⚔️', armure: '🛡️', banniere: '🚩', amulette: '📿' }
  const CONFIRM_MS = 4000

  let armed = null
  let armedId = 0

  $: rowBySlot = Object.fromEntries(rows.map(r => [r.slot, r]))
  $: waiting = rows.filter(r => !r.relic && items.some(i => i.def.slot === r.slot)).map(r => r.slot)

  function pick(item) {
    const row = rowBySlot[item.def.slot]
    const myId = ++armedId
    if (row?.level > 0 && armed !== item.key) {
      armed = item.key
      setTimeout(() => { if (myId === armedId) armed = null }, CONFIRM_MS)
      return
    }
    armed = null
    onEquip(item.relic)
  }

  const ANVIL = 'M1 3h5V1h16v3c-4 0-6 2-7 5v2l3 3v3H7v-3l3-3V9C6 9 2 7 1 3z'
  const PIPS = Array.from({ length: RELIC_TIER_LEVELS }, (_, i) => i)
  const SPARKS = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2
    const reach = 34 + (i % 3) * 16
    return { x: Math.round(Math.cos(angle) * reach), y: Math.round(Math.sin(angle) * reach), delay: (i % 4) * 25 }
  })

  function gain(row) {
    const pair = [row.effect.pct, row.nextPct]
    const short = pair.map(formatMult)
    const values = short[0] === short[1] ? pair.map(v => v.toFixed(1).replace('.', ',')) : short
    const unit = row.effect.type === 'crit' ? '\u00a0pts' : '\u202f%'
    return values.map(v => `+${v}${unit}`)
  }
</script>

<aside class="panel reliques" class:tier-open={tierOpened > 0}>
  {#if tierOpened > 0}
    <div class="tier-banner" transition:fade={{ duration: 250 }}><span>🔨 Palier {tierOpened} ouvert !</span></div>
  {/if}
  <div class="panel-title">💎 Reliques{#if waiting.length}<span class="relic-dot" role="img" aria-label="Une relique attend un emplacement libre"></span>{/if}</div>
  {#if dorment}
    <div class="relic-dorment">💤 Ton Serment les endort : aucun effet pendant cette Croisade.</div>
  {/if}

  <div class="relic-slots-detailed" class:dorment>
    {#each rows as row (row.slot)}
      {@const hit = fx?.slot === row.slot ? fx : null}
      <div class="relic-line" class:empty={!row.relic} data-slot={row.slot} style:--relic-color={row.color ?? 'var(--leather)'}>
        {#if row.relic}
          {@const [now, next] = gain(row)}
          <div class="relic-line-head">
            <span class="relic-line-icon" class:struck={hit}><RelicIcon def={row.def} rarity={row.relic.rarity} size={60} /></span>
            <span class="relic-line-body">
              <span class="relic-line-slot">{row.label} · <span class="relic-line-rarity">{row.rarityLabel}</span></span>
              <span class="relic-line-name">
                {row.def.name}
                {#if row.level > 0}
                  {#key hit?.id}<span class="relic-line-level" class:bump={hit}>+{row.level}</span>{/key}
                {/if}
                {#if row.palier.seuil > 1}
                  <span class="relic-patine" style:color={row.palier.color}
                    title="{row.palier.nom} · ×{row.patine.toFixed(2).replace('.', ',')}">
                    {row.palier.sprite}
                  </span>
                {/if}
              </span>
              {#key hit?.id}
                <span class="relic-line-effect" class:bump={hit}>+{formatMult(row.effect.pct)}{effectLabel(row.effect)}</span>
              {/key}
            </span>
          </div>

          <div class="forge-progress">
            {#key hit?.big && hit.id}
              <span class="forge-tier" class:bump={hit?.big}>Palier {row.tier}</span>
            {/key}
            <span class="forge-pips" role="img" aria-label="{row.pips} enclumes sur {RELIC_TIER_LEVELS}">
              {#each PIPS as i (i)}
                <svg class="forge-pip" class:lit={i < row.pips} class:fresh={hit && i === row.pips - 1} viewBox="0 0 24 18" aria-hidden="true">
                  <path d={ANVIL} />
                </svg>
              {/each}
            </span>
          </div>

          {#if row.maxed}
            <div class="forge-full" class:final={!capNext}>
              <span class="forge-full-title">{capNext ? "⭐ Au maximum pour l'instant" : '👑 Au maximum !'}</span>
              {#if capNext}
                <span class="forge-full-next">🔒 Palier {capNext.level / RELIC_TIER_LEVELS} : bats la zone {capNext.zone}, {capNextName}</span>
              {/if}
            </div>
          {:else if row.saturated}
            <div class="forge-full final"><span class="forge-full-title">👑 Son effet est au maximum !</span></div>
          {:else}
            <button class="relic-forge" class:ready={row.affordable} disabled={!row.affordable}
              aria-label="Forger {row.def.name} : {now} devient {next}, {formatNumber(row.cost)} or"
              on:click={() => onForge(row.slot)}>
              <span class="forge-fill" style:width="{row.funded * 100}%"></span>
              <span class="forge-gain">🔨 {now} <span class="forge-arrow">→</span> <strong>{next}</strong></span>
              <span class="forge-price">🪙 {formatNumber(row.cost)}</span>
            </button>
          {/if}

          {#if row.copies > 0}
            <button class="relic-sacrifice" on:click={() => onSacrifice(row.slot)}
              aria-label="Sacrifier une copie de {row.def.name} : +{row.level} devient +{row.level + 1}">
              <RelicIcon def={row.def} rarity={row.relic.rarity} size={32} />
              <span class="relic-sacrifice-count">×{row.copies}</span>
              <span class="relic-sacrifice-text">🔥 Sacrifier 1</span>
              <span class="relic-sacrifice-gain">+1 🔨</span>
            </button>
          {/if}

          {#if hit}
            {#key hit.id}
              <span class="forge-fx {hit.kind}" class:big={hit.big} aria-hidden="true">
                <span class="forge-tool">{hit.kind === 'sacrifice' ? '🔥' : '🔨'}</span>
                {#each SPARKS as s, i (i)}
                  <span class="spark" style:--x="{s.x}px" style:--y="{s.y}px" style:--wait="{s.delay}ms"></span>
                {/each}
                <span class="forge-plus">+1</span>
              </span>
            {/key}
          {/if}
        {:else}
          <span class="relic-line-slot">{SLOT_ICONS[row.slot]} {row.label}</span>
          <span class="relic-line-empty">{waiting.includes(row.slot) ? 'vide : une relique t’attend dans le sac' : 'vide'}</span>
        {/if}
      </div>
    {/each}
    {#each closed as label (label)}
      <div class="relic-closed">⛓️ {label} : fermé par le Vœu de Fer</div>
    {/each}
  </div>

  {#if totals.length}
    <div class="relic-totals">
      {#each totals as t (t.label)}
        <span class="relic-total {t.type}">+{formatMult(t.pct)}{t.label}</span>
      {/each}
    </div>
  {/if}

  {#if fusions.length || fx?.kind === 'fuse'}
    <div class="relic-fusions">
      <div class="relic-fusions-title">Fusionner</div>
      {#if fx?.kind === 'fuse'}
        {#key fx.id}
          <div class="fuse-result" style:--relic-color={RARITIES[fx.rarity].color}>
            <span class="fuse-result-icon">
              <RelicIcon def={fx.def} rarity={fx.rarity} size={72} />
              {#each SPARKS as s, i (i)}
                <span class="spark" style:--x="{s.x * 1.4}px" style:--y="{s.y}px" style:--wait="{s.delay + 200}ms"></span>
              {/each}
            </span>
            <span class="fuse-result-name">{fx.def.name}</span>
            <span class="fuse-result-rarity">{RARITIES[fx.rarity].label} !</span>
          </div>
        {/key}
      {/if}
      {#each fusions as g (g.defId + g.rarity)}
        <button class="relic-fuse" on:click={() => onFuse(g.defId, g.rarity)}
          aria-label="Fusionner {FUSE_COUNT} {g.def.name} : {RARITIES[g.rarity].label} devient {RARITIES[g.into].label}">
          <span class="relic-fuse-from">
            {#each { length: FUSE_COUNT } as _, i (i)}<RelicIcon def={g.def} rarity={g.rarity} size={32} />{/each}
          </span>
          <span class="relic-fuse-go">→</span>
          <RelicIcon def={g.def} rarity={g.into} size={44} />
          <span class="relic-fuse-name">{g.def.name}{#if g.count > FUSE_COUNT}<span class="relic-item-count">×{g.count}</span>{/if}</span>
        </button>
      {/each}
    </div>
  {/if}

  <div class="relic-inventory">
    {#if items.length}
      <div class="relic-bag-head">
        <div class="relic-bag-title">🎒 Sac · touche une relique pour l'équiper</div>
        <div class="relic-worn">
          {#each rows as row (row.slot)}
            <span class="relic-worn-slot" data-worn={row.slot} style:--relic-color={row.color ?? 'var(--leather)'}>
              {SLOT_ICONS[row.slot]}
              {#if row.relic}
                <RelicIcon def={row.def} rarity={row.relic.rarity} size={28} />
                {#if row.level > 0}<span class="relic-worn-level">+{row.level}</span>{/if}
              {:else}
                <span class="relic-worn-empty">vide</span>
              {/if}
            </span>
          {/each}
        </div>
      </div>
    {/if}
    {#each items as item (item.key)}
      {@const row = rowBySlot[item.def.slot]}
      {@const verdict = row ? compareRelic(item.effect, row.relic ? row.effect : null) : null}
      <button class="relic-item" class:fused={fx?.kind === 'fuse' && fx.key === item.key} class:armed={armed === item.key}
        on:click={() => pick(item)} style:--relic-color={RARITIES[item.relic.rarity].color}>
        <RelicIcon def={item.def} rarity={item.relic.rarity} size={44} />
        <span class="relic-item-info">
          <span class="relic-item-name">
            {item.def.name}
            {#if item.level > 0}<span class="relic-line-level">+{item.level}</span>{/if}
          </span>
          <span class="relic-item-effect">+{formatMult(item.effect.pct)}{effectLabel(item.effect)}</span>
          {#if armed === item.key}
            <span class="relic-item-confirm">Touche encore pour ranger {row.def.name} +{row.level} (sa forge est gardée)</span>
          {:else}
            <span class="relic-item-slot">
              {SLOT_ICONS[item.def.slot]} {SLOT_LABELS[item.def.slot]}
              {#if verdict}<span class="relic-verdict {verdict}">{VERDICTS[verdict].signe} {VERDICTS[verdict].texte}</span>{:else}<span class="relic-verdict">⛓️ fermé</span>{/if}
            </span>
          {/if}
        </span>
        {#if item.count > 1}<span class="relic-item-count">×{item.count}</span>{/if}
      </button>
    {:else}
      <div class="relic-empty">Tue des boss pour trouver des reliques 💀</div>
    {/each}
  </div>
</aside>

<style>
  .reliques {
    grid-area: right;
    display: flex;
    flex-direction: column;
    border-left: 2px solid var(--leather);
  }
  .reliques.tier-open { animation: tierOpen 1s ease-out 3; }
  @keyframes tierOpen {
    0%, 100% { box-shadow: inset 0 0 30px rgba(0, 0, 0, 0.4); }
    30% { box-shadow: inset 0 0 90px 20px rgba(255, 205, 80, 0.75); }
  }
  .tier-banner {
    position: sticky;
    top: 0;
    z-index: 3;
    height: 0;
    text-align: center;
    pointer-events: none;
  }
  .tier-banner span {
    display: inline-block;
    margin-top: 6px;
    padding: 10px 16px;
    font-family: 'Cinzel', serif;
    font-size: 1.05rem;
    font-weight: 800;
    color: var(--bg-deep);
    background: linear-gradient(to bottom, #ffe9a0, var(--gold));
    border-radius: 6px;
    box-shadow: 0 0 26px rgba(255, 205, 80, 0.9);
    animation: bump 0.6s ease-out;
  }

  .relic-slots-detailed { display: flex; flex-direction: column; gap: 8px; padding: 10px; }
  .relic-dorment { padding: 8px 12px; font-size: 0.88rem; text-align: center; color: var(--parchment); background: rgba(47, 111, 196, 0.25); }
  .relic-slots-detailed.dorment .relic-line-icon,
  .relic-slots-detailed.dorment .relic-line-effect { filter: grayscale(1); opacity: 0.45; }
  .relic-line {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: 8px;
    overflow: hidden;
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid var(--relic-color);
    border-radius: 6px;
  }
  .relic-line.empty { flex-direction: row; justify-content: space-between; border-style: dashed; opacity: 0.5; }
  .relic-line-head { display: flex; gap: 10px; align-items: center; }
  .relic-line-icon { display: flex; }
  .relic-line-icon.struck { animation: struck 0.45s ease-out 0.16s; }
  .relic-line-body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .relic-line-slot {
    font-family: 'Cinzel', serif;
    font-size: 0.66rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--parchment-dim);
  }
  .relic-line-rarity { color: var(--relic-color); }
  .relic-line-name { font-family: 'Cinzel', serif; font-size: 0.88rem; line-height: 1.2; color: var(--parchment); }
  .relic-line-level {
    display: inline-block;
    margin-left: 4px;
    padding: 0 5px;
    font-size: 0.74rem;
    font-weight: 700;
    color: var(--bg-deep);
    background: var(--gold);
    border-radius: 6px;
  }
  .relic-line-effect { align-self: flex-start; font-size: 0.84rem; font-weight: 600; line-height: 1.2; color: var(--relic-color); }
  .relic-line-empty { font-size: 0.75rem; font-style: italic; color: var(--parchment-dim); }
  .relic-patine { margin-left: 3px; font-size: 0.85rem; cursor: help; }
  .bump { animation: bump 0.5s ease-out 0.16s backwards; }

  .forge-progress { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .forge-tier {
    padding: 2px 9px;
    font-family: 'Cinzel', serif;
    font-size: 0.74rem;
    font-weight: 700;
    white-space: nowrap;
    color: #ffe9a0;
    background: linear-gradient(to bottom, #6a4a1c, #3a2711);
    border: 1px solid var(--gold);
    border-radius: 999px;
  }
  .forge-pips { display: flex; gap: 4px; }
  .forge-pip { width: 25px; height: 19px; fill: #3b2d1f; stroke: #6b533a; stroke-width: 1; }
  .forge-pip.lit { fill: var(--gold); stroke: #ffe9a0; filter: drop-shadow(0 0 4px rgba(255, 205, 80, 0.7)); }
  .forge-pip.fresh { animation: bump 0.5s ease-out 0.2s backwards; }

  .relic-forge {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0 8px;
    width: 100%;
    min-height: 48px;
    padding: 6px 10px;
    overflow: hidden;
    font-family: 'EB Garamond', Georgia, serif;
    font-size: 0.98rem;
    color: var(--parchment);
    background: #1a130c;
    border: 2px solid var(--leather-light);
    border-radius: 6px;
    cursor: not-allowed;
    touch-action: manipulation;
  }
  .relic-forge.ready {
    color: #1d1206;
    background: linear-gradient(to bottom, #ffe08a, var(--gold) 55%, #b8860b);
    border-color: #ffe9a0;
    cursor: pointer;
    animation: forgeReady 1.6s ease-in-out infinite;
  }
  .relic-forge.ready:hover { filter: brightness(1.12); }
  .relic-forge.ready:active { transform: scale(0.97); }
  .forge-fill {
    position: absolute;
    inset: 0 auto 0 0;
    background: linear-gradient(to right, rgba(212, 175, 55, 0.18), rgba(212, 175, 55, 0.5));
    border-right: 2px solid var(--gold);
    transition: width 0.4s ease-out;
  }
  .ready .forge-fill { display: none; }
  .forge-gain, .forge-price { position: relative; white-space: nowrap; }
  .forge-gain strong { font-size: 1.1rem; font-weight: 800; }
  .forge-price { font-family: 'Cinzel', serif; font-size: 0.82rem; font-weight: 700; }
  @keyframes forgeReady {
    0%, 100% { box-shadow: 0 0 3px rgba(255, 205, 80, 0.35); }
    50% { box-shadow: 0 0 12px 2px rgba(255, 205, 80, 0.85); }
  }

  .forge-full {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    min-height: 48px;
    padding: 6px 8px;
    text-align: center;
    background: rgba(212, 175, 55, 0.1);
    border: 1px solid rgba(212, 175, 55, 0.45);
    border-radius: 6px;
  }
  .forge-full-title { font-family: 'Cinzel', serif; font-size: 0.82rem; font-weight: 700; color: var(--gold); }
  .forge-full-next { font-size: 0.8rem; line-height: 1.2; color: var(--parchment); }
  .forge-full.final { background: linear-gradient(to bottom, rgba(255, 224, 138, 0.28), rgba(212, 175, 55, 0.12)); }

  .relic-sacrifice {
    display: flex;
    align-items: center;
    gap: 7px;
    width: 100%;
    min-height: 44px;
    padding: 4px 8px;
    font-family: 'EB Garamond', Georgia, serif;
    font-size: 0.9rem;
    color: #ffd9b0;
    background: linear-gradient(to right, #4a1a10, #2a130c);
    border: 1px solid #d8652f;
    border-radius: 6px;
    cursor: pointer;
    touch-action: manipulation;
  }
  .relic-sacrifice:hover { filter: brightness(1.25); }
  .relic-sacrifice-count { font-weight: 700; color: var(--gold); }
  .relic-sacrifice-gain { margin-left: auto; font-family: 'Cinzel', serif; font-size: 0.82rem; font-weight: 700; white-space: nowrap; color: var(--gold); }

  .forge-fx { position: absolute; left: 40px; top: 40px; z-index: 2; pointer-events: none; }
  .forge-tool {
    position: absolute;
    left: -8px;
    top: -34px;
    font-size: 2.3rem;
    line-height: 1;
    transform-origin: 90% 90%;
    animation: hammer 0.7s ease-in both;
  }
  .sacrifice .forge-tool { left: -20px; top: -20px; transform-origin: 50% 100%; animation: flame 0.9s ease-out both; }
  .spark {
    position: absolute;
    width: 6px;
    height: 6px;
    background: #ffe27a;
    border-radius: 50%;
    box-shadow: 0 0 8px 2px #ff9a2e;
    opacity: 0;
    animation: spark 0.6s ease-out calc(160ms + var(--wait)) both;
  }
  .sacrifice .spark { background: #ff8a3c; box-shadow: 0 0 9px 3px #d8321a; }
  .forge-plus {
    position: absolute;
    left: 150px;
    top: -8px;
    font-family: 'Cinzel', serif;
    font-size: 1.6rem;
    font-weight: 800;
    color: #ffe27a;
    text-shadow: 0 0 10px #ff9a2e, 1px 1px 0 #000;
    animation: plus 0.9s ease-out 0.16s both;
  }
  .forge-fx.big::before {
    content: '';
    position: absolute;
    left: -400px;
    top: -400px;
    width: 800px;
    height: 800px;
    background: radial-gradient(circle, rgba(255, 233, 160, 0.95), rgba(255, 205, 80, 0.5) 30%, transparent 60%);
    opacity: 0;
    animation: glare 0.8s ease-out 0.16s;
  }

  @keyframes hammer {
    0% { opacity: 0; transform: rotate(50deg); }
    15% { opacity: 1; transform: rotate(60deg); }
    28% { transform: rotate(-25deg); }
    45% { transform: rotate(5deg); }
    75% { opacity: 1; }
    100% { opacity: 0; transform: rotate(20deg); }
  }
  @keyframes flame {
    0% { opacity: 0; transform: scale(0.4); }
    30% { opacity: 1; transform: scale(1.7); }
    100% { opacity: 0; transform: translateY(-26px) scale(1.2); }
  }
  @keyframes spark {
    0% { opacity: 1; transform: translate(0, 0) scale(1.3); }
    100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(0.3); }
  }
  @keyframes plus {
    0% { opacity: 0; transform: translateY(14px) scale(0.6); }
    25% { opacity: 1; transform: translateY(0) scale(1.3); }
    100% { opacity: 0; transform: translateY(-22px) scale(1); }
  }
  @keyframes glare {
    0% { opacity: 0; }
    20% { opacity: 1; }
    100% { opacity: 0; }
  }
  @keyframes bump {
    0% { transform: scale(1); }
    35% { transform: scale(1.4); }
    100% { transform: scale(1); }
  }
  @keyframes struck {
    0%, 100% { transform: translate(0, 0) scale(1); filter: none; }
    15% { transform: translate(0, 3px) scale(0.92); filter: brightness(2); }
    45% { transform: translate(0, -2px) scale(1.08); }
  }

  .relic-totals { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; padding: 0 10px 8px; }
  .relic-total {
    padding: 2px 8px;
    font-family: 'Cinzel', serif;
    font-size: 0.72rem;
    border-radius: 999px;
    border: 1px solid currentColor;
  }
  .relic-total.dmg { color: #e8827a; }
  .relic-total.gold { color: var(--gold); }
  .relic-total.crit { color: #ffb347; }
  .relic-total.warcry { color: #9ad1ff; }

  .relic-fusions { padding: 0 10px 8px; }
  .relic-fusions-title {
    margin-bottom: 4px;
    font-family: 'Cinzel', serif;
    font-size: 0.74rem;
    text-align: center;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--parchment-dim);
  }
  .relic-fuse {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 3px 10px;
    width: 100%;
    min-height: 44px;
    margin-bottom: 6px;
    padding: 6px 8px;
    font-family: 'EB Garamond', Georgia, serif;
    color: var(--parchment);
    background: rgba(212, 175, 55, 0.08);
    border: 1px dashed var(--gold);
    border-radius: 6px;
    cursor: pointer;
    touch-action: manipulation;
  }
  .relic-fuse:hover { filter: brightness(1.3); }
  .relic-fuse-from { display: flex; gap: 3px; }
  .relic-fuse-go { font-size: 1.4rem; line-height: 1; color: var(--gold); }
  .relic-fuse-name { flex-basis: 100%; font-size: 0.84rem; text-align: center; }
  .fuse-result {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    margin-bottom: 6px;
    padding: 14px 8px 10px;
    overflow: hidden;
    font-family: 'Cinzel', serif;
    text-align: center;
    background: radial-gradient(circle at 50% 35%, rgba(31, 24, 18, 0.35), rgba(31, 24, 18, 0.95) 75%), var(--relic-color);
    border: 1px solid var(--relic-color);
    border-radius: 6px;
  }
  .fuse-result-icon { position: relative; display: flex; animation: fused 0.7s ease-out; }
  .fuse-result-icon .spark { left: 50%; top: 50%; }
  .fuse-result-name { font-size: 0.9rem; color: var(--parchment); }
  .fuse-result-rarity { font-size: 1.05rem; font-weight: 800; color: var(--relic-color); }
  @keyframes fused {
    0% { transform: scale(0.2) rotate(-200deg); filter: brightness(3); }
    60% { transform: scale(1.25) rotate(0); filter: brightness(1.6); }
    100% { transform: scale(1); filter: none; }
  }

  .relic-inventory { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; }
  .relic-empty { padding: 24px 8px; font-size: 0.85rem; line-height: 1.5; text-align: center; color: var(--parchment-dim); }
  .relic-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 44px;
    padding: 6px 10px 6px 6px;
    font-family: inherit;
    text-align: left;
    color: inherit;
    background: rgba(0, 0, 0, 0.2);
    border: 1px solid var(--leather);
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.15s;
  }
  .relic-item:hover { background: rgba(212, 175, 55, 0.08); }
  .relic-item.fused { animation: fusedItem 0.8s ease-in-out 2; }
  @keyframes fusedItem {
    50% { background: rgba(212, 175, 55, 0.3); box-shadow: 0 0 16px 3px var(--relic-color); }
  }
  .relic-item-info { display: flex; flex: 1; flex-direction: column; gap: 2px; min-width: 0; }
  .relic-item-name { font-family: 'Cinzel', serif; font-size: 0.86rem; line-height: 1.2; color: var(--parchment); }
  .relic-item-effect { font-size: 0.8rem; font-weight: 600; color: var(--relic-color); }
  .relic-item-count { margin-left: 4px; font-family: 'Cinzel', serif; font-size: 1.05rem; font-weight: 700; color: var(--gold); }

  .relic-dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-left: 6px;
    vertical-align: top;
    background: #ff5b3a;
    border-radius: 50%;
    box-shadow: 0 0 6px #ff5b3a;
  }
  .relic-closed { padding: 8px; font-size: 0.8rem; color: var(--parchment-dim); border: 1px dashed var(--leather); border-radius: 6px; }
  .relic-bag-head {
    position: sticky;
    top: 0;
    z-index: 2;
    padding: 4px 0 6px;
    background: var(--bg-deep);
  }
  .relic-bag-title { font-family: 'Cinzel', serif; font-size: 0.78rem; text-align: center; color: var(--parchment); }
  .relic-worn { display: none; gap: 6px; justify-content: center; margin-top: 4px; }
  .relic-worn-slot {
    display: flex;
    align-items: center;
    gap: 3px;
    min-height: 34px;
    padding: 2px 5px;
    font-size: 0.8rem;
    border: 1px solid var(--relic-color);
    border-radius: 6px;
  }
  .relic-worn-level { font-weight: 700; color: var(--gold); }
  .relic-worn-empty { font-style: italic; color: var(--parchment-dim); }
  .relic-item-slot { font-size: 0.76rem; color: var(--parchment-dim); }
  .relic-verdict { margin-left: 6px; font-weight: 700; white-space: nowrap; }
  .relic-verdict.mieux, .relic-verdict.libre { color: #7fd66a; }
  .relic-verdict.moins { color: #ff8a7a; }
  .relic-item.armed { background: rgba(216, 101, 47, 0.25); border-color: #ff9a2e; }
  .relic-item-confirm { font-size: 0.82rem; font-weight: 700; color: #ffd9b0; }

  @media (max-width: 900px) {
    .relic-worn { display: flex; }
  }

  @media (prefers-reduced-motion: reduce) {
    .forge-tool, .spark, .relic-forge.ready, .relic-line-icon.struck, .fuse-result-icon, .reliques.tier-open { animation: none; }
    .forge-tool, .spark { display: none; }
    .relic-forge.ready { box-shadow: 0 0 10px 1px rgba(255, 205, 80, 0.8); }
  }
</style>
