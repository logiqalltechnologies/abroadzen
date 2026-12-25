import type { APIRoute } from 'astro';
import { getPool } from '../backend/db';
import { getExpertSlug } from '../lib/expertSlug';

export const prerender = false;

const SITE_URL = 'https://www.abroadzen.com';

const STATIC_PUBLIC_ROUTES: Array<{ path: string; changefreq: string; priority: string }> = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/find-experts', changefreq: 'daily', priority: '0.9' },
  { path: '/pr-residency', changefreq: 'weekly', priority: '0.9' },
  { path: '/pricing', changefreq: 'weekly', priority: '0.9' },
  { path: '/universities', changefreq: 'weekly', priority: '0.8' },
  { path: '/jobs', changefreq: 'weekly', priority: '0.8' },
  { path: '/tours', changefreq: 'weekly', priority: '0.8' },
  { path: '/community', changefreq: 'daily', priority: '0.8' },
  { path: '/classifieds', changefreq: 'daily', priority: '0.8' },
  { path: '/support', changefreq: 'weekly', priority: '0.8' },
  { path: '/ai-tools', changefreq: 'weekly', priority: '0.9' },
  { path: '/tools/decision-matrix', changefreq: 'weekly', priority: '0.9' },
  { path: '/tools/photo-resizer', changefreq: 'weekly', priority: '0.8' },
  { path: '/tools/sop-generator', changefreq: 'weekly', priority: '0.8' },
  { path: '/tools/crs-calculator', changefreq: 'weekly', priority: '0.8' },
  { path: '/readiness', changefreq: 'weekly', priority: '0.8' },
  { path: '/apply-visa', changefreq: 'weekly', priority: '0.8' },
  { path: '/self-apply', changefreq: 'weekly', priority: '0.8' },
  { path: '/escrow', changefreq: 'monthly', priority: '0.7' },
  { path: '/visa-documentation', changefreq: 'weekly', priority: '0.7' },
  { path: '/visa-form-filing', changefreq: 'weekly', priority: '0.7' },
  { path: '/vfs-appointment', changefreq: 'weekly', priority: '0.7' },
  { path: '/success-stories', changefreq: 'monthly', priority: '0.7' },
  { path: '/terms', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy', changefreq: 'monthly', priority: '0.5' },
  { path: '/refund-policy', changefreq: 'monthly', priority: '0.5' },
];

export const GET: APIRoute = async () => {
  const defaultLastmod = new Date().toISOString();
  const expertRoutes: Array<{ path: string; changefreq: string; priority: string; lastmod?: string }> = [];

  try {
    const pool = getPool();
    const res = await pool.query(
      `SELECT id, business_name, full_name, updated_at, created_at FROM experts
       WHERE business_name IS NOT NULL
         AND TRIM(business_name) != ''
         AND COALESCE(is_test, false) = false
         AND COALESCE(verification_status, 'active') != 'archived'
         AND COALESCE(expertise_tags::text, '[]') != '[]'
       ORDER BY id ASC LIMIT 250`
    );
    for (const row of res.rows) {
      if (row?.id) {
        const ts = row.updated_at || row.created_at;
        expertRoutes.push({
          path: `/expert/${getExpertSlug(row.business_name || row.full_name, row.id)}`,
          changefreq: 'weekly',
          priority: '0.8',
          lastmod: ts ? new Date(ts).toISOString() : defaultLastmod,
        });
      }
    }
  } catch (err) {
    console.warn('[sitemap.xml] Could not fetch expert IDs, serving static public routes:', err);
  }

  const allRoutes: Array<{ path: string; changefreq: string; priority: string; lastmod?: string }> = [
    ...STATIC_PUBLIC_ROUTES,
    ...expertRoutes,
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allRoutes
    .map(
      (r) =>
        `  <url>\n    <loc>${SITE_URL}${r.path}</loc>\n    <lastmod>${r.lastmod || defaultLastmod}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
