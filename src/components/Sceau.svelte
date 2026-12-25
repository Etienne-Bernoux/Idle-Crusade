<script>
  import { SERMENTS } from '../lib/serments.js'

  export let id
  export let niveau = 0
  export let etoiles = 0
  export let taille = null

  const EMBLEMES = {
    pelerin: ['.#.#.#.', '#.#.#.#', '#.#.#.#', '#######', '.#####.', '..###..', '.#####.'],
    mains: ['..#.#..', '#.#.#..', '#.#.#.#', '#####.#', '#######', '.#####.', '..###..'],
    solde: ['..###..', '.#...#.', '#..#..#', '#.###.#', '#..#..#', '.#...#.', '..###..'],
  }
  const TAILLES = [
    { l: 11, h: 12, bord: '#8a6236', pointe: '#8a6236' },
    { l: 11, h: 12, bord: '#8a6236', pointe: '#8a6236' },
    { l: 13, h: 15, bord: '#d5dde6', pointe: '#d5dde6' },
    { l: 14, h: 18, bord: '#ffd24a', pointe: '#ffd24a' },
  ]

  $: ({ l, h, bord, pointe } = TAILLES[niveau])
  $: couleur = niveau ? SERMENTS[id].couleur : '#4a4038'
  $: encre = niveau === 3 ? '#fff1b0' : niveau ? '#f2e3b3' : '#7a6c5c'
  $: ex = 4 + Math.floor((l - 7) / 2)
  $: ey = etoiles ? 7 : 6 + Math.floor((h - 9) / 2)
  $: pixels = EMBLEMES[id].flatMap((ligne, y) => [...ligne].flatMap((c, x) => (c === '#' ? [{ x: ex + x, y: ey + y }] : [])))
  $: queue = Math.floor(l / 3)
</script>

<svg class="sceau" class:vivant={niveau > 1} class:dore={niveau === 3} viewBox="0 0 18 28" width={taille && Math.round(taille * 18 / 28)} height={taille}
  shape-rendering="crispEdges" aria-hidden="true">
  <rect x="2" y="3" width="1" height="25" fill="#7a4f2a" />
  <rect x="3" y="3" width="1" height="25" fill="#4f3119" />
  <rect x="1" y="1" width="4" height="2" fill={pointe} />
  <rect x="2" y="0" width="2" height="4" fill={pointe} />
  <g class="toile">
    <rect x="4" y="4" width={l} height={h} fill={couleur} />
    <rect x="4" y={4 + h} width={queue} height="3" fill={couleur} />
    <rect x={4 + l - queue} y={4 + h} width={queue} height="3" fill={couleur} />
    <rect x="4" y={2 + h} width={l} height="2" fill="#000" opacity="0.18" />
    <rect x="4" y="4" width={l} height="1" fill={bord} />
    <rect x={3 + l} y="4" width="1" height={h + 3} fill={bord} />
    <rect x="4" y={6 + h} width={queue} height="1" fill={bord} />
    <rect x={4 + l - queue} y={6 + h} width={queue} height="1" fill={bord} />
    {#each pixels as p (`${p.x}:${p.y}`)}
      <rect x={p.x} y={p.y} width="1" height="1" fill={encre} />
    {/each}
    {#each Array(etoiles) as _, i (i)}
      <rect x={6 + i * 4} y="16" width="1" height="3" fill="#fff" />
      <rect x={5 + i * 4} y="17" width="3" height="1" fill="#fff" />
    {/each}
  </g>
</svg>

<style>
  .sceau { display: block; flex: none; max-width: 100%; overflow: visible; filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.7)); }
  .toile { transform-origin: 4px 4px; }
  .vivant .toile { animation: flotte 2.6s ease-in-out infinite; }
  .dore { animation: brille 2.6s ease-in-out infinite; }
  @keyframes flotte {
    0%, 100% { transform: skewY(0deg); }
    50% { transform: skewY(6deg); }
  }
  @keyframes brille {
    0%, 100% { filter: drop-shadow(0 0 1px rgba(255, 210, 74, 0.5)); }
    50% { filter: drop-shadow(0 0 6px rgba(255, 210, 74, 0.95)); }
  }
  @media (prefers-reduced-motion: reduce) {
    .vivant .toile, .dore { animation: none; }
  }
</style>
