import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/wedding-invitation/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      // Second page: /wedding-invitation/parents/ (simple page for parents' guests).
      input: ['index.html', 'parents/index.html'],
    },
  },
})
