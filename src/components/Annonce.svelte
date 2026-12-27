<script>
  export let texte
  export let duree = 2300
</script>

<div class="annonce visiteur-pop" class:longue={texte.length > 34} role="status" style:animation-duration="{duree}ms">{texte}</div>

<style>
  .annonce {
    position: absolute;
    inset: -14px 0 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2px 10px;
    border: 2px solid var(--gold);
    border-radius: 10px;
    background: #15100c;
    box-shadow: 0 0 16px rgba(255, 200, 40, 0.7);
    font-family: 'Cinzel', serif;
    font-weight: 800;
    font-size: clamp(1.1rem, 5.2vw, 1.8rem);
    line-height: 1.15;
    text-align: center;
    color: var(--gold);
    pointer-events: none;
    animation: annoncer 2.3s linear forwards;
  }
  .longue { font-size: clamp(1rem, 4.6vw, 1.3rem); }
  @keyframes annoncer {
    0% { opacity: 0; transform: scale(0.85); }
    6% { opacity: 1; transform: scale(1); }
    88% { opacity: 1; }
    100% { opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .annonce {
      animation: none;
    }
  }
</style>
