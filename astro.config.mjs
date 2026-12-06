import { defineConfig } from 'astro/config';

// The whole site is one static page. CSS and JS are inlined into index.html,
// so the page is a single request plus two font files, and it works from any
// folder or address without extra configuration.
export default defineConfig({
  output: 'static',
  build: { inlineStylesheets: 'always' },
  vite: { build: { assetsInlineLimit: 200 * 1024 } },
  devToolbar: { enabled: false },
});
