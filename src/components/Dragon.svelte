<script>
  import { crackStage } from '../lib/dragon.js'
  import { formatMult } from '../lib/format.js'

  export let size = null
  export let sprite
  export let breathing = false
  export let bosses = 0
  export let meals = 0
  export let tier = 0
  export let away = false
  export let gain = null
  export let rider = null

  $: cracks = crackStage(bosses)
</script>

<div class="dragon {size?.id ?? 'oeuf'}" class:breathing class:away data-taille={size?.id ?? 'oeuf'} data-ecailles={tier}
  data-fissures={size ? null : cracks} aria-hidden="true">
  {#key meals}
    <span class="corps" class:secoue={meals > 0}>
      <img class="bete" src={sprite} alt="" />
      {#if size && rider}
        <img class="cavalier" src={rider.sprite} alt="" data-cavalier={rider.id} />
      {/if}
      {#if !size && cracks}
        <svg class="fissures" viewBox="0 0 100 100">
          <path d="M52 9 L45 22 L55 31 L46 43 L53 50" />
          {#if cracks > 1}
            <path d="M46 43 L32 47 L27 60 L19 62" />
            <path d="M55 31 L68 38 L65 50 L80 57" />
            <path d="M53 50 L48 63 L58 72" />
          {/if}
        </svg>
      {/if}
    </span>
  {/key}
  {#if breathing}<span class="jet">🔥🔥🔥</span>{/if}
  {#if gain}
    {#key gain.key}<span class="gain">×{formatMult(gain.mult)} dégâts</span>{/key}
  {/if}
</div>

<style>
  .dragon {
    --part: 0.6;
    --halo: drop-shadow(1px 0 0 #fff6dc) drop-shadow(-1px 0 0 #fff6dc) drop-shadow(0 1px 0 #fff6dc) drop-shadow(0 -1px 0 #fff6dc) drop-shadow(0 0 7px rgba(255, 240, 200, 0.85));
    position: absolute;
    z-index: 3;
    top: 330px;
    right: calc(50% + 162px);
    width: min(136px * var(--part), (50% - 164px) * var(--part));
    aspect-ratio: 1;
    pointer-events: none;
    animation: plane 2.2s ease-in-out infinite;
  }
  .dragon::before {
    content: '';
    position: absolute;
    inset: 4%;
    border-radius: 50%;
    background: radial-gradient(closest-side, rgba(255, 246, 220, 0.5), rgba(255, 246, 220, 0));
  }
  .dragonnet { --selle-x: 6%; --selle-y: 18%; --selle-taille: 42%; }
  .drake { --part: 0.87; --selle-x: 30%; --selle-y: 24%; --selle-taille: 40%; }
  .grand { --part: 1; --selle-x: 33%; --selle-y: 21%; --selle-taille: 34%; }
  .oeuf { --part: 0.6; animation: none; }
  .oeuf::after {
    content: '';
    position: absolute;
    left: 8%;
    right: 8%;
    bottom: -5px;
    height: 10px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.6);
    box-shadow: 0 0 0 2px rgba(255, 246, 220, 0.45);
  }
  .away { visibility: hidden; }
  .corps { z-index: 1; position: relative; display: block; width: 100%; height: 100%; }
  .secoue { animation: secoue 0.6s ease-out 0.7s; }
  .bete {
    display: block;
    width: 100%;
    height: 100%;
    image-rendering: pixelated;
    filter: var(--teinte,) var(--halo);
  }
  .cavalier {
    position: absolute;
    left: var(--selle-x);
    top: var(--selle-y);
    width: var(--selle-taille);
    aspect-ratio: 1;
    object-fit: contain;
    image-rendering: pixelated;
    filter: var(--halo);
  }
  .breathing .bete { filter: var(--teinte,) var(--halo) drop-shadow(0 0 10px #ff9a2b) brightness(1.2); }
  .fissures {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    fill: none;
    stroke: #14210a;
    stroke-width: 5.5;
    stroke-linejoin: bevel;
    filter: drop-shadow(1px 1px 0 #ffe9a0);
  }
  .oeuf[data-fissures="2"] .corps { transform-origin: 50% 100%; animation: tremble 1.6s ease-in-out infinite; }
  .gain {
    position: absolute;
    z-index: 2;
    top: 100%;
    left: 50%;
    translate: -50% 0;
    white-space: nowrap;
    font-size: 0.95rem;
    font-weight: 700;
    color: #ffd75a;
    text-shadow: 0 0 3px #000, 0 1px 2px #000, 0 0 6px #000;
    animation: annonce 1.8s ease-out both;
  }
  @keyframes annonce {
    0% { opacity: 0; scale: 0.4; }
    20% { opacity: 1; scale: 1.3; }
    35%, 80% { opacity: 1; scale: 1; }
    100% { opacity: 0; }
  }
  .jet {
    position: absolute;
    top: 40%;
    left: 85%;
    white-space: nowrap;
    font-size: 1.1rem;
    letter-spacing: -0.2em;
    transform-origin: left center;
    rotate: -30deg;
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
  @keyframes secoue {
    20% { rotate: -12deg; scale: 1.15; }
    45% { rotate: 10deg; scale: 1.1; }
    70% { rotate: -6deg; }
  }
  @keyframes tremble {
    0%, 55%, 100% { rotate: 0deg; }
    62% { rotate: -9deg; }
    70% { rotate: 8deg; }
    78% { rotate: -6deg; }
    86% { rotate: 4deg; }
  }
  @media (min-width: 901px) and (max-width: 1040px) {
    .dragon { top: 300px; right: calc(50% + 124px); width: calc(56px * var(--part)); }
  }
  @media (max-width: 600px) {
    .dragon { --part: 0.6; top: 356px; right: 1px; width: calc(74px * var(--part)); }
    .dragonnet { --part: 0.76; --selle-x: 2%; --selle-y: 14%; --selle-taille: 49%; }
    .drake { --part: 0.88; --selle-x: 26%; --selle-y: 20%; --selle-taille: 48%; }
    .grand { --part: 1; --selle-x: 27%; --selle-y: 15%; --selle-taille: 46%; }
    .oeuf { --part: 0.6; }
    img { transform: scaleX(-1); }
    .cavalier { left: auto; right: var(--selle-x); }
    .gain { left: auto; right: 2px; translate: none; transform-origin: right center; }
    .jet { left: auto; right: 85%; transform-origin: right center; rotate: 30deg; }
  }
  @media (prefers-reduced-motion: reduce) {
    .dragon, .jet, .corps, .gain { animation: none !important; }
  }
</style>
