import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    // Caches the built app so it can be reloaded without a connection.
    VitePWA({
      registerType: 'autoUpdate',
      manifest: { name: 'City Traffic Operations Center', short_name: 'Traffic Ops', theme_color: '#14425f' },
    }),
  ],
})
