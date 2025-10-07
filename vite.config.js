import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/meteo_app/'  // 🔹 le nom de ton dépôt GitHub
})
