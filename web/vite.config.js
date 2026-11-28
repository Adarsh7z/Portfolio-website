import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The site is static: `npm run build` writes it to ../out, the folder Cloudflare Pages deploys, then
// prerenders the page into out/index.html (scripts/prerender.mjs). The design kit's own files live in
// public/assets and load as plain files at runtime, so Vite's bundles go to build/ to keep the two apart.
export default defineConfig(({ isSsrBuild }) => ({
  base: './',
  plugins: [react(), tailwindcss()],
  build: isSsrBuild
    ? { outDir: '.ssr', emptyOutDir: true, copyPublicDir: false }
    : { outDir: '../out', emptyOutDir: true, assetsDir: 'build', chunkSizeWarningLimit: 800 },
}))
