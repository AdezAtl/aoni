import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Multi-page build: the main site plus the Aoni Security sub-site.
// Each page is a real HTML file, so /security/drones/ works on any static host.
const page = (path: string) => resolve(import.meta.dirname, path)

export default defineConfig({
  plugins: [react()],
  build: {
    // three.js (~740 kB) loads only on the drone page, when a 3D viewer comes into view.
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      input: {
        main: page('index.html'),
        security: page('security/index.html'),
        drones: page('security/drones/index.html'),
        dossier: page('security/drones/dossier/index.html'),
      },
    },
  },
})
