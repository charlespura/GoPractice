import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// BASE_PATH is set by the GitHub Pages workflow (e.g. "/GoPractice/").
// Locally it defaults to "/".
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  server: {
    // Don't watch the example projects' own node_modules.
    watch: { ignored: ['**/go-crud/**/node_modules/**', '**/go-login/**/node_modules/**'] },
  },
})
