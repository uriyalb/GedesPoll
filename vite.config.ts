import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Two real pages: "/" is the viewer (feed), "/manage/" is videos + settings.
// Relative base: the build works under /GedesPoll/ on GitHub Pages
// (and under any other sub-path) without hard-coding the repo name.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        viewer: 'index.html',
        manage: 'manage/index.html',
      },
    },
  },
  test: { include: ['tests/**/*.test.ts'] },
});
