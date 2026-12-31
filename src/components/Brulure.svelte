<script>
  export let boss = false
</script>

<div class="brulure" class:boss aria-hidden="true">
  <span>🔥</span><span>🔥</span><span>🔥</span>
</div>

<style>
  .brulure {
    position: absolute;
    left: 50%;
    bottom: 0;
    display: flex;
    align-items: flex-end;
    transform: translateX(-50%);
    font-size: 2.1rem;
    pointer-events: none;
    z-index: 1;
    filter: drop-shadow(0 0 8px #ff6a00);
  }
  .brulure.boss { font-size: 2.8rem; }
  span { display: inline-block; animation: flambe 0.45s ease-in-out infinite alternate; transform-origin: bottom; }
  span:nth-child(2) { font-size: 1.35em; animation-delay: 0.15s; }
  span:nth-child(3) { animation-delay: 0.3s; }
  @keyframes flambe {
    from { scale: 0.85 0.9; }
    to { scale: 1.05 1.2; }
  }
  @media (prefers-reduced-motion: reduce) {
    span { animation: none; }
  }
</style>
