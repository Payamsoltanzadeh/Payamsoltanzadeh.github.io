import type { APIRoute } from 'astro';
import { siteUrl } from '../lib/url';

export const GET: APIRoute = () =>
  new Response(
    ['User-agent: *', 'Allow: /', siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml` : '', ''].filter((l, i, a) => l || i === a.length - 1).join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
