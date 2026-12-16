import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ROOT = path.resolve(__dirname, '..');
const BUILD_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');

const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:5173')
).replace(/\/+$/, '');

const SITE_NAME = 'Monte Carlo Vermouth';
const LOGO = '/images/header/main-logo-white-bg.png';

const DEFAULT_IMAGE = '/images/NewsPage/hero/news-hero.webp';

const languages = ['en', 'fr', 'es'];

const translations = Object.fromEntries(
  languages.map((language) => [
    language,
    JSON.parse(fs.readFileSync(path.join(ROOT, `src/i18n/locales/${language}.json`), 'utf8')),
  ]),
);

const socialLinks = [
  'https://www.instagram.com/montecarlo_vermouth',
  'https://www.facebook.com/montecarlovermouth',
];

const organizationId = `${SITE_URL}/#organization`;
const legalEntityId = `${SITE_URL}/#legal-entity`;
const websiteId = `${SITE_URL}/#website`;

const monthNumbers = {
  january: '01',
  february: '02',
  march: '03',
  april: '04',
  may: '05',
  june: '06',
  july: '07',
  august: '08',
  september: '09',
  october: '10',
  november: '11',
  december: '12',
};

/* HELPERS */
const absoluteUrl = (pathname) => new URL(pathname, `${SITE_URL}/`).href;

const getLocalizedPath = (route, language) => {
  if (language === 'en') return route;

  return route === '/' ? `/${language}` : `/${language}${route}`;
};

const getTranslation = (language, key) => {
  const value = key.split('.').reduce((current, part) => current?.[part], translations[language]);

  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Missing translation: ${language}.${key}`);
  }

  return value;
};

const getSeo = (language, key) => ({
  title: getTranslation(language, `seo.${key}.title`),
  description: getTranslation(language, `seo.${key}.description`),
});

const imageExists = (image) => fs.existsSync(path.join(PUBLIC_DIR, image.replace(/^\/+/, '')));

const getImageUrl = (image) => {
  if (!imageExists(image)) {
    throw new Error(`JSON-LD image not found: ${image}`);
  }

  return absoluteUrl(image);
};

const getDate = (date) => {
  const month = monthNumbers[date.month.toLowerCase()];

  if (!month) {
    throw new Error(`Unknown month: ${date.month}`);
  }

  const result = `${date.year}-${month}-${date.day.padStart(2, '0')}`;

  if (Number.isNaN(Date.parse(`${result}T00:00:00Z`))) {
    throw new Error(`Invalid news date: ${result}`);
  }

  return result;
};

/* READ EXISTING TYPESCRIPT DATA */
const loadTypescriptData = async (relativePath) => {
  const filename = path.join(ROOT, relativePath);
  const source = fs.readFileSync(filename, 'utf8');

  const { outputText } = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  });

  // These data files contain standalone exported arrays.
  // Import them without modifying or duplicating the source.
  const dataUrl = `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`;

  return import(dataUrl);
};

/* ORGANIZATION */
const buildOrganization = () => ({
  '@type': 'Organization',
  '@id': organizationId,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: {
    '@type': 'ImageObject',
    url: getImageUrl(LOGO),
  },
  sameAs: socialLinks,
});

const buildLegalEntity = () => ({
  '@type': 'Organization',
  '@id': legalEntityId,
  name: 'Maison Eugène René',
  legalName: 'Maison Eugène René',
  url: `${SITE_URL}/`,
  telephone: '+33 6 37 17 73 57',
  vatID: 'FR35903883676',
  taxID: '903883676',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '11 Avenue du 8 Septembre 1944',
    postalCode: '21200',
    addressLocality: 'Beaune',
    addressCountry: 'FR',
  },
});

/* WEBSITE */
const buildWebsite = (language) => ({
  '@type': 'WebSite',
  '@id': websiteId,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  inLanguage: languages,
  about: {
    '@id': organizationId,
  },
  publisher: {
    '@id': legalEntityId,
  },
});

/* WEBPAGE */
const buildWebPage = (route, language, seo, pageType = 'WebPage') => {
  const url = absoluteUrl(getLocalizedPath(route, language));

  return {
    '@type': pageType,
    '@id': `${url}#webpage`,
    url,
    name: seo.title,
    description: seo.description,
    inLanguage: language,
    isPartOf: {
      '@id': websiteId,
    },
    about: {
      '@id': organizationId,
    },
  };
};

/* PRODUCT */
const buildProduct = (product, language) => {
  const route = `/products/${product.slug}`;
  const url = absoluteUrl(getLocalizedPath(route, language));

  const seoKey = `product.${product.id}`;
  const seo = getSeo(language, seoKey);

  return {
    '@type': 'Product',
    '@id': `${absoluteUrl(route)}#product`,
    name: `${SITE_NAME} ${product.shortName}`,
    description: seo.description,
    image: product.images.map(getImageUrl),
    brand: {
      '@type': 'Brand',
      name: SITE_NAME,
    },
    offers: {
      '@type': 'Offer',
      url,
      price: product.price,
      priceCurrency: 'EUR',
    },
  };
};

