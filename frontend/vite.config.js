import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      // Inside Docker, the Vite dev server runs in its own container, so
      // "localhost" would point at the frontend container, not the
      // backend. Use PROXY_TARGET (set to the backend's service name in
      // docker-compose.yml) and fall back to localhost for non-Docker dev.
      '/api': {
        target: process.env.PROXY_TARGET || 'http://localhost:3000',
        changeOrigin: true
      },
      '/socket.io': {
        target: process.env.PROXY_TARGET || 'http://localhost:3000',
        ws: true
      }
    }
  }
})
