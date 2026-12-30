<script>
  import { onMount } from 'svelte'
  import { BATTEMENT_MS, CRANS, POINTS_PAR_CRAN } from '../lib/rythme.js'

  const RAYON = 78
  const ECART = 9

  export let repere = 0
  export let points = 0
  export let ouverts = 1
  export let coup = null
  export let onde = 0
  export let boss = false
  export let away = false
  export let discret = false
  export let palier = 0

  let anneau
  let eclat
  let animations = []
  let fixe = false

  function point(degres) {
    const angle = (degres - 90) * Math.PI / 180
    return `${(RAYON * Math.cos(angle)).toFixed(2)} ${(RAYON * Math.sin(angle)).toFixed(2)}`
  }

  function arc(i) {
    const pas = 360 / CRANS.length
    return `M ${point(i * pas + ECART / 2)} A ${RAYON} ${RAYON} 0 0 1 ${point((i + 1) * pas - ECART / 2)}`
  }

  function caler(phase, liste) {
    liste.forEach(a => { a.startTime = phase })
  }

  function doubler(noeud) {
    const animation = noeud.animate([
      { transform: fixe ? 'scale(1)' : 'scale(1.3)', opacity: 0 },
      { opacity: 0.45, offset: 0.4 },
      { transform: 'scale(1)', opacity: 1 },
    ], { duration: BATTEMENT_MS, iterations: Infinity })
    animations = [...animations, animation]
    return {
      destroy() {
        animation.cancel()
        animations = animations.filter(a => a !== animation)
      },
    }
  }

  $: arcs = CRANS.map((c, i) => ({
    id: c.id,
    trace: arc(i),
    ouvert: i < ouverts,
    rempli: Math.min(POINTS_PAR_CRAN, Math.max(0, points - i * POINTS_PAR_CRAN)),
  }))
  $: comble = points > 0 && points >= ouverts * POINTS_PAR_CRAN
  $: phase = Math.round(repere % BATTEMENT_MS)
  $: caler(phase, animations)

  onMount(() => {
    fixe = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const zoom = n => fixe ? 'scale(1)' : `scale(${n})`
    const options = { duration: BATTEMENT_MS, iterations: Infinity }
    animations = [
      ...animations,
      anneau.animate([
        { transform: zoom(1.5), opacity: 0 },
        { opacity: 0.5, offset: 0.4 },
        { transform: zoom(1), opacity: 1 },
      ], options),
      eclat.animate([
        { transform: zoom(1), opacity: 1 },
        { transform: zoom(1.07), opacity: 0, offset: 0.32 },
        { transform: zoom(1.07), opacity: 0 },
      ], options),
    ]
    return () => animations.forEach(a => a.cancel())
  })
</script>

