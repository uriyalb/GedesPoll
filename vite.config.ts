import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Relative base: the build works under /GedesPoll/ on GitHub Pages
// (and under any other sub-path) without hard-coding the repo name.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { include: ['tests/**/*.test.ts'] },
});
