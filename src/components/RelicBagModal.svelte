<script>
  import { fade } from 'svelte/transition'
  import RelicIcon from './RelicIcon.svelte'
  import ForgeFx from './ForgeFx.svelte'
  import { formatMult, formatNumber } from '../lib/format.js'
  import { RARITIES, SACRIFICE_COUNT, RELIQUE_SLOTS, SLOT_LABELS, SLOT_ICONS, effectLabel } from '../lib/reliques.js'
  import { rankCandidates, VERDICTS } from '../lib/relique-compare.js'
  import { lignesRangement } from '../lib/rangement.js'

  export let dorment = false
  export let rows = []
  export let items = []
  export let rangement = null
  export let fx = null
  export let onSacrifice = () => {}
  export let onEquip = () => {}
  export let onClose = () => {}

  const CONFIRM_MS = 4000

  let armed = null
  let armedId = 0

  $: fused = new Set((rangement?.fusions ?? []).map(f => `${f.defId}:${f.relic.rarity}`))
  $: rowBySlot = Object.fromEntries(rows.map(r => [r.slot, r]))
  $: sections = RELIQUE_SLOTS
    .map(slot => ({ slot, row: rowBySlot[slot], list: rankCandidates(rowBySlot[slot], items.filter(i => i.slot === slot)) }))
    .filter(s => s.row || s.list.length)

  function pick(item) {
    const row = rowBySlot[item.slot]
    const myId = ++armedId
    if (row?.level > 0 && armed !== item.key) {
      armed = item.key
      setTimeout(() => { if (myId === armedId) armed = null }, CONFIRM_MS)
      return
    }
    armed = null
    onEquip(item.relic)
  }

  const bonus = (effect) => `+${formatMult(effect.pct)}${effectLabel(effect)}`
</script>

