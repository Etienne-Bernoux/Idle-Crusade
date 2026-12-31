<script>
  export let size
  export let sprite
  export let breathing = false
</script>

<div class="dragon {size.id}" class:breathing data-taille={size.id} aria-hidden="true">
  <img src={sprite} alt="" />
  {#if breathing}<span class="jet">🔥🔥🔥</span>{/if}
</div>

<style>
  .dragon {
    --taille: 52px;
    position: absolute;
    z-index: 3;
    bottom: 90px;
    right: calc(50% + 92px);
    width: var(--taille);
    height: var(--taille);
    pointer-events: none;
    animation: plane 2.2s ease-in-out infinite;
  }
  .drake { --taille: 68px; }
  .grand { --taille: 88px; }
  img {
    display: block;
    width: 100%;
    height: 100%;
    image-rendering: pixelated;
    filter: drop-shadow(0 6px 5px rgba(0, 0, 0, 0.7));
  }
  .breathing img { filter: drop-shadow(0 0 10px #ff9a2b) brightness(1.2); }
  .jet {
    position: absolute;
    top: 40%;
    left: 85%;
    white-space: nowrap;
    font-size: calc(var(--taille) / 4);
    letter-spacing: -0.2em;
    transform-origin: left center;
    rotate: 40deg;
    filter: drop-shadow(0 0 6px #ff6a00);
    animation: jaillit 0.65s ease-out both;
  }
  @keyframes jaillit {
    0% { opacity: 0; scale: 0.2; }
    30% { opacity: 1; }
    80% { opacity: 1; scale: 1.5; }
    100% { opacity: 0; scale: 1.7; }
  }
  @keyframes plane {
    50% { translate: 0 -8px; }
  }
  @media (max-width: 600px) {
    .dragon { right: auto; left: calc(50% + 76px); bottom: 60px; --taille: 44px; }
    .drake { --taille: 56px; }
    .grand { --taille: 72px; }
    img { transform: scaleX(-1); }
    .jet { left: auto; right: 85%; transform-origin: right center; rotate: -30deg; }
  }
  @media (prefers-reduced-motion: reduce) {
    .dragon, .jet { animation: none; }
  }
</style>
