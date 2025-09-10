import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@rocketo/ui': path.resolve(__dirname, './packages/ui/src'),
      '@rocketo/domain': path.resolve(__dirname, './packages/domain/src'),
      '@rocketo/data': path.resolve(__dirname, './packages/data/src'),
      '@rocketo/services': path.resolve(__dirname, './packages/services/src'),
      '@rocketo/config': path.resolve(__dirname, './packages/config/src'),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    port: 3000,
  },
});
