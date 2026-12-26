<script>
  import { RANK_LEVELS } from '../lib/upgrades.js'

  export let rank = 0
  export let empty = true
  export let size = 12
</script>

<span class="stars" role="img" aria-label="Rang {rank} sur {RANK_LEVELS.length}" style:--taille="{size}px">
  {#each RANK_LEVELS as _, i}
    {#if empty || i < rank}<span class="star" class:won={i < rank}></span>{/if}
  {/each}
</span>

<style>
  .stars { display: inline-flex; gap: 2px; vertical-align: middle; }
  .star {
    width: var(--taille);
    height: var(--taille);
    background: rgba(232, 217, 184, 0.28);
    clip-path: polygon(50% 0, 63% 34%, 100% 38%, 72% 62%, 81% 100%, 50% 79%, 19% 100%, 28% 62%, 0 38%, 37% 34%);
  }
  .star.won { background: var(--gold); }
</style>
