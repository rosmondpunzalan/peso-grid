import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During `npm run dev`, requests to /api go to the Python dev server (python dev_api.py).
// On Vercel, /api/ensemble is served by api/ensemble.py automatically.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://127.0.0.1:8000' } },
});
