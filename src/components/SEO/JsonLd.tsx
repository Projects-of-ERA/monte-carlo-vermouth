import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

import { products } from '../../data/products';
import { news } from '../../data/news';

const SITE_URL = 'https://monte-carlo-vermouth.vercel.app';
const SITE_NAME = 'Monte Carlo Vermouth';
const LOGO = '/images/header/main-logo-white-bg.png';

const languages = ['en', 'fr', 'es'] as const;
type Language = (typeof languages)[number];

const organizationId = `${SITE_URL}/#organization`;
const legalEntityId = `${SITE_URL}/#legal-entity`;
const websiteId = `${SITE_URL}/#website`;

const articleKeys: Record<string, string> = {
  'wine-paris-2026': 'wineParis2026',
  'merry-christmas-from-monte-carlo-vermouth': 'merryChristmas',
  'from-bitter-tincture-to-sweet-trendsetter': 'bitterTincture',
  'monte-carlo-vermouth-available-online': 'availableOnline',
  'chalet-monte-carlo-vermouth': 'chalet',
  'monte-carlo-vermouth-living-wall': 'livingWall',
};

const staticRoutes = [
  { path: '/', key: 'home', type: 'WebPage' },
  { path: '/story', key: 'story', type: 'WebPage' },
  { path: '/vermouth', key: 'vermouth', type: 'WebPage' },
  { path: '/mixology', key: 'mixology', type: 'WebPage' },
  { path: '/products', key: 'products', type: 'CollectionPage' },
  { path: '/news', key: 'news', type: 'CollectionPage' },
];

const legalRoutes = [
  { path: '/legal-notice', key: 'legal.legalNotice' },
  { path: '/terms-and-conditions', key: 'legal.terms' },
  { path: '/privacy-policy', key: 'legal.privacy' },
  { path: '/cookies-policy', key: 'legal.cookies' },
];

const breadcrumbLabels: Record<Language, Record<string, string>> = {
  en: {
    home: 'Home',
    story: 'Our Story',
    vermouth: 'The Vermouth',
    mixology: 'Mixology',
    products: 'Products',
    news: 'News',
    'legal.legalNotice': 'Legal Notice',
    'legal.terms': 'Terms and Conditions',
    'legal.privacy': 'Privacy Policy',
    'legal.cookies': 'Cookies Policy',
  },
  fr: {
    home: 'Accueil',
    story: 'Notre histoire',
    vermouth: 'Le Vermouth',
    mixology: 'Mixologie',
    products: 'Produits',
    news: 'Actualités',
    'legal.legalNotice': 'Mentions légales',
    'legal.terms': 'Conditions générales de vente',
    'legal.privacy': 'Politique de confidentialité',
    'legal.cookies': 'Politique de cookies',
  },
  es: {
    home: 'Inicio',
    story: 'Nuestra historia',
    vermouth: 'El Vermut',
    mixology: 'Mixología',
    products: 'Productos',
    news: 'Noticias',
    'legal.legalNotice': 'Aviso legal',
    'legal.terms': 'Términos y condiciones',
    'legal.privacy': 'Política de privacidad',
    'legal.cookies': 'Política de cookies',
  },
};

const months: Record<string, string> = {
  January: '01',
  February: '02',
  March: '03',
  April: '04',
  May: '05',
  June: '06',
  July: '07',
  August: '08',
  September: '09',
  October: '10',
  November: '11',
  December: '12',
};

/* HELPERS */
const absoluteUrl = (path: string) => new URL(path, `${SITE_URL}/`).href;

const getLocalizedPath = (path: string, language: Language) =>
  language === 'en' ? path : path === '/' ? `/${language}` : `/${language}${path}`;

const getDate = (date: { day: string; month: string; year: string }) =>
  `${date.year}-${months[date.month]}-${date.day.padStart(2, '0')}`;

