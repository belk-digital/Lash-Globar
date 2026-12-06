import type { MetadataRoute } from 'next';
import { ALLOW_INDEXING, SITE_URL } from '@/lib/site';

/** /robots.txt */
export default function robots(): MetadataRoute.Robots {
  // While the site is set to noindex, crawlers must stay ALLOWED in: if robots.txt blocked them they could never
  // see the noindex instruction. No sitemap is advertised either.
  if (!ALLOW_INDEXING) return { rules: [{ userAgent: '*', allow: '/' }] };

  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/cart', '/checkout/'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
