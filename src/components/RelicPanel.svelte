<script>
  import { fade } from 'svelte/transition'
  import RelicIcon from './RelicIcon.svelte'
  import ForgeFx from './ForgeFx.svelte'
  import FamillesPortees from './FamillesPortees.svelte'
  import { marquesDe } from '../lib/familles.js'
  import { formatMult, formatNumber } from '../lib/format.js'
  import { RELIC_TIER_LEVELS, SLOT_ICONS, effectLabel } from '../lib/reliques.js'

  export let dorment = false
  export let rows = []
  export let totals = []
  export let capNext = null
  export let capNextName = ''
  export let fx = null
  export let tierOpened = 0
  export let onForge = () => {}
  export let onForgeMax = () => {}
  export let onOpenBag = () => {}
  export let bagCount = 0
  export let upgrades = []
  export let mythique = false
  export let waiting = []
  export let closed = []
  export let familles = []
  export let tirOuvert = true
  export let muet = false
  export let equipped = {}
  export let slots = []
  export let inventory = []

  const ANVIL = 'M1 3h5V1h16v3c-4 0-6 2-7 5v2l3 3v3H7v-3l3-3V9C6 9 2 7 1 3z'
  const PIPS = Array.from({ length: RELIC_TIER_LEVELS }, (_, i) => i)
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
  <div class="panel-title">💎 Reliques</div>
  <div class="bag-bar">
    <button class="bag-open" class:invite={upgrades.length} class:mythic={mythique} on:click={onOpenBag}>
      <span>🎒 Ouvrir le sac ({formatNumber(bagCount)})</span>
      {#if mythique}
        <span class="bag-badge mythic">✨ Mythique !</span>
      {:else if upgrades.length}
        <span class="bag-badge">▲ {upgrades.length} à équiper</span>
      {/if}
    </button>
  </div>
  <FamillesPortees {familles} {equipped} {slots} {inventory} {tirOuvert} {muet} />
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
            <span class="relic-line-icon" class:struck={hit}><RelicIcon def={row.def} rarity={row.relic.rarity} size={60} porte marques={marquesDe(row.relic.defId, familles)} /></span>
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

          {#if row.pouvoir}
            <div class="relic-power" class:asleep={row.pouvoir.sommeil}>
              <strong>{row.pouvoir.sprite} {row.pouvoir.nom}</strong> · {row.pouvoir.phrase}
              {#if row.pouvoir.sommeil}<span class="relic-power-sleep">💤 {row.pouvoir.sommeil}</span>{/if}
            </div>
          {/if}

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
            <button class="relic-forge-max" disabled={!row.lot} on:click={() => onForgeMax(row.slot)}>
              <span class="max-name">⏫ Max</span>
              {#if row.lot}
                <span class="max-price">🪙 {formatNumber(row.lot.cost)}</span>
                <span class="max-gain">+{formatNumber(row.lot.levels)} niveau{row.lot.levels > 1 ? 'x' : ''}</span>
              {/if}
            </button>
          {/if}

          {#if hit}
            {#key hit.id}
              <ForgeFx {hit} />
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
    font-size: 0.75rem;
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
    font-size: 0.75rem;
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
    font-size: 0.75rem;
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
  .relic-forge-max {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 2px 8px;
    width: 100%;
    min-height: 44px;
    padding: 6px 10px;
    font-family: 'EB Garamond', Georgia, serif;
    color: var(--parchment);
    background: linear-gradient(to bottom, var(--leather-light), var(--leather));
    border: 1px solid var(--gold);
    border-radius: 3px;
    cursor: pointer;
    touch-action: manipulation;
  }
  .relic-forge-max:hover:not(:disabled) { filter: brightness(1.25); }
  .relic-forge-max:disabled { opacity: 0.55; cursor: not-allowed; border-color: var(--leather-light); }
  .max-name { font-family: 'Cinzel', serif; font-size: 0.85rem; }
  .max-price { font-size: 0.9rem; color: var(--gold); white-space: nowrap; }
  .max-gain { font-size: 0.8rem; }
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
    font-size: 0.75rem;
    border-radius: 999px;
    border: 1px solid currentColor;
  }
  .relic-total.dmg { color: #e8827a; }
  .relic-total.gold { color: var(--gold); }
  .relic-total.crit { color: #ffb347; }
  .relic-total.warcry { color: #9ad1ff; }

  .relic-closed { padding: 8px; font-size: 0.8rem; color: var(--parchment-dim); border: 1px dashed var(--leather); border-radius: 6px; }
  .bag-bar { padding: 10px 10px 0; }
  .bag-open {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 4px 10px;
    width: 100%;
    min-height: 48px;
    padding: 6px 10px;
    font-family: 'Cinzel', serif;
    font-size: 0.9rem;
    font-weight: 700;
    color: var(--parchment);
    background: linear-gradient(to bottom, var(--leather-light), var(--leather));
    border: 1px solid var(--gold);
    border-radius: 6px;
    cursor: pointer;
    touch-action: manipulation;
  }
  .bag-open:hover { filter: brightness(1.2); }
  .bag-open.invite { border: 2px solid #7fd66a; box-shadow: 0 0 10px rgba(127, 214, 106, 0.6); }
  .bag-badge {
    padding: 2px 9px;
    font-size: 0.78rem;
    white-space: nowrap;
    color: #0f2a0a;
    background: #7fd66a;
    border-radius: 999px;
  }

  .relic-power { padding: 5px 8px; font-size: 0.84rem; line-height: 1.25; color: var(--parchment); background: rgba(177, 76, 255, 0.18); border: 1px solid #b14cff; border-radius: 6px; }
  .relic-power strong { color: #d9a8ff; }
  .relic-power-sleep { display: block; color: var(--parchment-dim); }
  .bag-open.mythic { border: 2px solid #b14cff; animation: mythicCall 1.4s ease-in-out infinite; }
  .bag-badge.mythic { color: #fff; background: #8a2be2; }
  @keyframes mythicCall {
    0%, 100% { box-shadow: 0 0 4px rgba(177, 76, 255, 0.5); }
    50% { box-shadow: 0 0 16px 4px rgba(177, 76, 255, 0.95); }
  }

  @media (prefers-reduced-motion: reduce) {
    .bag-open.mythic { animation: none; box-shadow: 0 0 10px 1px rgba(177, 76, 255, 0.85); }
    .relic-forge.ready, .relic-line-icon.struck, .reliques.tier-open { animation: none; }
    .relic-forge.ready { box-shadow: 0 0 10px 1px rgba(255, 205, 80, 0.8); }
  }
</style>
