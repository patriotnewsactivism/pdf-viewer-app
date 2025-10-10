import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001', // Your backend server
        changeOrigin: true,
      },
      '/pdfs': {
        target: 'http://localhost:3001', // Where your PDFs are served from
        changeOrigin: true,
      },
    },
  },
})