import type { APIRoute } from 'astro';
import { siteUrl } from '../lib/url';

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  const urls = siteUrl ? `\n  <url><loc>${siteUrl}/</loc><lastmod>${today}</lastmod></url>\n` : '';
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
