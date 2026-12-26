<script>
  import { fade } from 'svelte/transition'
  import { fermable } from '../lib/modal.js'
  import { ACHIEVEMENT_RARITIES } from '../lib/achievements.js'
  import { achievementBoard, BONUS_LABELS } from '../lib/achievement-board.js'
  import { formatBonus, formatNumber } from '../lib/format.js'

  export let snapshot = {}
  export let earned = []
  export let onClose = () => {}

  $: board = achievementBoard(snapshot, earned)
  $: uniquesDone = board.uniques.filter(u => u.done)
  $: uniquesLeft = board.uniques.filter(u => !u.done)
</script>

<div class="modal-backdrop" transition:fade={{ duration: 200 }} use:fermable={onClose}>
  <div class="modal wide">
    <div class="modal-title display">🏅 Succès — {board.count.done} / {board.count.total}</div>

    <div class="achievement-bonus">
      {#if board.bonus.length}
        <span class="achievement-bonus-title">Tes succès multiplient :</span>
        {#each board.bonus as b (b.stat)}
          <span class="achievement-bonus-item"><span>{b.label}</span> <strong>×{formatBonus(b.value)}</strong></span>
        {/each}
      {:else}
        <span class="achievement-bonus-title">Aucun bonus encore : chaque succès en apporte un petit.</span>
      {/if}
    </div>

    <div class="achievement-grid">
      {#each board.open as f (f.id)}
        <div class="achievement" style:--ach-color={ACHIEVEMENT_RARITIES[f.next.rarity].color}>
          <div class="achievement-head">
            <span class="achievement-title">{f.sprite} {f.title}</span>
            <span class="achievement-count">{f.done.length} / {f.total} obtenus</span>
          </div>
          <span class="achievement-desc">Prochain : {f.next.desc}</span>
          <div class="achievement-progress">
            <span class="achievement-bar"><span style:width="{f.ratio * 100}%"></span></span>
            <span class="achievement-value">{formatNumber(f.current)} / {formatNumber(f.target)}</span>
          </div>
          <span class="achievement-reward">
            {ACHIEVEMENT_RARITIES[f.next.rarity].label} · ×{formatBonus(ACHIEVEMENT_RARITIES[f.next.rarity].mult)} {BONUS_LABELS[f.next.stat]}
          </span>
          {#if f.done.length}
            <details>
              <summary>{f.done.length > 1 ? `Voir les ${f.done.length} obtenus` : 'Voir le succès obtenu'}</summary>
              <ul>{#each f.done as a (a.id)}<li>{a.name}</li>{/each}</ul>
            </details>
          {/if}
        </div>
      {/each}

      <div class="achievement-section">Exploits uniques : {uniquesDone.length} / {board.uniques.length}</div>
      {#each uniquesLeft as a (a.id)}
        <div class="achievement" style:--ach-color={ACHIEVEMENT_RARITIES[a.rarity].color}>
          <span class="achievement-title">🔒 {a.name}</span>
          <span class="achievement-desc">{a.desc}</span>
          <span class="achievement-reward">
            {ACHIEVEMENT_RARITIES[a.rarity].label} · ×{formatBonus(ACHIEVEMENT_RARITIES[a.rarity].mult)} {BONUS_LABELS[a.stat]}
          </span>
        </div>
      {/each}
      {#if uniquesDone.length}
        <details class="achievement-section">
          <summary>Exploits obtenus ({uniquesDone.length})</summary>
          <ul>{#each uniquesDone as a (a.id)}<li>{a.sprite} {a.name}</li>{/each}</ul>
        </details>
      {/if}
      {#if board.complete.length}
        <details class="achievement-section">
          <summary>Familles complètes ({board.complete.length})</summary>
          <ul>{#each board.complete as f (f.id)}<li>{f.sprite} {f.title} : {f.total} / {f.total}</li>{/each}</ul>
        </details>
      {/if}
    </div>

    <div class="modal-actions">
      <button class="modal-btn ghost" on:click={onClose}>Fermer</button>
    </div>
  </div>
</div>

<style>
  .achievement-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(14rem, 100%), 1fr));
    align-items: start;
    gap: 0.5rem;
    max-height: 55vh;
    overflow-y: auto;
    padding-right: 0.25rem;
    text-align: left;
  }
  .achievement {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    min-width: 0;
    padding: 0.55rem 0.65rem;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 0.4rem;
  }
  .achievement-head { display: flex; justify-content: space-between; align-items: baseline; gap: 0.5rem; }
  .achievement-title { font-weight: bold; }
  .achievement-count { flex: none; font-size: 0.75rem; opacity: 0.75; }
  .achievement-desc { font-size: 0.8rem; opacity: 0.85; }
  .achievement-progress { display: flex; align-items: center; gap: 0.5rem; }
  .achievement-bar { flex: 1; height: 0.45rem; border-radius: 999px; background: rgba(255, 255, 255, 0.12); overflow: hidden; }
  .achievement-bar span { display: block; height: 100%; background: var(--gold, #d4af37); }
  .achievement-value { flex: none; font-size: 0.78rem; }
  .achievement-reward { font-size: 0.72rem; color: var(--ach-color, #d4af37); }
  .achievement-section { grid-column: 1 / -1; font-weight: bold; font-size: 0.85rem; }
  summary { display: flex; align-items: center; min-height: 44px; cursor: pointer; font-size: 0.8rem; opacity: 0.85; }
  summary::before { content: '▸'; margin-right: 0.4rem; }
  details[open] summary::before { content: '▾'; }
  ul { margin: 0; padding-left: 1.2rem; font-size: 0.8rem; font-weight: normal; }

  .achievement-bonus { display: flex; flex-direction: column; gap: 0.2rem; margin-bottom: 0.6rem; font-size: 0.82rem; text-align: left; }
  .achievement-bonus-title { opacity: 0.75; }
  .achievement-bonus-item { display: flex; justify-content: space-between; gap: 0.6rem; }
  .achievement-bonus-item strong { color: var(--gold, #d4af37); }

  @media (max-width: 560px) {
    .achievement-grid { grid-template-columns: 1fr; max-height: 50vh; }
  }
</style>
