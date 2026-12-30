<script>
  import Sparks from './Sparks.svelte'
  import { formatNumber } from '../lib/format.js'

  export let hit
</script>

<span class="forge-fx {hit.kind}" class:big={hit.big} aria-hidden="true">
  <span class="forge-tool">{hit.kind === 'sacrifice' ? '🔥' : '🔨'}</span>
  <Sparks flame={hit.kind === 'sacrifice'} />
  <span class="forge-plus">+{formatNumber(hit.levels ?? 1)}</span>
</span>

<style>
  .forge-fx { position: absolute; left: 40px; top: 40px; z-index: 2; pointer-events: none; }
  .forge-tool {
    position: absolute;
    left: -8px;
    top: -34px;
    font-size: 2.3rem;
    line-height: 1;
    transform-origin: 90% 90%;
    animation: hammer 0.7s ease-in both;
  }
  .sacrifice .forge-tool { left: -20px; top: -20px; transform-origin: 50% 100%; animation: flame 0.9s ease-out both; }
  .forge-plus {
    position: absolute;
    left: 150px;
    top: -8px;
    font-family: 'Cinzel', serif;
    font-size: 1.6rem;
    font-weight: 800;
    color: #ffe27a;
    text-shadow: 0 0 10px #ff9a2e, 1px 1px 0 #000;
    animation: plus 0.9s ease-out 0.16s both;
  }
  .forge-fx.big::before {
    content: '';
    position: absolute;
    left: -400px;
    top: -400px;
    width: 800px;
    height: 800px;
    background: radial-gradient(circle, rgba(255, 233, 160, 0.95), rgba(255, 205, 80, 0.5) 30%, transparent 60%);
    opacity: 0;
    animation: glare 0.8s ease-out 0.16s;
  }
  @keyframes hammer {
    0% { opacity: 0; transform: rotate(50deg); }
    15% { opacity: 1; transform: rotate(60deg); }
    28% { transform: rotate(-25deg); }
    45% { transform: rotate(5deg); }
    75% { opacity: 1; }
    100% { opacity: 0; transform: rotate(20deg); }
  }
  @keyframes flame {
    0% { opacity: 0; transform: scale(0.4); }
    30% { opacity: 1; transform: scale(1.7); }
    100% { opacity: 0; transform: translateY(-26px) scale(1.2); }
  }
  @keyframes plus {
    0% { opacity: 0; transform: translateY(14px) scale(0.6); }
    25% { opacity: 1; transform: translateY(0) scale(1.3); }
    100% { opacity: 0; transform: translateY(-22px) scale(1); }
  }
  @keyframes glare {
    0% { opacity: 0; }
    20% { opacity: 1; }
    100% { opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .forge-tool { display: none; }
  }
</style>
