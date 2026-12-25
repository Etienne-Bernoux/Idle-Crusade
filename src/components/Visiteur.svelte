<script>
  import { VISITEURS, dureeVisiteurMs } from '../lib/visiteur.js'

  export let id
  export let rang = 1
  export let onAttrape

  $: visiteur = VISITEURS[id]
</script>

<div class="ciel" style:--duree="{dureeVisiteurMs(id, rang)}ms">
  <button type="button" class="visiteur {id}" class:retour={rang % 2 === 0} data-visiteur={id} data-rang={rang} aria-label={visiteur.label} on:click={onAttrape}>
    <span class="corps">{visiteur.sprite}</span>
    {#if visiteur.charge}<span class="charge">{visiteur.charge}</span>{/if}
    {#if visiteur.chaine}<span class="rang">×{rang}</span>{/if}
  </button>
</div>

<style>
  .ciel {
    position: absolute;
    top: 52px;
    left: 0;
    right: 0;
    height: 112px;
    overflow: hidden;
    pointer-events: none;
    z-index: 9;
  }
  .visiteur {
    position: absolute;
    top: 8px;
    left: -48px;
    width: 96px;
    height: 96px;
    padding: 0;
    font-size: 4.2rem;
    line-height: 1;
    background: radial-gradient(circle, rgba(255, 240, 200, 0.3) 0%, transparent 70%);
    border: 0;
    border-radius: 50%;
    cursor: pointer;
    pointer-events: auto;
    touch-action: manipulation;
    animation: traversee var(--duree) linear 1 forwards;
  }
  .corps {
    display: block;
    filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.8));
  }
  .charge {
    position: absolute;
    right: 6px;
    bottom: 8px;
    font-size: 2rem;
  }
  .visiteur.retour {
    animation-direction: reverse;
  }
  .rang {
    position: absolute;
    right: 0;
    bottom: 4px;
    font-family: 'Cinzel', serif;
    font-weight: 800;
    font-size: 1.8rem;
    color: var(--gold);
    text-shadow: 0 0 4px #000, 2px 2px 0 #000;
  }
  .coq, .aigle {
    background: radial-gradient(circle, rgba(255, 150, 60, 0.6) 0%, transparent 70%);
  }
  .colombe {
    background: radial-gradient(circle, rgba(190, 225, 255, 0.55) 0%, transparent 70%);
  }
  .heron {
    background: radial-gradient(circle, rgba(255, 215, 80, 0.65) 0%, transparent 70%);
  }
  .heron .corps {
    filter: sepia(1) saturate(5) brightness(1.15) drop-shadow(0 0 10px #ffd84a);
  }
  @keyframes traversee {
    0% { left: -48px; top: 8px; opacity: 0; }
    6% { opacity: 1; }
    25% { top: 0; }
    50% { top: 16px; }
    75% { top: 0; }
    94% { opacity: 1; }
    100% { left: calc(100% - 48px); top: 8px; opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .visiteur {
      left: calc(50% - 48px);
      animation: none;
    }
  }
  :global(.pop.visiteur-pop) {
    width: max-content;
    max-width: 92%;
    text-align: center;
    color: var(--gold);
    font-size: 1.6rem;
    animation-duration: 2.2s;
  }
</style>
