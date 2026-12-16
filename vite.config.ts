import { copyFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages serves the site under /strigusochi/; locally it is the root.
  base: command === 'build' || isPreview ? '/strigusochi/' : '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      // GitHub Pages has no SPA rewrites: old deep links (/book, /admin) land on the page too.
      name: 'spa-404',
      closeBundle: () => copyFileSync('dist/index.html', 'dist/404.html'),
    },
  ],
  test: { include: ['src/**/*.test.ts', 'worker/**/*.test.ts'] },
}))
