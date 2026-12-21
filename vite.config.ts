import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Vercel melayani dari akar domain; GitHub Pages dari subfolder repo.
  base: process.env.VERCEL ? '/' : '/violence-district-lab/',
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['apple-touch-icon.png'],
    manifest: {
      name: 'VD Lab', short_name: 'VD Lab', lang: 'id',
      description: 'Racik build Violence District: pilih perk Survivor atau Killer, lihat kombinasi yang disarankan, nilai sinergi, dan susun peran tim. Build maker gratis untuk Roblox.',
      display: 'standalone', theme_color: '#111111', background_color: '#111111',
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,png,jpg,woff2}'],
      globIgnores: ['images/**'],
      // Data perk tidak di-precache: selalu ambil dari jaringan, cache hanya cadangan offline.
      runtimeCaching: [{ urlPattern: ({ url }) => url.pathname.includes('/images/'), handler: 'StaleWhileRevalidate', options: { cacheName: 'vd-images' } }, { urlPattern: ({ url }) => url.pathname.includes('/data/'), handler: 'NetworkFirst',
        options: { cacheName: 'vd-data', fetchOptions: { cache: 'no-cache' } } }],
    },
  })],
})
