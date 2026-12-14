import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ROOT = path.resolve(__dirname, '..');
const BUILD_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');

const en = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/i18n/locales/en.json'), 'utf8'));
const fr = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/i18n/locales/fr.json'), 'utf8'));
const es = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/i18n/locales/es.json'), 'utf8'));

const translations = { en, fr, es };
const languages = ['en', 'fr', 'es'];

const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:5173')
).replace(/\/+$/, '');

const SITE_NAME = 'Monte Carlo Vermouth';

const DEFAULT_IMAGE = '/images/NewsPage/hero/news-hero.png';

const locales = {
  en: 'en_US',
  fr: 'fr_FR',
  es: 'es_ES',
};

/* IMAGE HELPERS */
const imageExists = (image) => fs.existsSync(path.join(PUBLIC_DIR, image.replace(/^\/+/, '')));

const getHeroImage = (pageFolder) => {
  const pageDir = path.join(PUBLIC_DIR, 'images', pageFolder);

  if (!fs.existsSync(pageDir)) {
    console.warn(`Hero folder not found: ${pageFolder}`);
    return DEFAULT_IMAGE;
  }

  const images = [];

  const scan = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        scan(fullPath);
      } else if (/\.(webp|png|jpe?g)$/i.test(entry.name)) {
        const relative = path.relative(pageDir, fullPath).replace(/\\/g, '/');

        if (/(^|\/)hero(\/|[-_.])/i.test(relative)) {
          images.push({
            path: fullPath,
            relative,
          });
        }
      }
    }
  };

  scan(pageDir);

  const score = (image) => {
    const name = image.relative.toLowerCase();

    let value = 0;

    if (name.includes('/hero/')) value += 10;
    if (name.includes('hero')) value += 5;
    if (/desk|desktop/.test(name)) value += 4;
    if (name.endsWith('.webp')) value += 2;

    if (/mobile|mob|tablet|laptop/.test(name)) value -= 10;

    return value;
  };

  images.sort((a, b) => score(b) - score(a));

  if (!images.length) {
    console.warn(`No hero image found in: ${pageFolder}`);
    return DEFAULT_IMAGE;
  }

  return `/${path.relative(PUBLIC_DIR, images[0].path).replace(/\\/g, '/')}`;
};

/* STATIC ROUTES */
const staticRoutes = [
  {
    path: '/',
    key: 'home',
    image: DEFAULT_IMAGE,
  },
  {
    path: '/story',
    key: 'story',
    image: getHeroImage('StoryPage'),
  },
  {
    path: '/vermouth',
    key: 'vermouth',
    image: getHeroImage('VermouthPage'),
  },
  {
    path: '/mixology',
    key: 'mixology',
    image: getHeroImage('MixologyPage'),
  },
  {
    path: '/products',
    key: 'products',
    image: getHeroImage('ProductPage'),
  },
  {
    path: '/news',
    key: 'news',
    image: DEFAULT_IMAGE,
  },
];

/* PRODUCT ROUTES */
const productRoutes = [
  {
    path: '/products/bianco-white-vermouth',
    key: 'product.bianco',
    image: '/images/ProductDetailPage/bianco/bianco-1.webp',
  },
  {
    path: '/products/rosso-red-vermouth',
    key: 'product.rosso',
    image: '/images/ProductDetailPage/rosso/rosso-1.webp',
  },
];

/* NEWS ROUTES */
const newsRoutes = [
  {
    path: '/news/wine-paris-2026',
    key: 'article.wineParis2026',
    image: '/images/NewsDetailPage/wine-paris-2026/hero.png',
    type: 'article',
  },
  {
    path: '/news/merry-christmas-from-monte-carlo-vermouth',
    key: 'article.merryChristmas',
    image: '/images/NewsDetailPage/merry-christmas/hero.png',
    type: 'article',
  },
  {
    path: '/news/from-bitter-tincture-to-sweet-trendsetter',
    key: 'article.bitterTincture',
    image: '/images/NewsDetailPage/from-bitter/hero.png',
    type: 'article',
  },
  {
    path: '/news/monte-carlo-vermouth-available-online',
    key: 'article.availableOnline',
    image: '/images/NewsDetailPage/available-online/hero.png',
    type: 'article',
  },
  {
    path: '/news/chalet-monte-carlo-vermouth',
    key: 'article.chalet',
    image: '/images/NewsDetailPage/chalet/hero.png',
    type: 'article',
  },
  {
    path: '/news/monte-carlo-vermouth-living-wall',
    key: 'article.livingWall',
    image: '/images/NewsDetailPage/living-wall/hero.png',
    type: 'article',
  },
];

/* LEGAL ROUTES */
const legalRoutes = [
  {
    path: '/legal-notice',
    key: 'legal.legalNotice',
    image: DEFAULT_IMAGE,
  },
  {
    path: '/terms-and-conditions',
    key: 'legal.terms',
    image: DEFAULT_IMAGE,
  },
  {
    path: '/privacy-policy',
    key: 'legal.privacy',
    image: DEFAULT_IMAGE,
  },
  {
    path: '/cookies-policy',
    key: 'legal.cookies',
    image: DEFAULT_IMAGE,
  },
];

const routes = [...staticRoutes, ...productRoutes, ...newsRoutes, ...legalRoutes];

