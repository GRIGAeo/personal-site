import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const root = fileURLToPath(new URL('.', import.meta.url))

// Один код — две сборки:
//   npm run build         -> base '/personal-site/' для GitHub Pages
//   npm run build:server  -> base '/' (переменная SITE_BASE) для Flask-сервера
const base = process.env.SITE_BASE ?? '/personal-site/'

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: `${root}index.html`,
        magic: `${root}magic.html`,
      },
    },
  },
  server: {
    // В dev-режиме OAuth и API проксируются на локальный Flask (порт 5000)
    proxy: {
      '/api': 'http://127.0.0.1:5000',
      '/auth': 'http://127.0.0.1:5000',
      '/logout': 'http://127.0.0.1:5000',
    },
  },
})
