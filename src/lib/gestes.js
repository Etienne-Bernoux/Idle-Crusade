const TOUCHES = [' ', 'Enter']

export function gesteDeFrappe(noeud, options) {
  let { frapper, reveiller } = options
  let pointe = false

  const auPointeur = e => {
    if (e.button !== 0) return
    pointe = true
    frapper(e.timeStamp)
  }
  const auClic = e => {
    if (pointe && e.detail > 0) reveiller()
    else frapper(e.timeStamp)
    pointe = false
  }
  const pourMoi = e => TOUCHES.includes(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey
    && (e.target === noeud || (e.key === ' ' && e.target === document.body && !document.querySelector('.modal-backdrop')))
  const aLAppui = e => {
    if (!pourMoi(e)) return
    e.preventDefault()
    if (!e.repeat) frapper(e.timeStamp)
  }
  const auRelache = e => { if (e.key === ' ' && e.target === noeud) e.preventDefault() }

  noeud.addEventListener('pointerdown', auPointeur)
  noeud.addEventListener('click', auClic)
  window.addEventListener('keydown', aLAppui)
  noeud.addEventListener('keyup', auRelache)
  return {
    update(suivantes) { ({ frapper, reveiller } = suivantes) },
    destroy() {
      noeud.removeEventListener('pointerdown', auPointeur)
      noeud.removeEventListener('click', auClic)
      window.removeEventListener('keydown', aLAppui)
      noeud.removeEventListener('keyup', auRelache)
    },
  }
}
