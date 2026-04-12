import { defineConfig } from 'vite';

const backendTarget = process.env.VITE_BACKEND_URL || 'http://localhost:3000';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
