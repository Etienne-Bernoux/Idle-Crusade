<script>
  import { fade } from 'svelte/transition'
  import Couronne from './Couronne.svelte'
  import { formatExact } from '../lib/format.js'
  import { PANTHEON_MULT_SACRE } from '../lib/legende.js'
</script>

<div class="sacre-scene" role="status" transition:fade={{ duration: 400 }}>
  <div class="sacre-estrade">
    <span class="sacre-gloire"></span>
    <span class="sacre-eclat"></span>
    <span class="sacre-descente"><Couronne /></span>
  </div>
  <div class="sacre-mots">
    <div class="sacre-titre display">Le Sacre !</div>
    <div class="sacre-effet">Chaque niveau du Panthéon compte ×{formatExact(PANTHEON_MULT_SACRE)}</div>
  </div>
</div>

<style>
  .sacre-scene {
    position: fixed;
    inset: 0;
    z-index: 200;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    padding: 16px;
    overflow: hidden;
    pointer-events: none;
    text-align: center;
    background: radial-gradient(circle, #2c1245 0%, #150821 60%, #080410 100%);
  }
  .sacre-estrade { --couronne: 180px; position: relative; display: grid; place-items: center; grid-template: 240px / 240px; }
  .sacre-estrade > * { grid-area: 1 / 1; }
  .sacre-gloire {
    width: 360px;
    height: 360px;
    background: repeating-conic-gradient(rgba(255, 215, 90, 0.8) 0 9deg, transparent 9deg 30deg);
    -webkit-mask: radial-gradient(circle, #000 20%, transparent 70%);
    mask: radial-gradient(circle, #000 20%, transparent 70%);
    animation: parait 0.4s 1.1s both, tourne 9s linear infinite;
  }
  .sacre-eclat {
    width: 100vmax;
    height: 100vmax;
    background: radial-gradient(circle, #fff 0%, #ffd75a 18%, #c77dff 36%, transparent 65%);
    opacity: 0;
    animation: eclat 0.7s 1.05s both;
  }
  .sacre-descente {
    filter: drop-shadow(0 0 18px rgba(255, 215, 90, 0.9));
    animation: descend 1.1s cubic-bezier(0.3, 1.3, 0.5, 1) both;
  }
  .sacre-mots { position: relative; animation: parait 0.4s 1.3s both; }
  .sacre-titre { font-size: 2.8rem; font-weight: 800; color: var(--gold); text-shadow: 0 0 22px var(--etoile-legende), 2px 2px 0 #000; }
  .sacre-effet { font-size: 1.15rem; color: var(--parchment); }
  @keyframes descend {
    from { opacity: 0; transform: translateY(-60vh) scale(1.4); }
  }
  @keyframes eclat {
    30% { opacity: 1; }
    100% { opacity: 0; }
  }
  @keyframes parait {
    from { opacity: 0; }
  }
  @keyframes tourne {
    to { transform: rotate(360deg); }
  }
  @media (prefers-reduced-motion: reduce) {
    .sacre-gloire, .sacre-descente, .sacre-mots { animation: none; }
    .sacre-eclat { display: none; }
  }
</style>
