<script>
  export let flame = false
  export let spread = 1
  export let wait = 0
  export let centered = false

  const SPARKS = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2
    const reach = 34 + (i % 3) * 16
    return { x: Math.round(Math.cos(angle) * reach), y: Math.round(Math.sin(angle) * reach), delay: (i % 4) * 25 }
  })
</script>

{#each SPARKS as s, i (i)}
  <span class="spark" class:flame class:centered style:--x="{s.x * spread}px" style:--y="{s.y}px" style:--wait="{s.delay + wait}ms"></span>
{/each}

<style>
  .spark {
    position: absolute;
    width: 6px;
    height: 6px;
    background: #ffe27a;
    border-radius: 50%;
    box-shadow: 0 0 8px 2px #ff9a2e;
    opacity: 0;
    animation: spark 0.6s ease-out calc(160ms + var(--wait)) both;
  }
  .spark.flame { background: #ff8a3c; box-shadow: 0 0 9px 3px #d8321a; }
  .spark.centered { left: 50%; top: 50%; }
  @keyframes spark {
    0% { opacity: 1; transform: translate(0, 0) scale(1.3); }
    100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(0.3); }
  }
  @media (prefers-reduced-motion: reduce) {
    .spark { display: none; }
  }
</style>
