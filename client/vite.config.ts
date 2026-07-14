import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Dev-time convenience: proxy /api to the Express server so the client can
// always fetch relative paths (same as in production, where they're served
// from behind the same domain/reverse proxy).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
