<script>
  import { fly } from 'svelte/transition'

  export let target = 'croisade'

  const LABELS = {
    croisade: 'Le héraut sonne : il est temps de partir en Croisade',
    legende: 'Le héraut sonne : il est temps d\'entrer dans la Légende',
  }
</script>

<span
  class="herald"
  data-target={target}
  role="img"
  aria-label={LABELS[target]}
  title={LABELS[target]}
  in:fly|global={{ x: -14, duration: 500 }}
>💂🎺</span>

<style>
  .herald {
    flex: 0 0 auto;
    padding: 1px 5px;
    font-size: 1.15rem;
    line-height: 1.3;
    white-space: nowrap;
    background: var(--parchment);
    border: 1px solid var(--gold);
    border-radius: 12px;
  }
</style>
