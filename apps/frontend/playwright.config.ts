import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  outputDir: 'node_modules/.cache/playwright-results',
  webServer: {
    command: 'pnpm exec vite build && pnpm exec vite preview --host 127.0.0.1 --port 5194 --strictPort',
    url: 'http://127.0.0.1:5194',
  },
  use: { baseURL: 'http://127.0.0.1:5194' },
})
