import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.API_PROXY_TARGET || 'http://localhost:8080'

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react()],
    server: {
      proxy: {
        // openapi.yaml объявляет `servers: /`, поэтому в dev запросы к API
        // проксируются на локальный бэкенд
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  }
})
