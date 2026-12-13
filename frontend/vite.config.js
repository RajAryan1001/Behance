import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    // The website calls /api on its own origin and Vite forwards it to the API — no CORS, and the
    // refresh-token cookie stays first-party. Change the target if your API runs elsewhere.
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
      '/uploads': { target: 'http://localhost:5000', changeOrigin: true },
      '/socket.io': { target: 'http://localhost:5000', ws: true, changeOrigin: true },
    },
  },
  // Unit tests cover reducers, selectors and store wiring — pure logic, so a Node environment is enough.
  test: { environment: 'node', include: ['src/**/*.test.js'] },
})
