import { availableParallelism } from 'node:os'
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: Math.min(availableParallelism(), 4),
  testMatch: '**/*.spec.ts',
  outputDir: 'node_modules/.cache/playwright-results',
  webServer: {
    command: 'pnpm exec vite build --config tests/vite.config.ts && pnpm exec vite preview --config tests/vite.config.ts --port 0',
    env: { FORCE_COLOR: '0' },
    wait: { stdout: /Local:\s+(?<preview_url>http:\/\/127\.0\.0\.1:\d+\/)/ },
  },
  use: { baseURL: process.env.PREVIEW_URL },
})
