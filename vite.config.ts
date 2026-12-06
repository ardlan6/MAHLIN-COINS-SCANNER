import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

export default defineConfig({
  plugins: [
    react(),
    nodePolyfills({
      globals: { Buffer: true, global: true, process: true },
      protocolImports: true
    })
  ],
  base: '/MAHLIN-COINS-SCANNER/',
  build: { outDir: 'dist', target: 'es2020' },
  resolve: {
    alias: {
      'tiny-secp256k1': 'tiny-secp256k1/lib/index.browser.js'
    }
  },
  optimizeDeps: {
    include: ['tiny-secp256k1']
  }
});
