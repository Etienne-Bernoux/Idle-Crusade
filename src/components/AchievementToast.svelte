<!-- Notification d'un succès obtenu. Teintée par sa rareté. -->
<script>
  import { onMount } from 'svelte'
  import { fade } from 'svelte/transition'
  import { ACHIEVEMENT_RARITIES } from '../lib/achievements.js'
  import { formatExact } from '../lib/format.js'

  export let achievement
  export let onDone = () => {}

  const DUREE_MS = 3200
  const CIBLES = { dmgMult: 'Dégâts', goldMult: 'Or', relicMult: 'Effet des reliques', gloireMult: 'Gloire' }

  onMount(() => {
    const fin = setTimeout(onDone, DUREE_MS)
    return () => clearTimeout(fin)
  })

  $: rarity = ACHIEVEMENT_RARITIES[achievement.rarity]
</script>

<div class="achievement-toast" transition:fade={{ duration: 250 }} style:--ach-color={rarity.color}>
  <span class="achievement-toast-icon">{achievement.sprite}</span>
  <span class="achievement-toast-body">
    <span class="achievement-toast-title">{achievement.name}</span>
    <span class="achievement-toast-desc">{achievement.desc}</span>
    <span class="achievement-toast-gain">
      {CIBLES[achievement.stat]} +{formatExact((rarity.mult - 1) * 100)}&#8239;% pour toujours
    </span>
  </span>
</div>

<style>
  .achievement-toast {
    position: absolute;
    inset: -14px 0 0;
    z-index: 30;
    display: flex;
    gap: 0.5rem;
    align-items: center;
    width: fit-content;
    max-width: 100%;
    height: fit-content;
    margin: auto;
    padding: 2px 10px;
    border: 2px solid var(--ach-color, #d4af37);
    border-radius: 0.5rem;
    background: rgba(20, 14, 8, 0.96);
    box-shadow: 0 0 18px color-mix(in srgb, var(--ach-color, #d4af37) 45%, transparent);
    text-align: left;
    line-height: 1.2;
    pointer-events: none;
  }
  .achievement-toast-icon { font-size: 1.5rem; }
  .achievement-toast-body { display: flex; flex-direction: column; min-width: 0; }
  .achievement-toast-title { color: var(--ach-color, #d4af37); font-weight: bold; font-size: 0.85rem; }
  .achievement-toast-desc { font-size: 0.8rem; opacity: 0.8; }
  .achievement-toast-gain { font-size: 0.75rem; }

  @media (max-width: 900px) {
    .achievement-toast-desc { display: none; }
  }
</style>