/* GLOBAL SCHEMAS */
const buildOrganization = () => ({
  '@type': 'Organization',
  '@id': organizationId,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: {
    '@type': 'ImageObject',
    url: absoluteUrl(LOGO),
  },
  sameAs: [
    'https://www.instagram.com/montecarlo_vermouth',
    'https://www.facebook.com/montecarlovermouth',
  ],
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

const buildWebsite = () => ({
  '@type': 'WebSite',
  '@id': websiteId,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  inLanguage: languages,
  about: { '@id': organizationId },
  publisher: { '@id': legalEntityId },
});

/* COMPONENT */
const JsonLd = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  useEffect(() => {
    const pathLanguage = pathname.split('/')[1];

    const language: Language = pathLanguage === 'fr' || pathLanguage === 'es' ? pathLanguage : 'en';

    const basePath = language === 'en' ? pathname : pathname.slice(language.length + 1) || '/';

    const normalizedPath = basePath.replace(/\/+$/, '') || '/';

    const existingScript = document.getElementById('mc-json-ld');

    const staticRoute = staticRoutes.find((item) => item.path === normalizedPath);
    const legalRoute = legalRoutes.find((item) => item.path === normalizedPath);

    const product = products.find((item) => `/products/${item.slug}` === normalizedPath);
    const article = news.find((item) => `/news/${item.id}` === normalizedPath);

    // REMOVE JSON-LD ON 404 PAGES
    if (!staticRoute && !legalRoute && !product && !article) {
      existingScript?.remove();
      return;
    }

    const routePath = normalizedPath;

    const seoKey =
      staticRoute?.key ||
      legalRoute?.key ||
      (product ? `product.${product.id}` : '') ||
      (article ? `article.${articleKeys[article.id]}` : '');

    const title = t(`seo.${seoKey}.title`, { lng: language });
    const description = t(`seo.${seoKey}.description`, { lng: language });

    const pageUrl = absoluteUrl(getLocalizedPath(routePath, language));

    const graph: Record<string, unknown>[] = [];

    // HOME: ORGANIZATION + WEBSITE
    if (routePath === '/') {
      graph.push(buildOrganization(), buildLegalEntity(), buildWebsite());
    }

    // WEBPAGE
    const webPage: Record<string, unknown> = {
      '@type': staticRoute?.type || 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      inLanguage: language,
      isPartOf: { '@id': websiteId },
      about: { '@id': organizationId },
    };

    graph.push(webPage);

    // PRODUCT
    if (product) {
      const productId = `${absoluteUrl(routePath)}#product`;

      webPage.mainEntity = { '@id': productId };

      graph.push({
        '@type': 'Product',
        '@id': productId,
        name: `${SITE_NAME} ${product.shortName}`,
        description,
        image: product.images.map(absoluteUrl),
        brand: {
          '@type': 'Brand',
          name: SITE_NAME,
        },
        offers: {
          '@type': 'Offer',
          url: pageUrl,
          price: product.price,
          priceCurrency: 'EUR',
        },
      });
    }

    // NEWS ARTICLE
    if (article) {
      const articleId = `${pageUrl}#article`;

      webPage.mainEntity = { '@id': articleId };

      graph.push({
        '@type': 'NewsArticle',
        '@id': articleId,
        headline: t(article.titleKey, { lng: language }),
        description,
        image: [absoluteUrl(article.heroImage)],
        datePublished: getDate(article.date),
        inLanguage: language,
        mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
        author: { '@id': organizationId },
        publisher: { '@id': organizationId },
      });
    }

    // BREADCRUMBS
    if (routePath !== '/') {
      const labels = breadcrumbLabels[language];

      const items = [{ name: labels.home, path: '/' }];

      if (product) {
        items.push({ name: labels.products, path: '/products' });
      }

      if (article) {
        items.push({ name: labels.news, path: '/news' });
      }

      const currentName = product
        ? `${SITE_NAME} ${product.shortName}`
        : article
          ? t(article.titleKey, { lng: language })
          : labels[seoKey] || title;

      items.push({ name: currentName, path: routePath });

      const breadcrumbId = `${pageUrl}#breadcrumb`;

      webPage.breadcrumb = { '@id': breadcrumbId };

      graph.push({
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement: items.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          item: absoluteUrl(getLocalizedPath(item.path, language)),
        })),
      });
    }

    // UPDATE EXISTING SCRIPT WITHOUT DUPLICATES
    const script = existingScript || document.createElement('script');

    script.id = 'mc-json-ld';
    script.setAttribute('type', 'application/ld+json');

    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    }).replace(/</g, '\\u003c');

    if (!existingScript) {
      document.head.appendChild(script);
    }
  }, [pathname, t]);

  return null;
};

export default JsonLd;