<svg class="tambour" class:boss class:away class:discret={discret && !points} class:comble class:transe={comble && ouverts === CRANS.length} class:tambours={palier >= 2}
  viewBox="-100 -100 200 200" role="img" aria-label="Cadence {points} sur {ouverts * POINTS_PAR_CRAN}"
  data-points={points} data-verdict={coup?.verdict} data-palier={palier}>
  <circle class="halo" r="83" />
  {#each arcs as a (a.id)}
    <path class="fond" class:ferme={!a.ouvert} d={a.trace} />
    {#if a.rempli}
      <path class="plein" d={a.trace} pathLength={POINTS_PAR_CRAN} stroke-dasharray="{a.rempli} 9" />
    {/if}
  {/each}
  <g class="eclat" bind:this={eclat}><circle r={RAYON} /></g>
  <g class="anneau" bind:this={anneau}><circle class="ombre" r={RAYON} /><circle r={RAYON} /></g>
  {#if coup}
    {#key coup.cle}<circle class="coup {coup.verdict}" r={RAYON} />{/key}
  {/if}
  {#if palier >= 2}
    <g class="baguettes" transform="translate(0 84)">
      {#each [-58, 58] as angle}
        <g transform="rotate({angle})">
          <path class="bord" d="M 0 34 L 0 -26" />
          <path d="M 0 34 L 0 -26" />
          <circle cx="0" cy="-32" r="10" />
        </g>
      {/each}
    </g>
  {/if}
  {#if palier >= 4}
    <g class="second" use:doubler><circle r="93" /></g>
    {#if coup && coup.verdict !== 'rate'}
      {#key coup.cle}
        <g class="etincelle" transform="translate(0 86)">
          {#each [0, 45, 90, 135, 180, 225, 270, 315] as angle}
            <g transform="rotate({angle})"><path d="M 0 -14 L 0 -30" /></g>
          {/each}
        </g>
      {/key}
    {/if}
  {/if}
  {#if onde}
    {#key onde}<circle class="onde" r={RAYON} />{/key}
  {/if}
</svg>

<style>
  .tambour {
    position: absolute;
    z-index: -1;
    top: 50%;
    left: 50%;
    width: 168px;
    height: 168px;
    transform: translate(-50%, -50%);
    overflow: visible;
    pointer-events: none;
    transition: opacity 0.25s;
  }
  .tambour.boss { width: 208px; height: 208px; }
  .tambour.discret { opacity: 0.65; }
  .tambour.away { opacity: 0.45; }
  circle, path { fill: none; stroke-linecap: round; }
  .halo { fill: rgba(255, 200, 70, 0.2); opacity: 0; transition: opacity 0.4s; }
  .comble .halo { opacity: 1; }
  .transe .halo { fill: rgba(255, 180, 40, 0.42); }
  .fond { stroke: rgba(12, 8, 4, 0.62); stroke-width: 11; }
  .fond.ferme { stroke: rgba(240, 225, 190, 0.3); stroke-width: 3; stroke-dasharray: 0.5 8; }
  .plein { stroke: #ffc93c; stroke-width: 7; transition: stroke-dasharray 0.15s; }
  .transe .plein { stroke: #fff0a8; }
  .anneau circle { stroke: #fff6dc; stroke-width: 4; }
  .anneau .ombre { stroke: rgba(0, 0, 0, 0.55); stroke-width: 8; }
  .eclat circle { stroke: #fff6dc; stroke-width: 9; }
  .tambours.comble .plein { stroke: #ff9a3d; }
  .tambours.comble .halo { fill: rgba(255, 154, 61, 0.42); }
  .baguettes .bord { stroke: #3a2412; stroke-width: 13; }
  .baguettes path { stroke: #e8c38a; stroke-width: 8; }
  .baguettes circle { fill: #ff9a3d; stroke: #3a2412; stroke-width: 3; }
  .second circle { stroke: #ff9a3d; stroke-width: 5; }
  .etincelle path { stroke: #ffd84a; stroke-width: 5; opacity: 0; animation: etincelle 0.4s ease-out; }
  @keyframes etincelle {
    0% { opacity: 1; transform: translateY(6px); }
    100% { opacity: 0; transform: translateY(-14px); }
  }
  .coup { opacity: 0; animation: frappe 0.45s ease-out; }
  .coup.parfait { stroke: #ffd84a; stroke-width: 16; }
  .coup.rythme { stroke: #fff6dc; stroke-width: 9; }
  .coup.rate { stroke: #8a8178; stroke-width: 7; stroke-dasharray: 26 22; animation: faux 0.4s ease-out; }
  .onde { stroke: #ffe28a; stroke-width: 12; opacity: 0; animation: onde 0.75s ease-out; }
  @keyframes frappe {
    0% { opacity: 1; transform: scale(1); }
    100% { opacity: 0; transform: scale(1.3); }
  }
  @keyframes faux {
    0% { opacity: 1; transform: scale(1) rotate(0); }
    30% { transform: scale(0.95) rotate(-7deg); }
    60% { transform: scale(0.92) rotate(6deg); }
    100% { opacity: 0; transform: scale(0.88) rotate(0); }
  }
  @keyframes onde {
    0% { opacity: 1; transform: scale(1); stroke-width: 18; }
    100% { opacity: 0; transform: scale(4); stroke-width: 3; }
  }
  @media (prefers-reduced-motion: reduce) {
    .etincelle { display: none; }
    .coup, .coup.rate { animation: fondu 0.45s ease-out; }
    .onde { animation: fondu 0.75s ease-out; }
    @keyframes fondu {
      0% { opacity: 1; }
      100% { opacity: 0; }
    }
  }
</style>
