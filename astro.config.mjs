// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://shlsolutions.co.in',
  trailingSlash: 'never',
  build: { format: 'file' },
  vite: {
    plugins: [tailwindcss()],
    // Never inline scripts into the HTML: the Content Security Policy only
    // allows script files from this site (see src/layouts/Base.astro).
    build: { assetsInlineLimit: 0 },
  },
  integrations: [sitemap()],
});
