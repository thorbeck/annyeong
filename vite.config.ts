import { defineConfig } from 'vite';
import { emblaIconPlugin } from '@thorbeck/embla/vite';

export default defineConfig({
  plugins: [
    emblaIconPlugin({
      icons: ['brand-instagram'],
    }),
  ],
  base: './',
});
