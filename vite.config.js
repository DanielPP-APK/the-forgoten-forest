import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    // Phaser alone is larger than Vite's default 500 kB warning limit.
    chunkSizeWarningLimit: 1600
  }
});
