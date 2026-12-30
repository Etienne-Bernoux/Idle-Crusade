<svg class="faille-eclair" viewBox="0 0 100 200" aria-hidden="true">
  <path d="M 62 2 L 26 96 H 50 L 32 198 L 82 80 H 56 L 80 2 Z" />
</svg>

<style>
  .faille-eclair {
    position: absolute;
    z-index: 1;
    top: 50%;
    left: 50%;
    height: 176px;
    width: 88px;
    transform: translate(-50%, -50%);
    overflow: visible;
    pointer-events: none;
    filter: drop-shadow(0 0 8px #ff6a6a);
    animation: crepite 0.5s steps(2) infinite;
  }
  path { fill: #fff3b0; stroke: #ff6a6a; stroke-width: 5; stroke-linejoin: round; opacity: 0.85; }
  @keyframes crepite {
    0% { opacity: 1; }
    50% { opacity: 0.55; }
  }
  @media (prefers-reduced-motion: reduce) {
    .faille-eclair { animation: none; }
  }
</style>