<div class="modal-backdrop" transition:fade={{ duration: 200 }}>
  <div class="modal wide bag-screen">
    <div class="modal-title display">🎒 Sac de reliques</div>

    {#if dorment}
      <div class="bag-note">💤 Ton Serment les endort : aucun effet pendant cette Croisade.</div>
    {/if}

    {#if rangement}
      <div class="bag-note bag-rangement" role="status">
        {#each lignesRangement(rangement) as ligne}<div>{ligne}</div>{/each}
      </div>
    {/if}

    <div class="bag-list">
      {#if !items.length}
        <div class="relic-empty">Tue des boss pour trouver des reliques 💀</div>
      {:else}
        <div class="bag-help">Touche une relique pour l'équiper.</div>
      {/if}

      {#each sections as { slot, row, list } (slot)}
        {@const hit = fx?.slot === slot ? fx : null}
        <section class="bag-slot" data-slot={slot}>
          <div class="bag-worn" style:--relic-color={row?.color ?? 'var(--leather-light)'}>
            <div class="bag-worn-line">
              {#if row?.relic}
                <RelicIcon def={row.def} rarity={row.relic.rarity} size={40} />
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
                {:else if row}
                  <span class="bag-worn-empty">emplacement vide</span>
                {:else}
                  <span class="bag-worn-empty">⛓️ fermé par le Vœu de Fer</span>
                {/if}
              </span>
            </div>
            {#if row?.copies >= SACRIFICE_COUNT}
              <button class="relic-sacrifice" on:click={() => onSacrifice(slot)}
                aria-label="Sacrifier {SACRIFICE_COUNT} copies de {row.def.name} : +{row.level} devient +{row.level + 1}">
                <span class="relic-sacrifice-count">×{formatNumber(row.copies)}</span>
                <span>🔥 Sacrifier {SACRIFICE_COUNT} copies</span>
                <span class="relic-sacrifice-gain">+1 🔨</span>
              </button>
            {/if}
            {#if hit}
              {#key hit.id}
                <ForgeFx {hit} />
              {/key}
            {/if}
          </div>

          {#each list as item, i (item.key)}
            <button class="relic-item" class:fused={fused.has(item.key)} class:armed={armed === item.key}
              class:best={i === 0 && item.verdict === 'mieux'}
              on:click={() => pick(item)} style:--relic-color={RARITIES[item.relic.rarity].color}>
              <RelicIcon def={item.def} rarity={item.relic.rarity} size={44} />
              <span class="relic-item-info">
                {#if i === 0 && item.verdict === 'mieux'}<span class="relic-best">⭐ Le meilleur</span>{/if}
                <span class="relic-item-name">
                  {item.def.name}
                  {#if item.level > 0}<span class="relic-line-level">+{item.level}</span>{/if}
                </span>
                <span class="relic-item-effect">{bonus(item.effect)} · {RARITIES[item.relic.rarity].label}</span>
                {#if armed === item.key}
                  <span class="relic-item-confirm">Touche encore pour ranger {row.def.name} +{row.level} (sa forge est gardée)</span>
                {:else if item.verdict}
                  <span class="relic-verdict {item.verdict}">
                    {VERDICTS[item.verdict].signe} {VERDICTS[item.verdict].texte}
                    {#if row.relic}<span class="relic-versus">(porté : {bonus(row.effect)})</span>{/if}
                  </span>
                {:else}
                  <span class="relic-verdict">⛓️ fermé</span>
                {/if}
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
  .bag-screen .modal-title { margin-bottom: 10px; }
  .bag-screen .modal-actions { margin-top: 10px; }
  .bag-rangement { max-height: 30vh; overflow-y: auto; }
  .bag-note { margin-bottom: 8px; padding: 8px; font-size: 0.88rem; color: var(--parchment); background: rgba(47, 111, 196, 0.25); }
  .bag-list { display: flex; flex: 1; flex-direction: column; gap: 14px; min-height: 0; overflow-y: auto; text-align: left; }
  .bag-list > * { flex: none; }
  .bag-help { font-size: 0.85rem; text-align: center; color: var(--parchment-dim); }
  .relic-empty { padding: 12px 8px; font-size: 0.9rem; text-align: center; color: var(--parchment-dim); }
  .bag-slot { display: flex; flex-direction: column; gap: 6px; }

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
  .relic-item.best { border: 2px solid #7fd66a; background: rgba(127, 214, 106, 0.1); }
  .relic-item.fused { animation: fusedItem 0.8s ease-in-out 2; }
  @keyframes fusedItem {
    50% { background: rgba(212, 175, 55, 0.3); box-shadow: 0 0 16px 3px var(--relic-color); }
  }
  .relic-item-info { display: flex; flex: 1; flex-direction: column; gap: 2px; min-width: 0; }
  .relic-item-name { font-family: 'Cinzel', serif; font-size: 0.86rem; line-height: 1.2; color: var(--parchment); }
  .relic-item-effect { font-size: 0.8rem; font-weight: 600; color: var(--relic-color); }
  .relic-item-count { margin-left: 4px; font-family: 'Cinzel', serif; font-size: 1.05rem; font-weight: 700; color: var(--gold); }
  .relic-best { font-family: 'Cinzel', serif; font-size: 0.75rem; font-weight: 700; color: #7fd66a; }
  .relic-verdict { font-size: 0.82rem; font-weight: 700; color: var(--parchment-dim); }
  .relic-verdict.mieux, .relic-verdict.libre { color: #7fd66a; }
  .relic-verdict.moins { color: #ff8a7a; }
  .relic-versus { margin-left: 4px; font-weight: 400; color: var(--parchment-dim); }
  .relic-item.armed { background: rgba(216, 101, 47, 0.25); border-color: #ff9a2e; }
  .relic-item-confirm { font-size: 0.82rem; font-weight: 700; color: #ffd9b0; }

  @media (prefers-reduced-motion: reduce) {
    .relic-item.fused { animation: none; }
  }
</style>
