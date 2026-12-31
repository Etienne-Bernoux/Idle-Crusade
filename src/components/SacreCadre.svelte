<div class="sacre-cadre" aria-hidden="true">
  <span class="sacre-lueur"></span>
  {#each ['hg', 'hd', 'bg', 'bd'] as coin (coin)}
    <svg class="sacre-coin {coin}" viewBox="0 0 40 40">
      <path d="M2 38 V8 Q2 2 8 2 H38 L30 8 H14 Q8 8 8 14 V30 Z" fill="#d4af37" stroke="#3a1450" stroke-width="1.5" />
      <path d="M13 13 L21 15 L15 21 Z" fill="#c77dff" />
      <circle cx="8" cy="8" r="3.4" fill="#c77dff" stroke="#fff3c4" stroke-width="1" />
    </svg>
  {/each}
</div>

<style>
  .sacre-cadre {
    position: absolute;
    inset: 4px 4px 0;
    z-index: 1;
    pointer-events: none;
    border: 2px solid var(--gold);
    border-radius: 8px;
    box-shadow: 0 0 0 3px var(--etoile-legende), inset 0 0 0 2px rgba(199, 125, 255, 0.85);
  }
  .sacre-lueur {
    position: absolute;
    inset: 0;
    border-radius: 6px;
    box-shadow: inset 0 0 34px 6px rgba(199, 125, 255, 0.55), inset 0 0 12px rgba(255, 215, 90, 0.5);
    animation: respire 4s ease-in-out infinite;
  }
  .sacre-coin { position: absolute; width: 48px; height: 48px; }
  .hg { top: -4px; left: -4px; }
  .hd { top: -4px; right: -4px; transform: scaleX(-1); }
  .bg { bottom: -4px; left: -4px; transform: scaleY(-1); }
  .bd { bottom: -4px; right: -4px; transform: scale(-1); }
  @keyframes respire {
    50% { opacity: 0.45; }
  }
  @media (max-width: 600px) {
    .sacre-cadre { inset: 3px 3px 0; }
    .sacre-coin { width: 30px; height: 30px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .sacre-lueur { animation: none; }
  }
</style>
