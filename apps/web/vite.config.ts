import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@rocketo/ui': path.resolve(__dirname, '../../packages/ui/src'),
      '@rocketo/domain': path.resolve(__dirname, '../../packages/domain/src'),
      '@rocketo/data': path.resolve(__dirname, '../../packages/data/src'),
      '@rocketo/services': path.resolve(__dirname, '../../packages/services/src'),
      '@rocketo/config': path.resolve(__dirname, '../../packages/config/src'),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    port: 3000,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          clerk: ['@clerk/clerk-react'],
          ui: ['lucide-react'],
        },
        // Optimize chunk sizes for better loading
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
    // Enable compression for better performance
    reportCompressedSize: true,
    chunkSizeWarningLimit: 1000,
  },
});