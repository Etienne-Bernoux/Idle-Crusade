<script>
  import { onMount } from 'svelte'

  export let ms = 0
  export let actif = false

  let reste = Math.ceil(ms / 1000)

  onMount(() => {
    const fin = performance.now() + ms
    const horloge = setInterval(() => reste = Math.max(0, Math.ceil((fin - performance.now()) / 1000)), 200)
    return () => clearInterval(horloge)
  })
</script>

<span class="recharge" class:actif>{reste} s</span>

<style>
  .recharge {
    position: absolute;
    inset: auto 0 4px;
    font-family: 'Cinzel', serif;
    font-size: 0.85rem;
    font-weight: 700;
    color: #fff;
    text-shadow: 0 1px 3px #000;
    pointer-events: none;
  }
  .actif {
    font-size: 1rem;
    color: var(--gold);
    text-shadow: 0 0 6px #000, 0 1px 3px #000;
  }
</style>
