import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const server = { host: '127.0.0.1', strictPort: true, proxy: { '/api': 'http://127.0.0.1:8080' } }

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  server: { ...server, port: 5173 },
  preview: { ...server, port: 4173 },
})
