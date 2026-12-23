import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:5001' } },
  // The preview has no Java server, the same as the online version.
  preview: { proxy: {} },
})
