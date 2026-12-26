<script>
  import { formatMult } from '../lib/format.js'
  import { BONUS_MS, RECHARGE_MS, MANCHE_MS, tirMult, tirPret } from '../lib/tir.js'

  export let tir
  export let manche = null
  export let bloque = false
  export let tickMs
  export let onOuvrir

  $: mult = tirMult(tir)
  $: pret = tirPret(tir)
  $: etat = manche ? 'pause' : mult > 1 ? 'bonus' : pret ? 'pret' : 'recharge'
  $: secondes = Math.round((etat === 'bonus' ? tir.ticks : tir.recharge) * tickMs / 1000)
  $: horloge = secondes >= 60 ? `${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, '0')}` : `${secondes} s`
  $: part = etat === 'bonus' ? tir.ticks * tickMs / BONUS_MS
    : etat === 'recharge' ? 1 - tir.recharge * tickMs / RECHARGE_MS
    : etat === 'pause' ? 1 - manche.t / MANCHE_MS : 1
  $: titre = {
    pret: 'Pas de tir : à toi de tirer',
    pause: 'Pas de tir : reprendre ta manche',
    bonus: `Volée active : dégâts de l'armée ×${formatMult(mult)}, encore ${secondes} secondes`,
    recharge: `Pas de tir : prêt dans ${secondes} secondes`,
  }[etat]
</script>

<div class="tir" data-etat={etat}>
  <button class="tir-btn" style:--part="{Math.max(0, Math.min(1, part)) * 360}deg"
    disabled={bloque || etat === 'bonus' || etat === 'recharge'} on:click={onOuvrir} aria-label={titre} title={titre}>
    <span class="tir-fond">
      {#if etat === 'bonus'}
        <span class="tir-mult">×{formatMult(mult)}</span>
      {:else}
        <span class="tir-arc" aria-hidden="true">🏹</span>
      {/if}
    </span>
  </button>
  <span class="tir-mot">
    {#if etat === 'pret'}{tir.record ? 'Tir' : 'Nouveau !'}{:else if etat === 'pause'}Reprendre{:else}{horloge}{/if}
  </span>
</div>

<style>
  .tir {
    position: absolute;
    z-index: 3;
    left: calc(50% + 150px);
    top: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    width: 92px;
  }
  .tir-btn {
    width: 84px;
    height: 84px;
    padding: 5px;
    border: 0;
    border-radius: 50%;
    background: conic-gradient(var(--anneau) var(--part), rgba(0, 0, 0, 0.7) 0);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.7);
    --anneau: #ffd84a;
    cursor: pointer;
  }
  .tir-btn:disabled { cursor: default; }
  .tir-btn:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
  .tir-fond {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #8a5a2c, #3a2211);
  }
  .tir-arc { font-size: 2.4rem; line-height: 1; }
  .tir-mult { font-family: 'Cinzel', serif; font-weight: 700; font-size: 1.4rem; color: #2a1500; }
  .tir-mot {
    padding: 1px 8px;
    border-radius: 9px;
    background: rgba(0, 0, 0, 0.75);
    color: var(--parchment);
    font-size: 0.95rem;
    font-weight: 600;
    white-space: nowrap;
  }
  .tir[data-etat='recharge'] .tir-btn { --anneau: #8f7a4e; }
  .tir[data-etat='recharge'] .tir-fond { background: #2a2119; }
  .tir[data-etat='recharge'] .tir-arc { filter: grayscale(1); opacity: 0.45; }
  .tir[data-etat='pret'] .tir-btn, .tir[data-etat='pause'] .tir-btn { animation: appel 1.5s ease-in-out infinite; }
  .tir[data-etat='pret'] .tir-mot, .tir[data-etat='pause'] .tir-mot { background: var(--blood-bright); color: #fff; }
  .tir[data-etat='bonus'] .tir-fond { background: radial-gradient(circle at 35% 30%, #fff1a8, #e0a21c); }
  .tir[data-etat='bonus'] .tir-btn { --anneau: #ff8a2b; box-shadow: 0 0 22px 4px rgba(255, 200, 60, 0.75); }
  .tir[data-etat='bonus'] .tir-mot { color: #ffd84a; }
  @keyframes appel {
    50% { box-shadow: 0 0 20px 7px rgba(255, 216, 74, 0.75); }
  }
  .tir[data-etat='pret'] .tir-arc, .tir[data-etat='pause'] .tir-arc { animation: bande 1.5s ease-in-out infinite; }
  @keyframes bande { 50% { transform: scale(1.22) rotate(-8deg); } }
  @media (max-width: 900px) {
    .tir { left: auto; right: 12px; }
  }
  @media (max-width: 600px) {
    .tir { right: 6px; top: 268px; width: 72px; gap: 3px; }
    .tir-btn { width: 58px; height: 58px; padding: 4px; }
    .tir-arc { font-size: 1.65rem; }
    .tir-mult { font-size: 1rem; }
    .tir-mot { font-size: 0.8rem; padding: 0 6px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .tir .tir-btn, .tir .tir-arc { animation: none !important; }
  }
</style>
