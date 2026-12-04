import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' agar hasil build bisa dibuka dari dalam APK (file aset lokal, bukan server)
export default defineConfig({
  base: './',
  plugins: [react()],
})
