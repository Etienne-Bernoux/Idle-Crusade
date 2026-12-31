<script>
  import { fade } from 'svelte/transition'
  import { fermable } from '../lib/modal.js'
  import { formatNumber } from '../lib/format.js'

  export let troupe
  export let onAnnuler = () => {}
  export let onDebloquer = () => {}
</script>

<div class="modal-backdrop" transition:fade={{ duration: 200 }} use:fermable={onAnnuler}>
  <div class="modal deblocage">
    <div class="modal-title display">🌟 {troupe.name}</div>
    <img class="deblocage-skin" src={troupe.spriteUrl} alt={troupe.skin} />
    <p>{troupe.desc}</p>
    <p>
      C'est la 4ᵉ étoile du {troupe.troopName}. Elle reste après Croisade et Légende, et se rallume
      dès que la troupe revient à trois étoiles.
    </p>
    <p>
      <strong>{formatNumber(troupe.cost)} points de Légende</strong>, dépensés pour de bon :
      la redistribution ne les rend pas.
    </p>
    <div class="modal-actions">
      <button class="modal-btn ghost" on:click={() => onAnnuler()}>Annuler</button>
      <button class="modal-btn primary" on:click={() => onDebloquer()}>Débloquer</button>
    </div>
  </div>
</div>

<style>
  .deblocage { text-align: center; }
  .deblocage-skin { width: 144px; height: 144px; object-fit: contain; image-rendering: pixelated; }
</style>
