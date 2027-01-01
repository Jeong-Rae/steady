import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const server = { host: '127.0.0.1', strictPort: true, proxy: { '/api': 'http://127.0.0.1:8080' } }
const devApiTarget = process.env.STEADY_DEV_API_URL ?? server.proxy['/api']

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  server: { ...server, port: 5173, proxy: { '/api': devApiTarget } },
  preview: { ...server, port: 4173 },
})
