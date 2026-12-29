<script>
  import { formatNumber } from '../lib/format.js'
  import { SABLIER } from '../lib/regles.js'

  export let reste = 0
  export let taille = 1
  export let base = 1
  export let tickMs = 800

  $: secondes = Math.ceil(reste * tickMs / 1000)
  $: part = Math.max(0, Math.min(1, reste / taille))
  $: facteur = Math.round(taille / base)
</script>

<div class="sablier" class:presse={part <= 0.25} role="timer" aria-label="{SABLIER.nom} : {formatNumber(secondes)} secondes">
  <span class="sablier-icone">{SABLIER.sprite}</span>
  <span class="sablier-barre"><span style="width: {part * 100}%"></span></span>
  <span class="sablier-temps">{formatNumber(secondes)}&#8239;s</span>
  {#if facteur > 1}<span class="sablier-double">×{formatNumber(facteur)}</span>{/if}
</div>

<style>
  .sablier { display: flex; align-items: center; gap: 6px; width: 100%; line-height: 1; }
  .sablier-icone { font-size: 1rem; }
  .sablier-barre {
    flex: 1;
    height: 10px;
    background: #0a0805;
    border: 1px solid var(--gold);
    border-radius: 2px;
    overflow: hidden;
  }
  .sablier-barre span { display: block; height: 100%; background: var(--gold); transition: width 0.3s linear; }
  .sablier-temps, .sablier-double {
    font-weight: 700;
    font-size: 1.1rem;
    color: var(--gold);
    font-variant-numeric: tabular-nums;
    text-shadow: 0 1px 2px #000;
    white-space: nowrap;
  }
  .sablier-temps { min-width: 3.2em; text-align: right; }
  .sablier.presse .sablier-barre { border-color: var(--blood-bright); }
  .sablier.presse .sablier-barre span { background: var(--blood-bright); }
  .sablier.presse .sablier-temps { color: var(--blood-bright); }
  .sablier.presse { animation: presser 0.4s linear infinite; }
  @keyframes presser {
    25% { transform: translateX(-2px); }
    75% { transform: translateX(2px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .sablier.presse { animation: none; }
    .sablier-barre span { transition: none; }
  }
</style>
