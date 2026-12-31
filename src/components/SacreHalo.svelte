<div class="sacre-halo" aria-hidden="true">
  <span class="sacre-nimbe"></span>
</div>

<style>
  .sacre-halo {
    position: absolute;
    top: 50%;
    left: 50%;
    z-index: -1;
    width: min(440px, 96vw);
    aspect-ratio: 1;
    transform: translate(-50%, -50%);
    overflow: hidden;
    border-radius: 50%;
    pointer-events: none;
  }
  .sacre-nimbe { position: absolute; inset: 0; border-radius: 50%; }
  .sacre-nimbe {
    background: radial-gradient(circle, rgba(255, 226, 140, 0.22) 0%, rgba(199, 125, 255, 0.14) 30%, transparent 58%);
    animation: respire 4s ease-in-out infinite;
  }
  @keyframes respire {
    50% { opacity: 0.55; }
  }
  @media (prefers-reduced-motion: reduce) {
    .sacre-nimbe { animation: none; }
  }
</style>
