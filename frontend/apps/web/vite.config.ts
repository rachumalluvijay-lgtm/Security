import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react() as any],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@secureguard/types': path.resolve(__dirname, '../../packages/types/src'),
      '@secureguard/config': path.resolve(__dirname, '../../packages/config/src'),
      '@secureguard/utilities': path.resolve(__dirname, '../../packages/utilities/src'),
      '@secureguard/ui': path.resolve(__dirname, '../../packages/ui/src')
    }
  },
  define: {
    'process.env': {}
  },
  server: {
    port: 8092,
    proxy: {
      '/api': {
        target: 'http://localhost:5050',
        changeOrigin: true
      },
      '/ws': {
        target: 'ws://localhost:5050',
        ws: true
      }
    }
  },
  preview: {
    port: 8092
  }
});
