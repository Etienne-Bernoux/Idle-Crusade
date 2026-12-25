import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { ouvrirLeJeu, attendre, apresRechargement } from './navigateur.js'

Given('j\'ai {nombre} or', function (or) {
  this.or = or
  this.partie = { ...this.partie, gold: or }
})

Given('mon record est la zone {int}', function (zone) {
  this.record = zone
  this.partie = { ...this.partie, deepestEver: zone }
})

Then('il me reste {nombre} or', function (or) {
  assert.equal(this.or, or)
})

Given('le jeu est ouvert', async function () {
  await ouvrirLeJeu(this)
})

When('je relance le jeu', async function () {
  await apresRechargement(this, () => this.page.reload())
})

When('j\'ouvre l\'écran {string}', async function (nom) {
  await attendre(this, async () => (await this.page.locator('.modal').count()) === 0, 'une fenêtre est restée ouverte')
  await this.page.locator('.header-btn', { hasText: nom }).click()
  await this.page.waitForSelector('.modal')
})

When('je clique sur {string}', async function (libelle) {
  await this.page.getByRole('button', { name: libelle }).first().click()
})

Then('l\'écran affiche {string}', async function (texte) {
  const visible = () => this.page.getByText(texte).first().isVisible()
  await attendre(this, visible, `« ${texte} » n'apparaît pas à l'écran`)
})
