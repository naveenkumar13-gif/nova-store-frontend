import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiUrl = env.VITE_BACKEND_API_URL || 'http://localhost:5000/api'
  const apiOrigin = /^https?:\/\//.test(apiUrl) ? new URL(apiUrl).origin : 'http://localhost:5000'
  return {
    server: {
      proxy: { '/api': { target: apiOrigin, changeOrigin: true } },
    },
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react()],
  }
})
