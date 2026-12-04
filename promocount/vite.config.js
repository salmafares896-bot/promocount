import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'PromoCount ♡ Tréso BDE',
        short_name: 'PromoCount',
        description: 'Calculateur de courses HT/TTC et suivi de budget BDE',
        theme_color: '#f472b6',
        background_color: '#fff0f6',
        display: 'standalone',
        icons: [
          {
            src: 'https://cdn-icons-png.flaticon.com/512/3081/3081840.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
});