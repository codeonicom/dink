/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import { SERVICE_WORKER_ENTRY, SERVICE_WORKER_NAME, serviceWorker } from './vite.serviceWorker';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss(), serviceWorker()],
  build: {
    rollupOptions: {
      input: { index: 'index.html', [SERVICE_WORKER_NAME]: SERVICE_WORKER_ENTRY },
      output: {
        // The service worker keeps one fixed address; everything else is named by content.
        entryFileNames: (chunk) =>
          chunk.name === SERVICE_WORKER_NAME ? '[name].js' : 'assets/[name]-[hash].js',
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['node_modules/**'],
    setupFiles: ['src/test-setup.ts'],
  },
});
