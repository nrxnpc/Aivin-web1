import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        clientsClaim: true,
        skipWaiting: true
      },
      manifest: {
        name: 'Aivin - AI Restaurant Discovery',
        short_name: 'Aivin',
        description: 'AI-powered restaurant discovery and booking platform',
        theme_color: '#667eea',
        background_color: '#f8fafc',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  server: {
    host: true,
    port: 3000,
    allowedHosts: [
      '2cbcf7aee6c9.ngrok-free.app',
      'bb5b38160784.ngrok-free.app',
      '28ee339671be.ngrok-free.app',
      '2c3467bfd55a.ngrok-free.app',
      '02ac259b6943.ngrok-free.app'
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:3001',  // Changed from host.docker.internal to localhost
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          motion: ['framer-motion', 'react-spring']
        }
      }
    }
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom']
  }
})