<script>
  import { fade } from 'svelte/transition'
  import RelicIcon from './RelicIcon.svelte'
  import ForgeFx from './ForgeFx.svelte'
  import { formatMult, formatNumber } from '../lib/format.js'
  import { RARITIES, SACRIFICE_COUNT, RELIQUE_SLOTS, SLOT_LABELS, SLOT_ICONS, effectLabel } from '../lib/reliques.js'
  import { POUVOIRS } from '../lib/pouvoirs.js'
  import { rankCandidates, filterSections, isFiltered, toggleFilter, meilleur, NO_FILTER, VERDICTS } from '../lib/relique-compare.js'
  import { marquesDe, texteChangement } from '../lib/familles.js'
  import { lignesRangement } from '../lib/rangement.js'
  import { DRAGON, dragonCanEat, dragonSize, nextScaleTier, scaleTier } from '../lib/dragon.js'

  export let dorment = false
  export let rows = []
  export let items = []
  export let places = 0
  export let rangement = null
  export let fx = null
  export let onSacrifice = () => {}
  export let onEquip = () => {}
  export let fusions = []
  export let onFuse = () => {}
  export let onClose = () => {}
  export let familles = []
  export let dragon = null
  export let onFeed = () => {}

  const CONFIRM_MS = 4000

  let armed = null
  let armedId = 0
  let filter = NO_FILTER
  let list
  let feeding = false

  $: hatched = !!dragon && !!dragonSize(dragon.bosses)
  $: tier = dragon ? scaleTier(dragon.scales) : 0
  $: nextTier = dragon ? nextScaleTier(dragon.scales) : null
  $: canFeed = hatched && !!nextTier
  $: if (!canFeed) feeding = false

  function toggleFeeding() {
    feeding = !feeding
    armed = null
  }

  function toggle(key, value) {
    filter = value === undefined ? NO_FILTER : toggleFilter(filter, key, value)
    armed = null
    list.scrollTop = 0
  }

  $: fused = new Set((rangement?.fusions ?? []).map(f => `${f.defId}:${f.relic.rarity}`))
  $: rowBySlot = Object.fromEntries(rows.map(r => [r.slot, r]))
  $: sections = RELIQUE_SLOTS
    .map(slot => ({ slot, row: rowBySlot[slot], list: rankCandidates(rowBySlot[slot], items.filter(i => i.slot === slot)) }))
    .filter(s => s.row || s.list.length)
  $: shown = filterSections(sections, filter)
  $: shownFusions = fusions.filter(f => !filter.better && (!filter.slot || f.slot === filter.slot) && (!filter.rarity || filter.rarity === 'legendaire' || filter.rarity === 'mythique'))

  function pick(item) {
    const row = rowBySlot[item.slot]
    const risky = feeding ? item.relic.rarity === 'legendaire' || item.level > 0 : row?.level > 0
    const myId = ++armedId
    if (risky && armed !== item.key) {
      armed = item.key
      setTimeout(() => { if (myId === armedId) armed = null }, CONFIRM_MS)
      return
    }
    armed = null
    if (feeding) onFeed(item.key)
    else onEquip(item.relic)
  }

  const bonus = (effect) => `+${formatMult(effect.pct)}${effectLabel(effect)}`
</script>

