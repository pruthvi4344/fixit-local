import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Django serves the production build from /static/.
  // Netlify sets NETLIFY=true while it builds, and serves the site from "/".
  base: command === 'build' && !process.env.NETLIFY ? '/static/' : '/',
  server: {
    proxy: {
      '/api': 'http://localhost:8000',
      '/media': 'http://localhost:8000',
    },
  },
}))
