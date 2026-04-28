import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: '0.0.0.0',
    port: 8080,
    // Allow development access from specific external hostnames (e.g. custom domain)
    // Add any hostnames you use to access the dev server here to avoid Vite blocking requests.
    allowedHosts: ['www.dayinxisheng.top', 'dayinxisheng.top', 'localhost', '127.0.0.1'],
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        audioPlayer: path.resolve(__dirname, 'audio-player.html'),
      },
      output: {
        manualChunks: {
          // 只分离最大的第三方库，避免 React hooks 依赖问题
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['lucide-react'],
        },
      },
    },
    // 提高 chunk 大小警告限制到 1MB，避免警告
    chunkSizeWarningLimit: 1000,
  },
}));
