<script>
  import { onMount, tick } from 'svelte'
  import { formatNumber } from '../lib/format.js'
  import { TREE } from '../lib/tree.js'
  import { NODE_IMAGES } from './node-images.js'
  import { branchView, focusOf, tabOf, TRUNK, DISC, DISC_TOP } from '../lib/tree-view.js'

  export let gloire = 0
  export let columns = []
  export let view = { nodes: [], edges: [] }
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

  const MYSTERY = '?'
  const COL_SPAN = 0.33
  const TRUNK_TOTAL = TREE.filter(n => !n.branch).length

  let tab = next ? tabOf(next) : TRUNK
  let canvasEl
  let width = 0
  let settled = null

  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const xOf = (node, width) => width * (0.5 + node.col * COL_SPAN)
  const yOf = node => node.top + DISC_TOP + DISC / 2

  function limbPath({ a, b }, width) {
    const [x1, y1, x2, y2] = [xOf(a, width), yOf(a), xOf(b, width), yOf(b)]
    const bend = (y1 + y2) / 2
    return `M ${x1} ${y1} C ${x1} ${bend}, ${x2} ${bend}, ${x2} ${y2}`
  }

  const lit = node => node.state === 'owned' || node.level > 0
  const isFresh = (node, settled) => !!settled && lit(node) && !settled.includes(node.id)

  async function goTo(node, behavior = 'auto') {
    if (!node) return
    settled = null
    onSelect(node.id)
    tab = tabOf(node)
    await tick()
    canvasEl?.querySelector(`[data-node="${node.id}"]`)?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : behavior })
  }

  function openTab(id) {
    goTo(focusOf(branchView(view, id).nodes.filter(n => tabOf(n) === id)))
  }

  function acquire(buy) {
    settled = view.nodes.filter(n => n.state === 'owned').map(n => n.id)
    buy()
  }

  onMount(() => goTo(next))

  $: branch = branchView(view, tab)
  $: common = view.nodes.filter(n => tabOf(n) === TRUNK)
  $: tabs = [
    { id: TRUNK, name: 'Tronc', sprite: '🌳', color: 'var(--gold)', depth: common.filter(n => n.state === 'owned').length, total: TRUNK_TOTAL },
    ...columns,
  ].map(t => ({ ...t, ready: view.nodes.some(n => n.affordable && tabOf(n) === t.id) }))
  $: nextPart = next ? Math.min(1, gloire / next.cost) : 0
</script>

