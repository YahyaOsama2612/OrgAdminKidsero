import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from "path"

// https://vite.dev/config/
// In dev, leave VITE_BASE_URL empty and /api calls are proxied to the backend
// (VITE_PROXY or http://localhost:3000), so no CORS setup is needed.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': process.env.VITE_PROXY || 'http://localhost:3000',
      '/socket.io': {
        target: process.env.VITE_PROXY || 'http://localhost:3000',
        ws: true,
      },
    },
  },
})
