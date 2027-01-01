import './app.css'
import App from './App.svelte'
import Rescue from './Rescue.svelte'
import { RESCUE_HASH } from './lib/rescue.js'

const Screen = location.hash === RESCUE_HASH ? Rescue : App

new Screen({
  target: document.getElementById('app'),
})

window.addEventListener('hashchange', () => {
  if (location.hash === RESCUE_HASH) location.reload()
})

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    await navigator.serviceWorker.register('./sw.js')
    const { active } = await navigator.serviceWorker.ready
    active.postMessage('precache')
  })
}
