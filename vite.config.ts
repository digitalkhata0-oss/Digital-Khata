
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    host: true
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // ম্যানুয়াল চাঙ্কিং কনফিগারেশন - এটি ফাইলগুলোকে আলাদা আলাদা ভাগে ভাগ করবে
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('firebase')) {
              return 'vendor_firebase';
            }
            if (id.includes('react') || id.includes('react-dom')) {
              return 'vendor_react';
            }
            if (id.includes('jspdf') || id.includes('html2canvas')) {
              return 'vendor_pdf';
            }
            if (id.includes('html5-qrcode') || id.includes('qrious')) {
              return 'vendor_utils';
            }
            return 'vendor_common';
          }
        },
        // ফাইলের নামগুলো সুন্দরভাবে ফরম্যাট করা
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    }
  }
})