/* NEWS ARTICLE */
const buildNewsArticle = (article, language) => {
  const route = `/news/${article.id}`;
  const url = absoluteUrl(getLocalizedPath(route, language));

  const articleKeyMap = {
    'wine-paris-2026': 'wineParis2026',
    'merry-christmas-from-monte-carlo-vermouth': 'merryChristmas',
    'from-bitter-tincture-to-sweet-trendsetter': 'bitterTincture',
    'monte-carlo-vermouth-available-online': 'availableOnline',
    'chalet-monte-carlo-vermouth': 'chalet',
    'monte-carlo-vermouth-living-wall': 'livingWall',
  };

  const seoKey = articleKeyMap[article.id];

  if (!seoKey) {
    throw new Error(`Unknown news article: ${article.id}`);
  }

  const seo = getSeo(language, `article.${seoKey}`);

  return {
    '@type': 'NewsArticle',
    '@id': `${url}#article`,
    headline: getTranslation(language, article.titleKey),
    description: seo.description,
    image: [getImageUrl(article.heroImage)],
    datePublished: getDate(article.date),
    inLanguage: language,
    mainEntityOfPage: {
      '@id': `${url}#webpage`,
    },
    author: {
      '@id': organizationId,
    },
    publisher: {
      '@id': organizationId,
    },
  };
};

/* BREADCRUMBS */
const breadcrumbLabels = {
  en: {
    home: 'Home',
    story: 'Our Story',
    vermouth: 'The Vermouth',
    mixology: 'Mixology',
    products: 'Products',
    news: 'News',
    legalNotice: 'Legal Notice',
    terms: 'Terms and Conditions',
    privacy: 'Privacy Policy',
    cookies: 'Cookies Policy',
  },
  fr: {
    home: 'Accueil',
    story: 'Notre histoire',
    vermouth: 'Le Vermouth',
    mixology: 'Mixologie',
    products: 'Produits',
    news: 'Actualités',
    legalNotice: 'Mentions légales',
    terms: 'Conditions générales de vente',
    privacy: 'Politique de confidentialité',
    cookies: 'Politique de cookies',
  },
  es: {
    home: 'Inicio',
    story: 'Nuestra historia',
    vermouth: 'El Vermut',
    mixology: 'Mixología',
    products: 'Productos',
    news: 'Noticias',
    legalNotice: 'Aviso legal',
    terms: 'Términos y condiciones',
    privacy: 'Política de privacidad',
    cookies: 'Política de cookies',
  },
};

