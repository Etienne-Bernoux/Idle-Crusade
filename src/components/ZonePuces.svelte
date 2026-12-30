<script>
  export let voeu = null
  export let voie = null
  export let regle = null
  export let cachees = false
</script>

{#if voeu || voie || regle}
  <div class="zone-puces" class:cachees>
    {#if regle}<span class="puce puce-regle">{regle.sprite} {regle.texte}{#if regle.plus}{' '}<span class="puce-plus">{regle.plus}</span>{/if}{#if regle.suite}{' '}{regle.suite}{/if}</span>{/if}
    {#if voeu}<span class="puce puce-voeu" title={voeu.renoncement}>{voeu.sprite} {voeu.name}</span>{/if}
    {#if voie}<span class="puce puce-voie" title={voie.desc}>{voie.sprite} {voie.nom}</span>{/if}
  </div>
{/if}

<style>
  .zone-puces { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; margin: 2px 0; }
  .zone-puces.cachees { visibility: hidden; }
  .puce {
    padding: 1px 8px;
    font-size: 0.75rem;
    white-space: nowrap;
    color: var(--parchment);
    background: rgba(0, 0, 0, 0.55);
    border: 1px solid var(--leather);
    border-radius: 999px;
  }
  .puce-voie { border-color: var(--gold); }
  .puce-regle { border-color: var(--gold); color: var(--gold); font-weight: 700; }
  .puce-plus { color: #d9a8ff; }
</style>
