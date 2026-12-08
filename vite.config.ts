import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/pitagoras-lab/',
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
})