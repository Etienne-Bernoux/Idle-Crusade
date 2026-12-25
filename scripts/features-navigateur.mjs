import { loadConfiguration, runCucumber } from '@cucumber/cucumber/api'

const [port, playwright, ...paths] = process.argv.slice(2)

if (!port || !playwright) {
  console.error('Usage : npm run features:navigateur -- <port> <chemin/vers/playwright/index.mjs> [features/domaine]')
  process.exit(2)
}

const { runConfiguration } = await loadConfiguration({ profiles: ['navigateur'], provided: { paths } })
const { success } = await runCucumber(runConfiguration)
process.exitCode = success ? 0 : 1
