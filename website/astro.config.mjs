import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// ASTRO_BASE is set by the GitHub Pages workflow (e.g. /SSCLHD28 for a
// project site). Local dev/build without it serves from '/'.
const base = process.env.ASTRO_BASE || '/';

export default defineConfig({
  site: 'https://ahaduzzamankhan.github.io',
  base,
  trailingSlash: 'never',
  integrations: [react()],
});
