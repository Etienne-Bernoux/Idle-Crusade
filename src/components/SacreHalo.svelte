<div class="sacre-halo" aria-hidden="true">
  <span class="sacre-rayons"></span>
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
  .sacre-rayons, .sacre-nimbe { position: absolute; inset: 0; border-radius: 50%; }
  .sacre-rayons {
    background: repeating-conic-gradient(rgba(255, 215, 90, 0.5) 0 8deg, transparent 8deg 18deg, rgba(199, 125, 255, 0.55) 18deg 26deg, transparent 26deg 36deg);
    -webkit-mask: radial-gradient(circle, #000 22%, transparent 68%);
    mask: radial-gradient(circle, #000 22%, transparent 68%);
    animation: tourne 40s linear infinite;
  }
  .sacre-nimbe {
    background: radial-gradient(circle, rgba(255, 226, 140, 0.42) 0%, rgba(199, 125, 255, 0.28) 30%, transparent 58%);
    animation: respire 4s ease-in-out infinite;
  }
  @keyframes tourne {
    to { transform: rotate(360deg); }
  }
  @keyframes respire {
    50% { opacity: 0.55; }
  }
  @media (prefers-reduced-motion: reduce) {
    .sacre-rayons, .sacre-nimbe { animation: none; }
  }
</style>