<div class="modal-backdrop" transition:fade={{ duration: 200 }}>
  <div class="modal wide bag-screen">
    <div class="modal-title display">🎒 Sac de reliques <span class="bag-places">{formatNumber(items.length)} / {formatNumber(places)} places</span></div>

    {#if items.length}
      <div class="bag-filters" role="group" aria-label="Filtrer par emplacement">
        {#each RELIQUE_SLOTS as slot (slot)}
          <button class="bag-filter slot" class:active={filter.slot === slot} aria-pressed={filter.slot === slot}
            on:click={() => toggle('slot', slot)}><span aria-hidden="true">{SLOT_ICONS[slot]}</span><span>{SLOT_LABELS[slot]}</span></button>
        {/each}
      </div>
      <div class="bag-filters" role="group" aria-label="Filtrer par rareté">
        {#each Object.entries(RARITIES) as [rarity, { label, color }] (rarity)}
          <button class="bag-filter" class:active={filter.rarity === rarity} aria-pressed={filter.rarity === rarity}
            style:--filter-color={color} on:click={() => toggle('rarity', rarity)}>{label}</button>
        {/each}
        <button class="bag-filter" class:active={filter.better} aria-pressed={filter.better}
          style:--filter-color="#7fd66a" on:click={() => toggle('better', true)}>▲ Mieux</button>
      </div>
    {/if}

    {#if dragon}
      <div class="bag-dragon" data-ecailles={tier}>
        {#key dragon.meals}
          <img class:secoue={feeding && dragon.meals > 0} src={dragon.sprite} alt="" />
        {/key}
        <span class="bag-dragon-text">
          {#if !hatched}
            <span>L'œuf ne mange pas de relique</span>
          {:else}
            <span>Écailles{tier ? ` ${DRAGON.tiers[tier - 1].name}` : ''} · {formatNumber(dragon.scales)}{nextTier ? ` / ${formatNumber(nextTier.scales)}` : ' (au complet)'}</span>
            <span class="bag-dragon-gauge"><span style:width="{nextTier ? 100 * dragon.scales / nextTier.scales : 100}%"></span></span>
          {/if}
        </span>
        {#if canFeed}
          <button class="bag-filter bag-feed" class:active={feeding} aria-pressed={feeding} on:click={toggleFeeding}>🐉 Nourrir</button>
        {/if}
      </div>
    {/if}

    {#if dorment}
      <div class="bag-note">💤 Ton Serment les endort : aucun effet pendant cette Croisade.</div>
    {/if}

    {#if rangement}
      <div class="bag-note bag-rangement" role="status">
        {#each lignesRangement(rangement) as ligne}<div>{ligne}</div>{/each}
      </div>
    {/if}

    <div class="bag-list" bind:this={list}>
      {#each shownFusions as fusion (fusion.defId)}
        {@const def = fusion.def}
        {@const pouvoir = POUVOIRS[fusion.slot]}
        <div class="mythic-card" data-fusion={fusion.defId}>
          <div class="mythic-recipe">
            {#each fusion.pris as r (r.uid)}<RelicIcon {def} rarity="legendaire" size={34} />{/each}
            <span class="mythic-arrow" aria-hidden="true">→</span>
            <RelicIcon {def} rarity="mythique" size={48} />
          </div>
          <div class="mythic-title">{def.name} mythique{#if fusion.level > 0} <span class="relic-line-level">+{fusion.level}</span>{/if}</div>
          <div class="mythic-text">{pouvoir.sprite} <strong>{pouvoir.nom}</strong> · {pouvoir.phrase}</div>
          {#if fusion.portee}
            <div class="mythic-note">Tu la portes aussitôt, ta légendaire revient au sac.</div>
          {/if}
          {#if fusion.pris.some(r => r.level > 0)}
            <div class="mythic-note">Une copie forgée y passe : la mythique naît à +{fusion.level}.</div>
          {/if}
          <button class="mythic-fuse" on:click={() => onFuse(fusion.defId)}>✨ Fondre</button>
        </div>
      {/each}

      {#if !items.length}
        <div class="relic-empty">Tue des boss pour trouver des reliques 💀</div>
      {:else}
        <div class="bag-help" class:faim={feeding}>{feeding ? "Touche une relique : le Dragon l'avale pour de bon." : "Touche une relique pour l'équiper."}</div>
      {/if}

      {#if isFiltered(filter) && !shown.length}
        <div class="relic-empty">Aucune relique ne correspond.</div>
        <button class="bag-filter show-all" on:click={() => toggle()}>Tout voir</button>
      {/if}

      {#each shown as { slot, row, list } (slot)}
        {@const hit = fx?.slot === slot ? fx : null}
        <section class="bag-slot" data-slot={slot}>
          <div class="bag-worn" style:--relic-color={row?.color ?? 'var(--leather-light)'}>
            <div class="bag-worn-line">
              {#if row?.relic}
                <RelicIcon def={row.def} rarity={row.relic.rarity} size={40} porte marques={marquesDe(row.relic.defId, familles)} />
              {/if}
              <span class="bag-worn-body">
                <span class="bag-worn-slot">{SLOT_ICONS[slot]} {SLOT_LABELS[slot]}{#if row?.relic}{' · porté'}{/if}</span>
                {#if row?.relic}
                  <span class="bag-worn-name">
                    {row.def.name}
                    {#if row.level > 0}<span class="relic-line-level">+{row.level}</span>{/if}
                    <span class="bag-worn-rarity">{row.rarityLabel}</span>
                  </span>
                  <span class="bag-worn-effect">{bonus(row.effect)}</span>
                  {#if row.pouvoir}
                    <span class="bag-power">{row.pouvoir.sprite} {row.pouvoir.phrase}{#if row.pouvoir.sommeil} · 💤 {row.pouvoir.sommeil}{/if}</span>
                  {/if}
                {:else if row}
                  <span class="bag-worn-empty">emplacement vide</span>
                {:else}
                  <span class="bag-worn-empty">⛓️ fermé par le Vœu de Fer</span>
                {/if}
              </span>
            </div>
            {#if row?.copies >= SACRIFICE_COUNT}
              <button class="relic-sacrifice" on:click={() => onSacrifice(slot)}
                aria-label="Sacrifier {SACRIFICE_COUNT} copies de {row.def.name}{row.forgeesPrises.map(n => `, dont une +${n}`).join('')} : +{row.level} devient +{row.level + 1}">
                <span class="relic-sacrifice-count">×{formatNumber(row.copies)}</span>
                <span>🔥 Sacrifier {SACRIFICE_COUNT} copies{row.forgeesPrises.map(n => `, dont une +${n}`).join('')}</span>
                <span class="relic-sacrifice-gain">+1 🔨</span>
              </button>
            {/if}
            {#if hit}
              {#key hit.id}
                <ForgeFx {hit} />
              {/key}
            {/if}
          </div>

          {#each list as item (item.key)}
            {@const best = item === meilleur(list)}
            <button class="relic-item" class:fused={fused.has(item.key)} class:armed={armed === item.key}
              class:best class:feed={feeding}
              disabled={feeding && !dragonCanEat(dragon.bosses, dragon.scales, item.relic.rarity)}
              on:click={() => pick(item)} style:--relic-color={RARITIES[item.relic.rarity].color}>
              <RelicIcon def={item.def} rarity={item.relic.rarity} size={36} marques={marquesDe(item.relic.defId, familles)} />
              <span class="relic-item-info">
                <span class="relic-item-head">
                  <span class="relic-item-name">
                    {item.def.name}
                    {#if item.level > 0}<span class="relic-line-level">+{item.level}</span>{/if}
                  </span>
                  {#if best}<span class="relic-best">⭐ Le meilleur</span>{/if}
                </span>
                <span class="relic-item-meta">
                <span class="relic-item-effect">{bonus(item.effect)} · {RARITIES[item.relic.rarity].label}</span>
                {#if item.relic.rarity === 'mythique'}
                  <span class="bag-power">{POUVOIRS[item.slot].sprite} {POUVOIRS[item.slot].phrase}</span>
                {/if}
                {#if feeding}
                  {#if armed === item.key}
                    <span class="relic-item-confirm">Touche encore : le Dragon l'avale pour de bon</span>
                  {:else if DRAGON.meals[item.relic.rarity]}
                    <span class="relic-verdict">🐉 +{formatNumber(DRAGON.meals[item.relic.rarity])} {item.relic.rarity === 'commun' ? 'écaille' : 'écailles'}</span>
                  {:else}
                    <span class="relic-verdict">⛓️ le Dragon n'y touche pas</span>
                  {/if}
                {:else if armed === item.key}
                  <span class="relic-item-confirm">Touche encore pour ranger {row.def.name} +{row.level} (sa forge est gardée)</span>
                {:else if item.verdict}
                  <span class="relic-verdict {item.verdict}">
                    {VERDICTS[item.verdict].signe} {VERDICTS[item.verdict].texte}
                  </span>
                {:else}
                  <span class="relic-verdict">⛓️ fermé</span>
                {/if}
                {#each item.changements ?? [] as c (c.id)}
                  <span class="relic-famille" class:perte={c.vers < c.de}>{texteChangement(c)}</span>
                {/each}
                </span>
              </span>
              {#if item.count > 1}<span class="relic-item-count">×{formatNumber(item.count)}</span>{/if}
            </button>
          {:else}
            <div class="bag-none">{row?.relic ? "Rien d'autre dans le sac." : 'Rien dans le sac pour cet emplacement.'}</div>
          {/each}
        </section>
      {/each}

    </div>

    <div class="modal-actions">
      <button class="modal-btn ghost" on:click={onClose}>Fermer</button>
    </div>
  </div>
</div>

<style>
  .bag-screen { display: flex; flex-direction: column; padding: 16px 12px; overflow: hidden; }
  .bag-screen .modal-title { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 0 10px; margin-bottom: 8px; font-size: 1.15rem; }
  .bag-places { font-size: 0.85rem; white-space: nowrap; color: var(--parchment); }
  .bag-filters { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 6px; }
  .bag-filter {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: 44px;
    min-height: 44px;
    padding: 2px 6px;
    font-family: 'Cinzel', serif;
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--filter-color, var(--parchment));
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid var(--leather-light);
    border-radius: 6px;
    cursor: pointer;
    touch-action: manipulation;
  }
  .bag-filter.slot { flex: 1 1 0; flex-direction: column; gap: 0; }
  @media (max-width: 360px) {
    .bag-filter.slot { flex: 1 1 auto; padding-inline: 1px; }
  }
  .bag-filter.active { color: var(--bg-deep); background: var(--filter-color, var(--gold)); border-color: #ffe9a0; }
  .show-all { flex: none; }
  .bag-screen .modal-actions { margin-top: 10px; }
  .bag-dragon { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; text-align: left; font-size: 0.85rem; color: var(--parchment); }
  .bag-dragon img { width: 40px; height: 40px; image-rendering: pixelated; filter: var(--teinte,); }
  .bag-dragon img.secoue { animation: avale 0.5s ease-out; }
  .bag-dragon-text { display: flex; flex: 1; flex-direction: column; gap: 4px; min-width: 0; }
  .bag-dragon-gauge { display: block; height: 6px; overflow: hidden; background: rgba(0, 0, 0, 0.5); border-radius: 3px; }
  .bag-dragon-gauge span { display: block; height: 100%; background: var(--gold); transition: width 0.3s; }
  .bag-feed { flex: none; padding: 2px 10px; }
  .bag-help.faim { color: #ffb08a; }
  .relic-item:disabled { opacity: 0.45; cursor: default; }
  @keyframes avale {
    35% { transform: scale(1.35) rotate(-10deg); }
    70% { transform: scale(0.95) rotate(7deg); }
  }
  .bag-rangement { max-height: 30vh; overflow-y: auto; }
  .bag-note { margin-bottom: 8px; padding: 8px; font-size: 0.88rem; color: var(--parchment); background: rgba(47, 111, 196, 0.25); }
  .bag-list { display: flex; flex: 1; flex-direction: column; gap: 14px; min-height: 0; overflow-y: auto; text-align: left; }
  .bag-list > * { flex: none; }
  .bag-help { font-size: 0.85rem; text-align: center; color: var(--parchment-dim); }
  .relic-empty { padding: 12px 8px; font-size: 0.9rem; text-align: center; color: var(--parchment-dim); }
  .bag-slot { display: flex; flex-direction: column; gap: 4px; }

  .bag-worn {
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 6px 8px;
    overflow: hidden;
    background: var(--bg-deep);
    border: 2px solid var(--relic-color);
    border-radius: 6px;
  }
  .bag-worn-line { display: flex; align-items: center; gap: 10px; }
  .bag-worn-body { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
  .bag-worn-slot {
    font-family: 'Cinzel', serif;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--parchment-dim);
  }
  .bag-worn-name { font-family: 'Cinzel', serif; font-size: 0.86rem; line-height: 1.2; color: var(--parchment); }
  .bag-worn-rarity { margin-left: 6px; font-size: 0.75rem; color: var(--relic-color); }
  .bag-worn-effect { font-size: 0.84rem; font-weight: 600; color: var(--relic-color); }
  .bag-worn-empty { font-size: 0.82rem; font-style: italic; color: var(--parchment-dim); }
  .bag-none { font-size: 0.8rem; font-style: italic; text-align: center; color: var(--parchment-dim); }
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

  .relic-sacrifice {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    padding: 4px 8px;
    font-family: 'EB Garamond', Georgia, serif;
    font-size: 0.95rem;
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

  .relic-item {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    padding: 3px 8px 3px 4px;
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
  .relic-item.best { border: 2px solid #7fd66a; background: rgba(127, 214, 106, 0.1); }
  .relic-item.fused { animation: fusedItem 0.8s ease-in-out 2; }
  @keyframes fusedItem {
    50% { background: rgba(212, 175, 55, 0.3); box-shadow: 0 0 16px 3px var(--relic-color); }
  }
  .relic-item-info { display: flex; flex: 1; flex-direction: column; min-width: 0; line-height: 1.2; }
  .relic-item-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; }
  .relic-item-name { font-family: 'Cinzel', serif; font-size: 0.86rem; line-height: 1.2; color: var(--parchment); }
  .relic-item-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 10px; }
  .relic-item-effect { font-size: 0.8rem; font-weight: 600; color: var(--relic-color); }
  .relic-item-count { margin-left: 4px; font-family: 'Cinzel', serif; font-size: 1.05rem; font-weight: 700; color: var(--gold); }
  .relic-best { font-family: 'Cinzel', serif; font-size: 0.75rem; font-weight: 700; color: #7fd66a; }
  .relic-verdict { font-size: 0.82rem; font-weight: 700; color: var(--parchment-dim); }
  .relic-verdict.mieux, .relic-verdict.libre { color: #7fd66a; }
  .relic-verdict.moins { color: #ff8a7a; }
  .relic-famille { font-size: 0.82rem; font-weight: 700; color: var(--gold); }
  .relic-famille.perte { color: #ff8a7a; }
  .relic-item.armed { background: rgba(216, 101, 47, 0.25); border-color: #ff9a2e; }
  .relic-item-confirm { font-size: 0.82rem; font-weight: 700; color: #ffd9b0; }

  .mythic-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 10px 8px;
    text-align: center;
    background: linear-gradient(to bottom, #2c1242, #17091f);
    border: 2px solid #b14cff;
    border-radius: 8px;
    box-shadow: 0 0 12px rgba(177, 76, 255, 0.55);
  }
  .mythic-recipe { display: flex; align-items: center; justify-content: center; gap: 6px; }
  .mythic-arrow { font-size: 1.3rem; color: #d9a8ff; }
  .mythic-title { font-family: 'Cinzel', serif; font-size: 0.95rem; font-weight: 700; color: #d9a8ff; }
  .mythic-text { font-size: 0.9rem; line-height: 1.25; color: var(--parchment); }
  .mythic-note { font-size: 0.82rem; line-height: 1.2; color: var(--parchment-dim); }
  .mythic-fuse {
    width: 100%;
    min-height: 48px;
    font-family: 'Cinzel', serif;
    font-size: 1.05rem;
    font-weight: 800;
    color: #fff;
    background: linear-gradient(to bottom, #b14cff, #6b1fb0);
    border: 2px solid #e9d2ff;
    border-radius: 8px;
    cursor: pointer;
    touch-action: manipulation;
  }
  .bag-power { font-size: 0.8rem; line-height: 1.2; color: #d9a8ff; }

  @media (prefers-reduced-motion: reduce) {
    .relic-item.fused { animation: none; }
  }
</style>
