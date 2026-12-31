<script>
  import { afterUpdate, onMount, tick } from 'svelte'
  import { fade } from 'svelte/transition'
  import { fermable } from '../lib/modal.js'
  import { formatNumber } from '../lib/format.js'
  import { NODE_R } from '../lib/tree-view.js'
  import { NODE_IMAGES } from './node-images.js'
  import ArbreTelephone from './ArbreTelephone.svelte'

  export let gloire = 0
  export let columns = []
  export let view = { nodes: [], edges: [], half: 0, echoRing: 0 }
  export let next = null
  export let selected = null
  export let onSelect = () => {}
  export let onBuy = () => {}
  export let onEcho = () => {}
  export let onEchoMax = () => {}
  export let buyable = 0
  export let onBuyAll = () => {}
  export let onClose = () => {}
  export let dort = false

  const PRICE_PX = 11.3
  const PRICE_UNITS = 11.52
  const MYSTERY = '?'
  const desktop = window.matchMedia('(min-width: 901px)')

  let phone = !desktop.matches
  let canvasEl
  let shownHalf = 0
  let priceSize = PRICE_UNITS

  function fitPrices() {
    if (!canvasEl) return
    const scale = canvasEl.querySelector('svg').clientWidth / (view.half * 2)
    if (scale) priceSize = Math.max(PRICE_UNITS, PRICE_PX / scale)
  }

  function watchSize(node) {
    const observer = new ResizeObserver(fitPrices)
    observer.observe(node)
    return { destroy: () => observer.disconnect() }
  }

  function centreOn(node = { cx: 0, cy: 0 }, behavior = 'auto') {
    if (!canvasEl) return
    const svg = canvasEl.querySelector('svg').getBoundingClientRect()
    const frame = canvasEl.getBoundingClientRect()
    const scale = svg.width / (view.half * 2)
    canvasEl.scrollTo({
      left: canvasEl.scrollLeft + svg.left + (node.cx + view.half) * scale - frame.left - frame.width / 2,
      top: canvasEl.scrollTop + svg.top + (node.cy + view.half) * scale - frame.top - frame.height / 2,
      behavior,
    })
  }

  onMount(() => {
    const onResize = () => { phone = !desktop.matches }
    desktop.addEventListener('change', onResize)
    tick().then(() => {
      shownHalf = view.half
      centreOn(next ?? undefined)
    })
    return () => desktop.removeEventListener('change', onResize)
  })

  afterUpdate(() => {
    if (!canvasEl || !shownHalf || shownHalf === view.half) return
    const grown = view.half - shownHalf
    shownHalf = view.half
    canvasEl.scrollLeft += grown
    canvasEl.scrollTop += grown
  })

  function showNext() {
    onSelect(next.id)
    centreOn(next, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')
  }

  function onNodeKeydown(event, id) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onSelect(id)
  }

  $: nextPart = next ? Math.min(1, gloire / next.cost) : 0
</script>

