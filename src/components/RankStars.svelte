<script>
  import { RANK_LEVELS } from '../lib/upgrades.js'

  export let rank = 0
  export let empty = true
  export let size = 12
  export let fourth = null

  $: shown = empty || fourth === 'awake' ? fourth : null
</script>

<span class="stars" role="img" aria-label="Rang {rank + (shown === 'awake' ? 1 : 0)} sur {RANK_LEVELS.length + (shown ? 1 : 0)}{shown === 'asleep' ? ', quatrième étoile endormie' : ''}" style:--taille="{size}px">
  {#each RANK_LEVELS as _, i}
    {#if empty || i < rank}<span class="star" class:won={i < rank}></span>{/if}
  {/each}
  {#if shown}<span class="star fourth {shown}"></span>{/if}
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
  .star.fourth { background: rgba(199, 125, 255, 0.3); }
  .star.fourth.asleep { background: rgba(199, 125, 255, 0.6); }
  .star.fourth.awake { background: var(--etoile-legende); }
</style>
