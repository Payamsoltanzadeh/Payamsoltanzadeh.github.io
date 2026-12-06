import { site } from '../content/site';

// Public address of the site, without a trailing slash.
// Order: the value in site.ts, then values that GitHub Pages / Netlify / Vercel provide at build time.
const env = (key: string) => (typeof process !== 'undefined' && process.env[key]) || '';
const vercel = env('VERCEL_PROJECT_PRODUCTION_URL');

export const siteUrl = (
  site.meta.siteUrl ||
  env('SITE_URL') ||
  env('URL') ||
  (vercel ? `https://${vercel}` : '')
).replace(/\/+$/, '');
