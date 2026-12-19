import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The React dev server forwards API, media and admin requests to Django,
// so the browser only ever talks to http://localhost:5173 (no CORS setup needed).
const django = 'http://127.0.0.1:8000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': django,
      '/media': django,
      '/admin': django,
      '/static': django,
    },
  },
});
