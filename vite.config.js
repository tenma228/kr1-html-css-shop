import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(process.cwd(), 'index.html'),
        catalog: resolve(process.cwd(), 'catalog.html'),
        reviews: resolve(process.cwd(), 'reviews.html'),
        contacts: resolve(process.cwd(), 'contacts.html'),
      },
    },
  },
});