const buildBreadcrumbs = (route, language, items) => {
  const currentUrl = absoluteUrl(getLocalizedPath(route, language));

  return {
    '@type': 'BreadcrumbList',
    '@id': `${currentUrl}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(getLocalizedPath(item.path, language)),
    })),
  };
};

const getBreadcrumbItems = (route, language, currentName) => {
  if (route === '/') return [];

  const labels = breadcrumbLabels[language];

  const items = [
    {
      name: labels.home,
      path: '/',
    },
  ];

  if (route.startsWith('/products/')) {
    items.push({
      name: labels.products,
      path: '/products',
    });
  }

  if (route.startsWith('/news/')) {
    items.push({
      name: labels.news,
      path: '/news',
    });
  }

  items.push({
    name: currentName,
    path: route,
  });

  return items;
};

/* ROUTES */
const staticRoutes = [
  { path: '/', key: 'home' },
  { path: '/story', key: 'story' },
  { path: '/vermouth', key: 'vermouth' },
  { path: '/mixology', key: 'mixology' },
  { path: '/products', key: 'products', pageType: 'CollectionPage' },
  { path: '/news', key: 'news', pageType: 'CollectionPage' },
];

const legalRoutes = [
  { path: '/legal-notice', key: 'legal.legalNotice', label: 'legalNotice' },
  { path: '/terms-and-conditions', key: 'legal.terms', label: 'terms' },
  { path: '/privacy-policy', key: 'legal.privacy', label: 'privacy' },
  { path: '/cookies-policy', key: 'legal.cookies', label: 'cookies' },
];

const getRouteLabel = (route, language, seo, product, article) => {
  const labels = breadcrumbLabels[language];

  if (product) {
    return `${SITE_NAME} ${product.shortName}`;
  }

  if (article) {
    return getTranslation(language, article.titleKey);
  }

  if (route.label) {
    return labels[route.label];
  }

  const labelKey = route.path === '/' ? 'home' : route.path.slice(1);

  return labels[labelKey] || seo.title;
};

/* BUILD JSON-LD GRAPH */
const buildGraph = ({ route, language, product, article }) => {
  const seo = getSeo(language, route.key);
  const pageUrl = absoluteUrl(getLocalizedPath(route.path, language));

  const graph = [];

  // Home page contains the full organization and website data.
  if (route.path === '/') {
    graph.push(buildOrganization());
    graph.push(buildLegalEntity());
    graph.push(buildWebsite(language));
  }

  const webPage = buildWebPage(route.path, language, seo, route.pageType || 'WebPage');

  if (product) {
    const productNode = buildProduct(product, language);

    webPage.mainEntity = {
      '@id': productNode['@id'],
    };

    graph.push(webPage, productNode);
  } else if (article) {
    const articleNode = buildNewsArticle(article, language);

    webPage.mainEntity = {
      '@id': articleNode['@id'],
    };

    graph.push(webPage, articleNode);
  } else {
    graph.push(webPage);
  }

  const currentName = getRouteLabel(route, language, seo, product, article);

  const breadcrumbItems = getBreadcrumbItems(route.path, language, currentName);

  if (breadcrumbItems.length) {
    const breadcrumbs = buildBreadcrumbs(route.path, language, breadcrumbItems);

    webPage.breadcrumb = {
      '@id': breadcrumbs['@id'],
    };

    graph.push(breadcrumbs);
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
};

/* INJECT JSON-LD INTO HTML */
const injectJsonLd = (html, data) => {
  const script = `  <script id="mc-json-ld" type="application/ld+json">
${JSON.stringify(data, null, 2).replace(/</g, '\\u003c')}
  </script>`;

  // Remove only JSON-LD previously generated by this script.
  const cleanHtml = html.replace(
    /<script\b(?=[^>]*\bid=["']mc-json-ld["'])[^>]*>[\s\S]*?<\/script>\s*/gi,
    '',
  );

  if (!cleanHtml.includes('</head>')) {
    throw new Error('HTML document has no closing head tag.');
  }

  return cleanHtml.replace('</head>', `${script}\n</head>`);
};

/* WRITE JSON-LD */
const writePage = (route, language, product, article) => {
  const localizedPath = getLocalizedPath(route.path, language);
  const relativePath = localizedPath.replace(/^\/+/, '');

  const outputFile = path.join(BUILD_DIR, relativePath, 'index.html');

  if (!fs.existsSync(outputFile)) {
    throw new Error(`Generated HTML not found: ${outputFile}`);
  }

  const html = fs.readFileSync(outputFile, 'utf8');

  const data = buildGraph({
    route,
    language,
    product,
    article,
  });

  const updatedHtml = injectJsonLd(html, data);

  fs.writeFileSync(outputFile, updatedHtml, 'utf8');

  console.log(`JSON-LD generated: ${localizedPath}`);
};

/* MAIN GENERATOR */
const generate = async () => {
  if (!fs.existsSync(path.join(BUILD_DIR, 'index.html'))) {
    throw new Error('Vite build not found. Run npm run build and generate-seo-pages.js first.');
  }

  if (!imageExists(LOGO)) {
    throw new Error(`Organization logo not found: ${LOGO}`);
  }

  const [{ products }, { news }] = await Promise.all([
    loadTypescriptData('src/data/products.ts'),
    loadTypescriptData('src/data/news.ts'),
  ]);

  if (!Array.isArray(products) || !Array.isArray(news)) {
    throw new Error('Products or news data could not be loaded.');
  }

  const productRoutes = products.map((product) => ({
    path: `/products/${product.slug}`,
    key: `product.${product.id}`,
    product,
  }));

  const articleKeys = {
    'wine-paris-2026': 'wineParis2026',
    'merry-christmas-from-monte-carlo-vermouth': 'merryChristmas',
    'from-bitter-tincture-to-sweet-trendsetter': 'bitterTincture',
    'monte-carlo-vermouth-available-online': 'availableOnline',
    'chalet-monte-carlo-vermouth': 'chalet',
    'monte-carlo-vermouth-living-wall': 'livingWall',
  };

  const newsRoutes = news.map((article) => {
    const key = articleKeys[article.id];

    if (!key) {
      throw new Error(`Unknown news SEO key: ${article.id}`);
    }

    return {
      path: `/news/${article.id}`,
      key: `article.${key}`,
      article,
    };
  });

  const routes = [...staticRoutes, ...productRoutes, ...newsRoutes, ...legalRoutes];

  let count = 0;

  for (const route of routes) {
    for (const language of languages) {
      writePage(route, language, route.product, route.article);

      count++;
    }
  }

  console.log(`\nJSON-LD generation complete: ${count} pages.`);
};

generate().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
