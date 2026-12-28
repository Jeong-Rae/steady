import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  outputDir: 'node_modules/.cache/playwright-results',
  webServer: {
    command: 'pnpm exec vite build --config tests/vite.config.ts && pnpm exec vite preview --config tests/vite.config.ts --host 127.0.0.1 --port 5194 --strictPort',
    url: 'http://127.0.0.1:5194',
  },
  use: { baseURL: 'http://127.0.0.1:5194' },
})
