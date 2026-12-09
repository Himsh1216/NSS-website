import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Vercel's project settings already serve the `build` folder.
    outDir: 'build',
    // Blog data and page code load on demand; keep warnings for real regressions only.
    chunkSizeWarningLimit: 600,
  },
});
