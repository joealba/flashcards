import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Relative links, so the build works from a domain root or a subfolder.
  base: './',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      // A plain registration script: updates install in the background and show the next
      // time the page loads, so practice is never interrupted by a reload.
      injectRegister: 'script-defer',
      workbox: {
        // The plugin sets these two only when it picks the registration script itself.
        skipWaiting: true,
        clientsClaim: true,
        // Don't answer for other pages: another app may live in a subfolder of this one's site.
        navigateFallback: null,
      },
      includeAssets: ['icons/favicon.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Spelling Champion Trainer',
        short_name: 'Spelling Champ',
        description: 'Practice your spelling words one card at a time.',
        lang: 'en-US',
        display: 'standalone',
        start_url: './',
        scope: './',
        theme_color: '#f9c256',
        background_color: '#f9c256',
        categories: ['education'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
})