/* HELPERS */
const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const getSeo = (language, key) => {
  const seo = key.split('.').reduce((value, part) => value?.[part], translations[language].seo);

  if (
    typeof seo?.title !== 'string' ||
    typeof seo?.description !== 'string' ||
    !seo.title.trim() ||
    !seo.description.trim()
  ) {
    throw new Error(`Missing SEO translations: ${language}.seo.${key}`);
  }

  return seo;
};

const getLocalizedPath = (route, language) => {
  if (language === 'en') return route;

  return route === '/' ? `/${language}` : `/${language}${route}`;
};

const absoluteUrl = (pathname) => new URL(pathname, `${SITE_URL}/`).href;

/* CANONICAL & HREFLANG */
const buildCanonicalAndHreflang = (route, language) => {
  const canonicalUrl = absoluteUrl(getLocalizedPath(route, language));

  const alternates = languages
    .map((lang) => {
      const url = absoluteUrl(getLocalizedPath(route, lang));

      return `  <link rel="alternate" hreflang="${lang}" href="${escapeHtml(url)}" />`;
    })
    .join('\n');

  const defaultUrl = absoluteUrl(getLocalizedPath(route, 'en'));

  return `
  <!-- CANONICAL -->
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />

  <!-- HREFLANG -->
${alternates}
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(defaultUrl)}" />`;
};

/* SEO META TAGS */
const buildMeta = ({ language, route, seo, image, type = 'website' }) => {
  const pageUrl = absoluteUrl(getLocalizedPath(route, language));
  const imageUrl = absoluteUrl(image);

  const canonicalAndHreflang = buildCanonicalAndHreflang(route, language);

  const alternateLocales = languages
    .filter((lang) => lang !== language)
    .map((lang) => `  <meta property="og:locale:alternate" content="${locales[lang]}" />`)
    .join('\n');

  return `
${canonicalAndHreflang}

  <!-- BASIC SEO -->
  <meta name="description" content="${escapeHtml(seo.description)}" />

  <!-- OPEN GRAPH -->
  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="${SITE_NAME}" />
  <meta property="og:title" content="${escapeHtml(seo.title)}" />
  <meta property="og:description" content="${escapeHtml(seo.description)}" />
  <meta property="og:url" content="${escapeHtml(pageUrl)}" />
  <meta property="og:image" content="${escapeHtml(imageUrl)}" />
  <meta property="og:locale" content="${locales[language]}" />
${alternateLocales}

  <!-- TWITTER / X -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(seo.title)}" />
  <meta name="twitter:description" content="${escapeHtml(seo.description)}" />
  <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />
  `;
};

/* GENERATE HTML */
const generateHtml = (template, route, language) => {
  const seo = getSeo(language, route.key);

  const image = imageExists(route.image) ? route.image : DEFAULT_IMAGE;

  if (image !== route.image) {
    console.warn(`Image not found for ${route.path}: ${route.image}`);
  }

  const meta = buildMeta({
    language,
    route: route.path,
    seo,
    image,
    type: route.type,
  });

  let html = template
    .replace(/<html\b([^>]*)>/i, (match, attributes) => {
      const cleanAttributes = attributes.replace(/\s+lang=(?:"[^"]*"|'[^']*'|[^\s>]+)/i, '');

      return `<html${cleanAttributes} lang="${language}">`;
    })
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, '');

  // Remove existing metadata to avoid duplicates.
  html = html.replace(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/gi, '');

  html = html.replace(
    /<meta\b(?=[^>]*(?:name|property)=["'](?:og:[^"']+|twitter:[^"']+)["'])[^>]*>/gi,
    '',
  );

  // Remove existing canonical and hreflang links to avoid duplicates.
  html = html.replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi, '');

  html = html.replace(/<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=)[^>]*>/gi, '');

  html = html.replace('</head>', `    <title>${escapeHtml(seo.title)}</title>\n${meta}\n</head>`);

  return html;
};

/* WRITE HTML */
const writePage = (route, language, html) => {
  const localizedPath = getLocalizedPath(route, language);
  const relativePath = localizedPath.replace(/^\/+/, '');

  const outputDir = path.join(BUILD_DIR, relativePath);
  const outputFile = path.join(outputDir, 'index.html');

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(outputFile, html, 'utf8');

  console.log(`Generated: ${localizedPath}`);
};

/* MAIN GENERATOR */
const generate = () => {
  const templatePath = path.join(BUILD_DIR, 'index.html');

  if (!fs.existsSync(templatePath)) {
    throw new Error('Vite build not found. Run npm run build first.');
  }

  if (!imageExists(DEFAULT_IMAGE)) {
    throw new Error(`Default OG image not found: ${DEFAULT_IMAGE}`);
  }

  const template = fs.readFileSync(templatePath, 'utf8');

  if (!template.includes('</head>')) {
    throw new Error('HTML template has no closing head tag.');
  }

  if (SITE_URL.includes('localhost')) {
    console.warn('SEO warning: SITE_URL is localhost. Set a public SITE_URL before deployment.');
  }

  let count = 0;

  for (const route of routes) {
    for (const language of languages) {
      const html = generateHtml(template, route, language);

      writePage(route.path, language, html);

      count++;
    }
  }

  console.log(`\nSEO generation complete: ${count} pages.`);
};

generate();