<div class="modal tree-phone">
  <div class="top">
    <div class="modal-title display">🌳 Arbre de Gloire</div>
    <div class="forge-gloire" aria-label="{formatNumber(gloire)} Gloire à dépenser">🏆 {formatNumber(gloire)}</div>
    <button class="modal-btn ghost close" aria-label="Fermer" on:click={() => onClose()}>✕</button>
  </div>

  <div class="tabs">
    {#each tabs as t (t.id)}
      <button class="tab" class:ready={t.ready} aria-pressed={t.id === tab} style:--branch-color={t.color}
        style:--part={t.depth / t.total} aria-label="{t.name} {t.depth}/{t.total}" on:click={() => openTab(t.id)}>
        <span class="tab-ring"><span class="tab-icon">{t.sprite}</span></span>
        <span class="tab-name">{t.name}</span>
        <span class="tab-depth">{t.depth}/{t.total}{#if t.echoLevel}{' '}∞{t.echoLevel}{/if}</span>
      </button>
    {/each}
  </div>

  {#if dort}
    <div class="tree-asleep" role="status">💤 Ton Serment endort l'Arbre : aucun bonus jusqu'à la fin de ce Serment. Tes achats restent.</div>
  {/if}

  <div class="tree-canvas" bind:this={canvasEl} bind:clientWidth={width}>
    <p class="ground">Conservé d'une Croisade à l'autre, perdu en entrant dans la Légende</p>
    <div class="limbs" role="group" aria-label="Arbre de Gloire" style:height="{branch.height}px">
      <svg {width} height={branch.height} aria-hidden="true">
        {#each branch.edges as e (e.from + '>' + e.to)}
          <path class="limb" class:owned={e.owned} class:open={e.open} class:flowing={isFresh(e.b, settled)}
            data-edge="{e.from}>{e.to}"
            style:--edge-color={e.color} style:--girth="{Math.max(5, 11 - e.b.row)}px" d={limbPath(e, width)} pathLength="1" />
        {/each}
      </svg>
      {#each branch.nodes as n (n.id)}
        <button
          class="phone-node {n.state}"
          class:solo={n.solo}
          class:affordable={n.affordable}
          class:selected={selected?.id === n.id}
          class:keystone={n.keystone}
          class:echo={n.echo}
          class:bloom={isFresh(n, settled)}
          data-node={n.id}
          style:--node-color={n.color}
          style:left="{xOf(n, width)}px"
          style:top="{n.top}px"
          aria-label={n.state === 'mystery' ? 'Nœud mystère' : n.name}
          on:click={() => onSelect(n.id)}
        >
          {#key n.level}
            <span class="disc">{#if n.state === 'mystery'}{MYSTERY}{:else}{#if NODE_IMAGES[n.id]}<img class="node-image" src={NODE_IMAGES[n.id]} alt="" />{:else}{n.sprite}{/if}{/if}</span>
          {/key}
          {#if n.state !== 'mystery'}
            <span class="plate">
              <span class="node-name">{n.name}</span>
              {#if n.state === 'open'}
                <span class="node-price">🏆 {formatNumber(n.cost)}{#if n.level}{' '}· ∞{n.level}{/if}</span>
              {/if}
            </span>
          {/if}
        </button>
      {/each}
    </div>
  </div>

  <div class="dock">
    <div class="dock-row">
      {#if next}
        <button class="next-node" class:ready={next.affordable} style:--node-color={next.color}
          aria-label="{next.affordable ? 'À ta portée' : 'Prochain nœud'} : {next.name}" on:click={() => goTo(next, 'smooth')}>
          <span class="next-node-sprite">{#if NODE_IMAGES[next.id]}<img class="node-image" src={NODE_IMAGES[next.id]} alt="" />{:else}{next.sprite}{/if}</span>
          <span class="next-node-body">
            <span class="next-node-name"><small>{next.affordable ? 'À ta portée' : 'Prochain nœud'} · 🏆 {formatNumber(gloire)} / {formatNumber(next.cost)}</small> {next.name}</span>
            <span class="next-node-gauge"><span style:width="{nextPart * 100}%"></span></span>
          </span>
        </button>
      {/if}
      {#if buyable > 0}
        <button class="modal-btn primary tree-buy-all" aria-label="Tout acquérir · {buyable} {buyable > 1 ? 'nœuds' : 'nœud'}"
          on:click={() => acquire(onBuyAll)}>
          <span>Tout acquérir</span> <strong>×{buyable}</strong>
        </button>
      {/if}
    </div>

    <div class="tree-detail" class:duo={selected?.lot} style:--node-color={selected?.state === 'mystery' ? null : selected?.color}>
      {#if !selected}
        <div class="tree-detail-desc">Touche un nœud pour voir ce qu'il apporte.</div>
      {:else if selected.state === 'mystery'}
        <div class="tree-detail-text">
          <div class="tree-detail-name">Nœud mystère</div>
          <div class="tree-detail-desc">
            {selected.echo ? 'Complète la branche pour le découvrir.' : 'Acquiers un nœud voisin pour le découvrir.'}
          </div>
        </div>
        <div class="tree-detail-state">🔒{#if !selected.echo}{' '}🏆 {formatNumber(selected.reach)}<br>pour l'atteindre{/if}</div>
      {:else}
        <div class="tree-detail-text">
          <div class="tree-detail-name">{#if NODE_IMAGES[selected.id]}<img class="node-image inline" src={NODE_IMAGES[selected.id]} alt="" />{:else}{selected.sprite}{/if} {selected.name}{#if selected.echo && selected.level}{' '}· niveau {selected.level}{/if}</div>
          <div class="tree-detail-desc">{selected.desc}</div>
        </div>
        {#if selected.state === 'owned'}
          <div class="tree-detail-state acquired">✓ Acquis</div>
        {:else}
          <div class="buys">
            <button class="modal-btn primary buy" disabled={!selected.affordable}
              aria-label={selected.affordable ? `Acquérir · 🏆 ${formatNumber(selected.cost)}` : `Il te manque ${formatNumber(selected.cost - gloire)} Gloire`}
              on:click={() => acquire(() => selected.echo ? onEcho(selected.branch) : onBuy(selected.id))}>
              {#if selected.affordable}
                <span>Acquérir</span> <strong>🏆 {formatNumber(selected.cost)}</strong>
              {:else}
                <span>Il te manque</span> <strong>{formatNumber(selected.cost - gloire)} Gloire</strong>
              {/if}
            </button>
            {#if selected.lot}
              <button class="modal-btn ghost echo-max"
                aria-label="Max · +{formatNumber(selected.lot.levels)} niveaux · 🏆 {formatNumber(selected.lot.cost)}"
                on:click={() => acquire(() => onEchoMax(selected.branch))}>
                <span>⏫ Max +{formatNumber(selected.lot.levels)}</span> <strong>🏆 {formatNumber(selected.lot.cost)}</strong>
              </button>
            {/if}
          </div>
        {/if}
      {/if}
    </div>
  </div>
</div>

<style>
  .tree-phone {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 600px;
    height: 100vh;
    height: 100dvh;
    max-height: none;
    padding: 6px 8px max(8px, env(safe-area-inset-bottom));
    overflow: hidden;
    border-width: 0;
    border-radius: 0;
  }

  .top { display: flex; align-items: center; gap: 8px; }
  .tree-asleep { padding: 4px 8px; font-size: 0.82rem; line-height: 1.25; text-align: center; color: var(--parchment); background: rgba(47, 111, 196, 0.25); border-radius: 4px; }
  .modal-title { flex: 1; min-width: 0; margin: 0; font-size: clamp(0.82rem, 4.4vw, 1.05rem); text-align: left; white-space: nowrap; }
  .forge-gloire { margin: 0; font-size: 1.05rem; white-space: nowrap; }
  .close { flex: 0 0 44px; padding: 0; }

  .tabs { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; }
  .tab {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 5px 0 4px;
    font: inherit;
    line-height: 1.15;
    color: var(--parchment-dim);
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid transparent;
    border-radius: 10px;
    cursor: pointer;
  }
  .tab[aria-pressed='true'] {
    background: color-mix(in srgb, var(--branch-color) 26%, #17110c);
    border-color: var(--branch-color);
  }
  .tab-ring {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background:
      radial-gradient(circle, #17110c 0 14px, transparent 15px),
      conic-gradient(var(--branch-color) calc(var(--part) * 1turn), rgba(150, 105, 62, 0.35) 0);
  }
  .tab-icon { font-size: 1.05rem; line-height: 1; }
  .tab-name { margin-top: 3px; font-family: 'Cinzel', serif; font-size: 0.75rem; color: var(--parchment); }
  .tab-depth { font-size: 0.75rem; }
  .tab.ready::after {
    content: '';
    position: absolute;
    top: 3px;
    right: 3px;
    width: 11px;
    height: 11px;
    background: var(--gold);
    border: 2px solid #17110c;
    border-radius: 50%;
    animation: beacon 1.6s ease-in-out infinite;
  }
  @keyframes beacon { 50% { transform: scale(1.35); } }

  .tree-canvas {
    display: flex;
    flex: 1;
    flex-direction: column-reverse;
    min-height: 0;
    overflow: hidden auto;
    overscroll-behavior: contain;
    background: radial-gradient(ellipse at 50% 100%, rgba(212, 175, 55, 0.13), transparent 75%);
    border: 1px solid var(--leather);
    border-radius: 6px;
  }
  .ground {
    flex: none;
    margin: 0;
    padding: 5px 10px 7px;
    font-size: 0.75rem;
    color: var(--parchment-dim);
    border-top: 3px solid var(--leather);
  }
  .limbs { position: relative; flex: none; margin-top: 8px; }
  .limbs svg { position: absolute; inset: 0; overflow: visible; }

  .limb {
    fill: none;
    stroke: rgba(120, 82, 48, 0.8);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-dasharray: 0.02 0.07;
  }
  .limb.open { stroke: var(--edge-color); stroke-width: 4; stroke-opacity: 0.75; }
  .limb.owned {
    stroke: var(--edge-color);
    stroke-width: var(--girth);
    stroke-dasharray: 1;
    filter: drop-shadow(0 0 5px var(--edge-color));
  }
  .limb.flowing { animation: flow 0.7s ease-out; }
  @keyframes flow { from { stroke-dashoffset: 1; stroke: #fff; } to { stroke-dashoffset: 0; } }

  .phone-node {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    width: 33%;
    min-width: 44px;
    padding: 4px 0 0;
    font: inherit;
    color: var(--parchment);
    background: none;
    border: 0;
    transform: translateX(-50%);
    cursor: pointer;
    animation: sprout 0.4s ease-out;
  }
  .phone-node.solo { flex-direction: row; gap: 8px; width: calc(50% + 28px); transform: translateX(-28px); }
  @keyframes sprout { from { opacity: 0; } }

  .disc {
    display: grid;
    flex: none;
    place-items: center;
    width: 56px;
    height: 56px;
    font-size: 1.75rem;
    line-height: 1;
    background: #17110c;
    border: 3px solid var(--node-color);
    border-radius: 50%;
  }
  .plate {
    display: flex;
    flex-direction: column;
    max-width: 100%;
    padding: 2px 6px 3px;
    line-height: 1.12;
    background: rgba(20, 14, 9, 0.92);
    border-radius: 7px;
  }
  .solo .plate { text-align: left; }
  .node-name { font-family: 'Cinzel', serif; font-size: clamp(0.68rem, 3.4vw, 0.78rem); }
  .node-price { font-size: 0.8rem; color: var(--parchment-dim); }

  .mystery .disc {
    font-family: 'Cinzel', serif;
    font-size: 1.3rem;
    color: rgba(200, 178, 134, 0.8);
    border: 2px dashed rgba(150, 105, 62, 0.8);
  }
  .open:not(.affordable) .disc { color: rgba(255, 255, 255, 0.55); border-color: color-mix(in srgb, var(--node-color) 60%, #17110c); }
  .affordable .disc { animation: ember 1.8s ease-in-out infinite; }
  .affordable .node-price { color: var(--gold); font-weight: 700; }
  @keyframes ember {
    0%, 100% { box-shadow: 0 0 0 2px color-mix(in srgb, var(--node-color) 25%, transparent); }
    50% { box-shadow: 0 0 0 6px color-mix(in srgb, var(--node-color) 65%, transparent); }
  }
  .owned .disc {
    background: color-mix(in srgb, var(--node-color) 62%, #17110c);
    box-shadow: 0 0 12px var(--node-color);
  }
  .owned .node-name { color: color-mix(in srgb, var(--node-color) 55%, #fff); }
  .keystone:not(.mystery) .disc { border-color: var(--gold); }
  .echo:not(.mystery) .disc { border-style: double; border-width: 6px; }
  .selected .disc { outline: 3px solid var(--parchment); outline-offset: 2px; }
  .phone-node:focus-visible { outline: none; }
  .phone-node:focus-visible .disc { outline: 3px solid #fff; outline-offset: 2px; }
  .bloom .disc { animation: bloom 0.7s ease-out; }
  @keyframes bloom {
    0% { transform: scale(0.8); }
    35% { transform: scale(1.35); box-shadow: 0 0 0 22px color-mix(in srgb, var(--node-color) 35%, transparent), 0 0 40px var(--node-color); }
    100% { transform: scale(1); }
  }

  .dock { display: flex; flex-direction: column; gap: 6px; }
  .dock-row { display: flex; gap: 6px; }
  .next-node {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 9px;
    min-width: 0;
    min-height: 50px;
    padding: 4px 10px;
    text-align: left;
    color: var(--parchment);
    background: rgba(0, 0, 0, 0.35);
    border: 2px solid var(--node-color);
    border-radius: 10px;
    cursor: pointer;
  }
  .next-node.ready { box-shadow: 0 0 12px var(--node-color); }
  .next-node-sprite { font-size: 1.6rem; line-height: 1; }
  .node-image { display: block; width: 1.2em; height: 1.2em; image-rendering: pixelated; }
  .node-image.inline { display: inline-block; vertical-align: -0.25em; }
  .open:not(.affordable) .node-image { opacity: 0.55; }
  .next-node-body { display: flex; flex: 1; flex-direction: column; gap: 4px; min-width: 0; }
  .next-node-name { font-family: 'Cinzel', serif; font-size: 0.82rem; line-height: 1.15; }
  .next-node-name small { display: block; font-size: 0.75rem; color: var(--gold); }
  .next-node-gauge { height: 6px; overflow: hidden; background: #0a0805; border-radius: 3px; }
  .next-node-gauge span { display: block; height: 100%; background: var(--gold); transition: width 0.3s; }

  .tree-buy-all, .buy, .echo-max { display: flex; flex: none; flex-direction: column; align-items: center; justify-content: center; line-height: 1.2; }
  .tree-buy-all { width: 84px; padding: 4px; font-size: 0.75rem; }
  .tree-buy-all strong { font-size: 0.95rem; }

  .tree-detail {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 104px;
    padding: 8px 10px;
    text-align: left;
    background: #17110c;
    border: 1px solid var(--node-color, var(--leather));
    border-radius: 10px;
  }
  .tree-detail-text { flex: 1; min-width: 0; }
  .tree-detail-name { font-family: 'Cinzel', serif; font-size: 0.95rem; color: var(--node-color, var(--parchment)); }
  .tree-detail-desc { margin-top: 3px; font-size: 0.86rem; line-height: 1.2; color: var(--parchment); }
  .tree-detail-state { flex: none; font-size: 0.82rem; text-align: center; color: var(--parchment-dim); }
  .tree-detail-state.acquired { width: 96px; font-family: 'Cinzel', serif; color: var(--gold); }
  .buy { width: 112px; min-height: 64px; padding: 6px; font-size: 0.86rem; }
  .buy strong { font-size: 1.05rem; }
  .buys { display: flex; flex: none; flex-direction: column; gap: 4px; }
  .duo .buy, .echo-max { width: 112px; height: 44px; min-height: 44px; padding: 2px 4px; }
  .echo-max { font-size: 0.8rem; white-space: nowrap; }
  .echo-max strong { font-size: 0.95rem; }

  @media (max-height: 640px) {
    .tree-phone { gap: 5px; }
    .tab { padding: 4px 0 3px; }
    .tab-depth { display: none; }
    .tree-detail { height: 92px; padding: 4px 10px; }
  }
  .tree-detail.duo { height: 104px; padding-block: 4px; }
  @media (max-height: 480px) and (min-width: 560px) {
    .tree-phone {
      display: grid;
      grid-template: auto auto minmax(0, 1fr) / minmax(0, 1fr) 320px;
      max-width: none;
    }
    .tree-canvas { grid-area: 1 / 1 / 4 / 2; }
    .dock { justify-content: flex-end; }
  }
  @media (prefers-reduced-motion: reduce) {
    .phone-node, .affordable .disc, .bloom .disc, .limb.flowing, .tab.ready::after { animation: none; }
  }
</style>
