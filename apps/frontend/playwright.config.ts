import { defineConfig } from '@playwright/test'

const port = 65194
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  outputDir: 'node_modules/.cache/playwright-results',
  webServer: {
    command: `pnpm exec vite build --config tests/vite.config.ts && pnpm exec vite preview --config tests/vite.config.ts --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
  },
  use: { baseURL },
})
