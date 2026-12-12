import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During `npm run dev`, requests to /api go to the Python dev server (python dev_api.py).
// On Vercel, /api/ensemble is served by api/ensemble.py automatically. Where there is no API
// (e.g. a static Hugging Face Space), the ensemble runs in the browser in a module worker.
export default defineConfig({
  plugins: [react()],
  worker: { format: 'es' },
  server: { proxy: { '/api': 'http://127.0.0.1:8000' } },
});
