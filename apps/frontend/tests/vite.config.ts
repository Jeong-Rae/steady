import { defineConfig, mergeConfig } from 'vite'
import app from '../vite.config.ts'

export default mergeConfig(app, defineConfig({
  build: {
    outDir: 'node_modules/.cache/playwright-dist',
  },
}))
