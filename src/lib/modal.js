export function fermable(fond, fermer) {
  const retour = document.activeElement
  const fenetre = fond.querySelector('.modal')
  let appuiSurFond = false
  const appuyer = (e) => { appuiSurFond = e.target === fond }
  const cliquer = (e) => { if (appuiSurFond && e.target === fond) fermer() }
  const taper = (e) => { if (e.key === 'Escape') fermer() }

  fenetre.tabIndex = -1
  fenetre.focus({ preventScroll: true })
  fond.addEventListener('pointerdown', appuyer)
  fond.addEventListener('click', cliquer)
  window.addEventListener('keydown', taper)

  return {
    update(suivant) { fermer = suivant },
    destroy() {
      fond.removeEventListener('pointerdown', appuyer)
      fond.removeEventListener('click', cliquer)
      window.removeEventListener('keydown', taper)
      if (retour?.isConnected) retour.focus({ preventScroll: true })
    },
  }
}
