import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ROOT = path.resolve(__dirname, '..');
const BUILD_DIR = path.join(ROOT, 'dist');

const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:5173')
).replace(/\/+$/, '');

const LAST_MODIFIED = '2026-12-15';

const languages = ['en', 'fr', 'es'];

/* STATIC ROUTES */
const staticRoutes = ['/', '/story', '/vermouth', '/mixology', '/products', '/news'];

/* PRODUCT ROUTES */
const productRoutes = ['/products/bianco-white-vermouth', '/products/rosso-red-vermouth'];

/* NEWS ROUTES */
const newsRoutes = [
  '/news/wine-paris-2026',
  '/news/merry-christmas-from-monte-carlo-vermouth',
  '/news/from-bitter-tincture-to-sweet-trendsetter',
  '/news/monte-carlo-vermouth-available-online',
  '/news/chalet-monte-carlo-vermouth',
  '/news/monte-carlo-vermouth-living-wall',
];

/* LEGAL ROUTES */
const legalRoutes = [
  '/legal-notice',
  '/terms-and-conditions',
  '/privacy-policy',
  '/cookies-policy',
];

const routes = [...staticRoutes, ...productRoutes, ...newsRoutes, ...legalRoutes];

/* HELPERS */
const getLocalizedPath = (route, language) => {
  if (language === 'en') return route;

  return route === '/' ? `/${language}` : `/${language}${route}`;
};

const absoluteUrl = (pathname) => new URL(pathname, `${SITE_URL}/`).href;

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/* GENERATE URL ENTRY */
const generateUrlEntry = (route, language) => {
  const currentUrl = absoluteUrl(getLocalizedPath(route, language));

  const alternates = languages
    .map((lang) => {
      const url = absoluteUrl(getLocalizedPath(route, lang));

      return `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(url)}" />`;
    })
    .join('\n');

  const defaultUrl = absoluteUrl(getLocalizedPath(route, 'en'));

  return `  <url>
    <loc>${escapeXml(currentUrl)}</loc>
    <lastmod>${LAST_MODIFIED}</lastmod>
${alternates}
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(defaultUrl)}" />
  </url>`;
};

/* GENERATE SITEMAP */
const generateSitemap = () => {
  if (!fs.existsSync(BUILD_DIR)) {
    throw new Error('Build directory not found. Run npm run build first.');
  }

  if (SITE_URL.includes('localhost')) {
    console.warn(
      'Sitemap warning: SITE_URL is localhost. Set a public SITE_URL before deployment.',
    );
  }

  const entries = routes.flatMap((route) =>
    languages.map((language) => {
      const localizedPath = getLocalizedPath(route, language);
      const relativePath = localizedPath.replace(/^\/+/, '');
      const htmlFile = path.join(BUILD_DIR, relativePath, 'index.html');

      if (!fs.existsSync(htmlFile)) {
        throw new Error(`Generated HTML not found: ${localizedPath}`);
      }

      return generateUrlEntry(route, language);
    }),
  );

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;

  fs.writeFileSync(path.join(BUILD_DIR, 'sitemap.xml'), sitemap, 'utf8');

  console.log(`Sitemap generated: ${entries.length} URLs`);
};

generateSitemap();
