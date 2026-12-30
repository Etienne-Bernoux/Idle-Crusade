<script>
  import { formatNumber } from '../lib/format.js'
  import { SABLIER } from '../lib/regles.js'
  import { POUVOIRS } from '../lib/pouvoirs.js'

  export let reste = 0
  export let taille = 1
  export let base = 1
  export let tickMs = 800
  export let gele = false
  export let garde = 0
  export let recu = 0

  $: secondes = Math.ceil(reste * tickMs / 1000)
  $: part = Math.max(0, Math.min(1, reste / taille))
  $: facteur = Math.round(taille / base)
  $: partGardee = taille === base ? Math.max(0, reste - (taille - garde)) / taille : 0
</script>

<div class="sablier" class:presse={!gele && part <= 0.25} class:gele role="timer" aria-label="{SABLIER.nom} : {formatNumber(secondes)} secondes{gele ? ', gelé' : ''}">
  <span class="sablier-icone">{gele ? POUVOIRS.armure.sprite : SABLIER.sprite}</span>
  <span class="sablier-barre">
    <span style="width: {part * 100}%"></span>
    {#if partGardee > 0}<i style="left: {(part - partGardee) * 100}%; width: {partGardee * 100}%"></i>{/if}
  </span>
  <span class="sablier-temps">{formatNumber(secondes)}&#8239;s</span>
  {#if facteur > 1}<span class="sablier-double">×{formatNumber(facteur)}</span>{/if}
  {#if recu}<span class="sablier-recu">{POUVOIRS.amulette.sprite} +{formatNumber(Math.ceil(recu * tickMs / 1000))}&#8239;s</span>{/if}
</div>

<style>
  .sablier { display: flex; align-items: center; gap: 6px; width: 100%; line-height: 1; }
  .sablier-icone { font-size: 1rem; }
  .sablier-barre {
    position: relative;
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
  .sablier-barre i { position: absolute; top: 0; bottom: 0; background: #b14cff; transition: left 0.3s linear, width 0.3s linear; }
  .sablier-recu { font-weight: 700; font-size: 0.95rem; color: #d9a8ff; white-space: nowrap; text-shadow: 0 1px 2px #000; }
  .sablier.gele .sablier-barre { border-color: #9fdcff; }
  .sablier.gele .sablier-barre span { background: #9fdcff; }
  .sablier.gele .sablier-temps { color: #9fdcff; }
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
    .sablier-barre span, .sablier-barre i { transition: none; }
  }
</style>