<div class="modal-backdrop" class:phone transition:fade={{ duration: 200 }} use:fermable={onClose}>
  {#if phone}
    <ArbreTelephone {gloire} {columns} {view} {next} {selected} {onSelect} {onBuy} {onEcho} {onEchoMax} {buyable} {onBuyAll} {onClose} {dort} />
  {:else}
    <div class="modal tree-modal">
      <div class="modal-title display">🌳 Arbre de Gloire</div>
      <div class="scope-note">
        Payé en <strong>Gloire</strong> · effets globaux · <strong>conservé d'une Croisade à l'autre, perdu en entrant dans la Légende</strong>
      </div>
      <div class="forge-gloire">🏆 {formatNumber(gloire)} à dépenser</div>
      {#if dort}
        <div class="tree-asleep" role="status">💤 Ton Serment endort l'Arbre : aucun bonus jusqu'à la fin de ce Serment. Tes achats restent.</div>
      {/if}

      <div class="branch-legend">
        {#each columns as col (col.id)}
          <div class="branch-chip" style:--branch-color={col.color}>
            <span class="branch-chip-icon">{col.sprite}</span>
            <span class="branch-chip-name">{col.name}</span>
            <span class="branch-chip-depth">{col.depth}/{col.total}{#if col.echoLevel}{' '}∞ {col.echoLevel}{/if}</span>
          </div>
        {/each}
      </div>

      <div class="tree-body">
        {#if next}
          <button class="next-node" class:ready={next.affordable} style:--node-color={next.color} on:click={showNext}>
            <span class="next-node-sprite">{#if NODE_IMAGES[next.id]}<img class="node-image" src={NODE_IMAGES[next.id]} alt="" />{:else}{next.sprite}{/if}</span>
            <span class="next-node-body">
              <span class="next-node-name">{next.affordable ? 'À ta portée' : 'Prochain nœud'} : {next.name}</span>
              <span class="next-node-gauge"><span style:width="{nextPart * 100}%"></span></span>
              <span class="next-node-cost">🏆 {formatNumber(gloire)} / {formatNumber(next.cost)}</span>
            </span>
          </button>
        {/if}

        <div class="tree-canvas" bind:this={canvasEl} use:watchSize style:--price-size="{priceSize}px">
          <svg viewBox="{-view.half} {-view.half} {view.half * 2} {view.half * 2}" width={view.half * 2} height={view.half * 2}
            role="group" aria-label="Arbre de Gloire">
            {#if view.echoRing}
              <circle class="echo-ring" r={view.echoRing} />
            {/if}
            {#each view.edges as e (e.from + '>' + e.to)}
              <line class="tree-edge" class:owned={e.owned} class:open={e.open} style:--edge-color={e.color}
                x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} />
            {/each}

            {#each view.nodes as n (n.id)}
              <g
                class="tree-node-g {n.state}"
                class:affordable={n.affordable}
                class:selected={selected?.id === n.id}
                class:keystone={n.keystone}
                class:echo={n.echo}
                data-node={n.id}
                style:--node-color={n.color}
                transform="translate({n.cx},{n.cy})"
                role="button"
                tabindex="0"
                aria-label={n.state === 'mystery' ? 'Nœud mystère' : n.name}
                on:click={() => onSelect(n.id)}
                on:keydown={(ev) => onNodeKeydown(ev, n.id)}
              >
                <circle class="tree-node-halo" r={NODE_R + 5} />
                <circle class="tree-node-circle" r={n.state === 'mystery' ? NODE_R - 6 : NODE_R} />
                {#if n.state !== 'mystery' && NODE_IMAGES[n.id]}
                  <image class="tree-node-glyph" href={NODE_IMAGES[n.id]} x={-NODE_R * 0.7} y={-NODE_R * 0.7} width={NODE_R * 1.4} height={NODE_R * 1.4} />
                {:else}
                  <text class="tree-node-glyph" text-anchor="middle" dominant-baseline="central">{n.state === 'mystery' ? MYSTERY : n.sprite}</text>
                {/if}
                {#if n.echo && n.level && n.state === 'open'}
                  <text class="tree-node-price" text-anchor="middle" y={NODE_R + 14}>∞ {n.level}</text>
                {:else if n.state === 'open'}
                  <text class="tree-node-price" text-anchor="middle" y={NODE_R + 14}>{formatNumber(n.cost)}</text>
                {/if}
              </g>
            {/each}
          </svg>
        </div>

        <div class="tree-detail">
          {#if !selected}
            <div class="tree-detail-hint">Touche un nœud pour voir ce qu'il apporte.</div>
          {:else if selected.state === 'mystery'}
            <div class="tree-detail-head"><span class="tree-detail-name">Nœud mystère</span></div>
            <div class="tree-detail-desc">
              {selected.echo ? 'Complète la branche pour le découvrir.' : 'Acquiers un nœud voisin pour le découvrir.'}
            </div>
            <div class="tree-detail-state">🔒 Verrouillé{#if !selected.echo}{' '}· 🏆 {formatNumber(selected.reach)} pour l'atteindre{/if}</div>
          {:else}
            <div class="tree-detail-head" style:--node-color={selected.color}>
              <span class="tree-detail-sprite">{#if NODE_IMAGES[selected.id]}<img class="node-image" src={NODE_IMAGES[selected.id]} alt="" />{:else}{selected.sprite}{/if}</span>
              <span class="tree-detail-name">{selected.name}</span>
              {#if selected.echo && selected.level}<span class="tree-detail-limb">niveau {selected.level}</span>{/if}
              {#if selected.limbName}<span class="tree-detail-limb">{selected.limbName}</span>{/if}
            </div>
            <div class="tree-detail-desc">{selected.desc}</div>
            {#if selected.state === 'owned'}
              <div class="tree-detail-state acquired">✓ Acquis</div>
            {:else}
              <button class="modal-btn primary" disabled={!selected.affordable}
                on:click={() => selected.echo ? onEcho(selected.branch) : onBuy(selected.id)}>
                {#if selected.affordable}
                  Acquérir · 🏆 {formatNumber(selected.cost)}
                {:else}
                  Il te manque {formatNumber(selected.cost - gloire)} Gloire
                {/if}
              </button>
              {#if selected.lot}
                <button class="modal-btn ghost echo-max" on:click={() => onEchoMax(selected.branch)}>
                  ⏫ Max · +{formatNumber(selected.lot.levels)} niveaux · <span>🏆 {formatNumber(selected.lot.cost)}</span>
                </button>
              {/if}
            {/if}
          {/if}
        </div>

        <div class="modal-actions">
          {#if buyable > 0}
            <button class="modal-btn primary tree-buy-all" on:click={() => onBuyAll()}>
              ⚒ Tout acquérir · {buyable} {buyable > 1 ? 'nœuds' : 'nœud'}
            </button>
          {/if}
          <button class="modal-btn ghost" on:click={() => onClose()}>Fermer</button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .modal-backdrop.phone { align-items: stretch; padding: 0; }
  .tree-modal { max-width: 1000px; }
  .tree-asleep { margin-bottom: 8px; padding: 6px 12px; font-size: 0.9rem; color: var(--parchment); background: rgba(47, 111, 196, 0.25); border-radius: 4px; }

  .branch-legend { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-bottom: 10px; }
  .branch-chip {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    font-size: 0.78rem;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid var(--branch-color);
    border-radius: 999px;
  }
  .branch-chip-icon { font-size: 1rem; }
  .branch-chip-name { font-family: 'Cinzel', serif; color: var(--branch-color); }
  .branch-chip-depth { color: var(--parchment-dim); }

  .next-node {
    display: flex;
    align-items: center;
    gap: 12px;
    width: min(100%, 420px);
    min-height: 56px;
    margin: 0 auto 10px;
    padding: 6px 14px;
    text-align: left;
    color: var(--parchment);
    background: rgba(0, 0, 0, 0.35);
    border: 2px solid var(--node-color);
    border-radius: 10px;
    cursor: pointer;
  }
  .next-node.ready { box-shadow: 0 0 16px var(--node-color); }
  .next-node-sprite { font-size: 2rem; line-height: 1; }
  .node-image { display: block; width: 1.2em; height: 1.2em; image-rendering: pixelated; }
  .next-node-body { display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0; }
  .next-node-name { font-family: 'Cinzel', serif; font-size: 0.9rem; }
  .next-node-gauge { height: 8px; overflow: hidden; background: #0a0805; border-radius: 4px; }
  .next-node-gauge span { display: block; height: 100%; background: var(--gold); transition: width 0.3s; }
  .next-node-cost { font-size: 0.78rem; color: var(--gold); }

  .tree-canvas {
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: auto;
    max-height: 66vh;
    padding: 4px;
    background: radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.09), transparent 70%);
    border: 1px solid var(--leather);
    border-radius: 3px;
  }
  .tree-canvas svg { display: block; width: auto; height: auto; max-width: 100%; max-height: 64vh; }

  .echo-ring { fill: none; stroke: rgba(212, 175, 55, 0.45); stroke-width: 2; stroke-dasharray: 3 9; }

  .tree-edge { stroke: rgba(120, 82, 48, 0.75); stroke-width: 2.5; stroke-linecap: round; stroke-dasharray: 2 7; }
  .tree-edge.open { stroke: var(--edge-color); stroke-opacity: 0.7; stroke-dasharray: 5 5; }
  .tree-edge.owned {
    stroke: var(--edge-color);
    stroke-width: 4;
    stroke-dasharray: none;
    filter: drop-shadow(0 0 4px var(--edge-color));
  }

  .tree-node-g { cursor: pointer; animation: sprout 0.35s ease-out; }
  .tree-node-g:focus { outline: none; }
  .tree-node-g:focus-visible .tree-node-halo { stroke: var(--parchment); stroke-width: 2; }
  @keyframes sprout { from { opacity: 0; } }
  .tree-node-halo { fill: transparent; stroke: none; }
  .tree-node-circle { fill: #17110c; stroke: var(--node-color); stroke-width: 2; }
  .tree-node-glyph { font-size: 1.35rem; fill: var(--parchment); pointer-events: none; }
  .tree-node-price {
    font-family: 'Cinzel', serif;
    font-size: var(--price-size);
    fill: var(--parchment);
    pointer-events: none;
    paint-order: stroke;
    stroke: #0a0805;
    stroke-width: 3px;
  }

  .tree-node-g.mystery .tree-node-circle { stroke: rgba(150, 105, 62, 0.8); stroke-dasharray: 3 3; }
  .tree-node-g.mystery .tree-node-glyph { font-family: 'Cinzel', serif; font-size: 1rem; fill: rgba(200, 178, 134, 0.75); }

  .tree-node-g.open:not(.affordable) .tree-node-glyph { opacity: 0.55; }
  .tree-node-g.affordable .tree-node-halo {
    stroke: var(--node-color);
    stroke-width: 3;
    animation: nodePulse 1.8s ease-in-out infinite;
  }
  .tree-node-g.affordable .tree-node-price { fill: var(--gold); }
  @keyframes nodePulse {
    0%, 100% { stroke-opacity: 0.2; }
    50% { stroke-opacity: 0.9; }
  }

  .tree-node-g.owned .tree-node-circle {
    fill: color-mix(in srgb, var(--node-color) 62%, #17110c);
    filter: drop-shadow(0 0 7px var(--node-color));
  }
  .tree-node-g.keystone:not(.mystery) .tree-node-circle { stroke: var(--gold); stroke-width: 3.5; }
  .tree-node-g.echo .tree-node-circle { stroke-dasharray: 6 3; }

  .tree-node-g.selected .tree-node-halo {
    stroke: var(--parchment);
    stroke-width: 2.5;
    stroke-opacity: 1;
    animation: none;
  }

  .tree-detail {
    position: sticky;
    bottom: 0;
    min-height: 92px;
    margin-top: 10px;
    padding: 10px 12px;
    background: #17110c;
    border: 1px solid var(--leather);
    border-radius: 3px;
  }
  .tree-detail-head { display: flex; align-items: baseline; gap: 10px; justify-content: center; flex-wrap: wrap; }
  .tree-detail-sprite { font-size: 1.4rem; line-height: 1; }
  .tree-detail-name { font-family: 'Cinzel', serif; font-size: 1rem; color: var(--node-color, var(--parchment)); }
  .tree-detail-limb { font-size: 0.75rem; color: var(--parchment-dim); font-style: italic; }
  .tree-detail-desc { margin: 4px 0 10px; font-size: 0.9rem; color: var(--parchment); }
  .echo-max { display: block; margin: 8px auto 0; }
  .echo-max span { white-space: nowrap; }
  .tree-detail-state { font-size: 0.85rem; color: var(--parchment-dim); }
  .tree-detail-state.acquired { color: var(--gold); font-family: 'Cinzel', serif; }
  .tree-detail-hint { font-size: 0.85rem; color: var(--parchment-dim); font-style: italic; padding: 22px 0; }

  @media (min-width: 901px) {
    .tree-body {
      display: grid;
      grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr) 270px;
      column-gap: 14px;
    }
    .tree-canvas { grid-area: 1 / 1 / 4 / 2; }
    .next-node { grid-area: 1 / 2; width: 100%; }
    .tree-detail { grid-area: 2 / 2; position: static; margin: 0; }
    .tree-body .modal-actions { grid-area: 3 / 2; flex-direction: column; }
  }
  @media (prefers-reduced-motion: reduce) {
    .tree-node-g, .tree-node-g.affordable .tree-node-halo { animation: none; }
  }
</style>
