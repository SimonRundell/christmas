import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * Build-time site config (DESIGN.md 7.8). Read from `.config.json` at the
 * project root and baked into the bundle via `define`, so it is never
 * served to the browser as a file. Falls back to `.config.example.json`
 * so a fresh checkout without `.config.json` still builds.
 */
const configPath = fileURLToPath(new URL('./.config.json', import.meta.url))
const examplePath = fileURLToPath(new URL('./.config.example.json', import.meta.url))
let siteConfig
try {
  siteConfig = JSON.parse(readFileSync(configPath, 'utf-8'))
} catch {
  siteConfig = JSON.parse(readFileSync(examplePath, 'utf-8'))
}

const coreChallengePoints = 4 * 50 + 5 * 100 + 3 * 150
if (siteConfig.coreMaxPoints !== coreChallengePoints) {
  throw new Error(
    `.config.json coreMaxPoints (${siteConfig.coreMaxPoints}) does not match the sum of core challenge base points (${coreChallengePoints}).`,
  )
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    __SITE_CONFIG__: JSON.stringify(siteConfig),
  },
})
