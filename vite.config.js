import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxying /api keeps dev same-origin, so the httpOnly session cookie
    // behaves exactly as it does in production — no CORS, no SameSite tricks.
    proxy: {
      '/api': {
        target: process.env.API_URL || 'http://localhost:4000',
        changeOrigin: true
      }
    }
  }
});
