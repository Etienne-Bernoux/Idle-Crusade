<script>
  import { onMount } from 'svelte'
  import { fly, fade } from 'svelte/transition'

  export let target = 'croisade'

  const LABELS = {
    croisade: 'Le héraut sonne : il est temps de partir en Croisade',
    legende: 'Le héraut sonne : il est temps d\'entrer dans la Légende',
  }
  const CRIS = { croisade: 'Pars en Croisade !', legende: 'Entre dans la Légende !' }
  const BULLE_MS = 6000
  const MARGE = 8

  let bulle = true

  function contenir(noeud) {
    const { left, right } = noeud.getBoundingClientRect()
    const decalage = Math.max(0, MARGE - left) - Math.max(0, right - (document.documentElement.clientWidth - MARGE))
    noeud.style.marginRight = `${-decalage}px`
  }

  onMount(() => {
    const fin = setTimeout(() => bulle = false, BULLE_MS)
    return () => clearTimeout(fin)
  })
</script>

<span
  class="herald"
  data-target={target}
  role="img"
  aria-label={LABELS[target]}
  title={LABELS[target]}
  in:fly|global={{ x: -14, duration: 500 }}
><span class="garde">💂</span>🎺</span>
{#if bulle}
  <span class="herald-bulle" aria-hidden="true" use:contenir out:fade={{ duration: 250 }}>{CRIS[target]}</span>
{/if}

<style>
  .herald {
    position: absolute;
    top: -9px;
    left: -10px;
    z-index: 2;
    padding: 0 3px;
    font-size: 0.8rem;
    line-height: 1.4;
    white-space: nowrap;
    background: var(--parchment);
    border: 1px solid var(--gold);
    border-radius: 10px;
    pointer-events: none;
  }
  .herald-bulle {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    z-index: 45;
    padding: 4px 10px;
    font-family: 'EB Garamond', Georgia, serif;
    font-size: 0.95rem;
    font-weight: 600;
    letter-spacing: 0;
    white-space: nowrap;
    color: var(--bg-deep);
    background: var(--parchment);
    border: 2px solid var(--gold);
    border-radius: 12px;
    box-shadow: 0 4px 10px var(--shadow);
    pointer-events: none;
  }
  @media (max-width: 900px) {
    .herald { top: -7px; left: -6px; padding: 0 1px; }
    .garde { display: none; }
  }
</style>
