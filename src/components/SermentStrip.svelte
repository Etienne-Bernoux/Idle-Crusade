<script>
  import Sceau from './Sceau.svelte'
  import { SERMENTS, cibleVisee, niveauSceau, sermentTenu } from '../lib/serments.js'

  export let serment
  export let sceaux = {}
  export let zonesCleared = 0

  $: def = SERMENTS[serment.id]
  $: cible = cibleVisee(serment, sceaux, zonesCleared)
  $: vise = Math.max(1, niveauSceau(serment.id, cible))
  $: tenu = sermentTenu(serment, zonesCleared)
</script>

<div class="serment" class:tenu style:--serment={def.couleur}>
  <Sceau id={serment.id} niveau={vise} />
  <span class="serment-corps">
    <span class="serment-nom">{def.name}<span class="serment-rappel">{tenu ? 'Tenu !' : def.rappel}</span></span>
    <span class="serment-barre" role="progressbar" aria-label="Zones vaincues sous Serment" aria-valuemin="0" aria-valuemax={cible}
      aria-valuenow={Math.min(zonesCleared, cible)}>
      <span class="serment-plein" style:width="{Math.min(100, zonesCleared / cible * 100)}%"></span>
    </span>
  </span>
  <span class="serment-cible">Zone {cible}</span>
</div>

<style>
  .serment {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    max-width: 480px;
    margin-top: 8px;
    padding: 4px 10px;
    border: 2px solid var(--serment);
    border-radius: 6px;
    background: rgba(20, 14, 8, 0.85);
    color: var(--parchment);
  }
  .serment > :global(.sceau) { height: 36px; width: auto; }
  .serment.tenu { border-color: var(--gold); }
  .serment-corps { display: flex; flex: 1; flex-direction: column; gap: 4px; min-width: 0; }
  .serment-nom { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 10px; font-size: 0.85rem; line-height: 1.2; font-weight: 600; }
  .serment-rappel { font-weight: 400; color: var(--parchment-dim); }
  .tenu .serment-rappel { font-weight: 600; color: var(--gold); }
  .serment-barre { display: block; height: 8px; border-radius: 4px; background: #0a0805; overflow: hidden; }
  .serment-plein { display: block; height: 100%; background: var(--serment); transition: width 0.3s; }
  .tenu .serment-plein { background: var(--gold); }
  @media (min-width: 601px) {
    .serment { padding: 2px 10px; border-width: 1px; }
    .serment > :global(.sceau) { height: 26px; }
    .serment-corps { flex-direction: row; align-items: center; gap: 12px; }
    .serment-nom { flex: none; }
    .serment-barre { flex: 1; }
  }
  .serment-cible { flex: none; font-family: 'Cinzel', serif; font-size: 0.9rem; font-weight: 700; color: var(--gold); }
</style>
