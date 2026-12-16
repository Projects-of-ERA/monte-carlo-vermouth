import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://monte-carlo-vermouth.vercel.app';
const SITE_NAME = 'Monte Carlo Vermouth';

const DEFAULT_IMAGE = '/images/NewsPage/hero/news-hero.webp';

const languages = ['en', 'fr', 'es'] as const;

type Language = (typeof languages)[number];

const locales: Record<Language, string> = {
  en: 'en_US',
  fr: 'fr_FR',
  es: 'es_ES',
};

interface SeoRoute {
  path: string;
  key: string;
  image?: string;
  type?: 'website' | 'article';
}

/* SEO ROUTES */
const routes: SeoRoute[] = [
  // STATIC PAGES
  {
    path: '/',
    key: 'home',
    image: DEFAULT_IMAGE,
  },
  {
    path: '/story',
    key: 'story',
    image: DEFAULT_IMAGE,
  },
  {
    path: '/vermouth',
    key: 'vermouth',
    image: '/images/VermouthPage/hero/vermouth-hero.webp',
  },
  {
    path: '/mixology',
    key: 'mixology',
    image: '/images/MixologyPage/hero/mixology-hero.webp',
  },
  {
    path: '/products',
    key: 'products',
    image: '/images/ProductPage/hero/product-hero.webp',
  },
  {
    path: '/news',
    key: 'news',
    image: DEFAULT_IMAGE,
  },

  // PRODUCTS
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

  // NEWS
  {
    path: '/news/wine-paris-2026',
    key: 'article.wineParis2026',
    image: '/images/NewsDetailPage/wine-paris-2026/hero.webp',
    type: 'article',
  },
  {
    path: '/news/merry-christmas-from-monte-carlo-vermouth',
    key: 'article.merryChristmas',
    image: '/images/NewsDetailPage/merry-christmas/hero.webp',
    type: 'article',
  },
  {
    path: '/news/from-bitter-tincture-to-sweet-trendsetter',
    key: 'article.bitterTincture',
    image: '/images/NewsDetailPage/from-bitter/hero.webp',
    type: 'article',
  },
  {
    path: '/news/monte-carlo-vermouth-available-online',
    key: 'article.availableOnline',
    image: '/images/NewsDetailPage/available-online/hero.webp',
    type: 'article',
  },
  {
    path: '/news/chalet-monte-carlo-vermouth',
    key: 'article.chalet',
    image: '/images/NewsDetailPage/chalet/hero.webp',
    type: 'article',
  },
  {
    path: '/news/monte-carlo-vermouth-living-wall',
    key: 'article.livingWall',
    image: '/images/NewsDetailPage/living-wall/hero.webp',
    type: 'article',
  },

  // LEGAL PAGES
  { path: '/legal-notice', key: 'legal.legalNotice' },
  { path: '/terms-and-conditions', key: 'legal.terms' },
  { path: '/privacy-policy', key: 'legal.privacy' },
  { path: '/cookies-policy', key: 'legal.cookies' },
];

/* HELPERS */
const getLocalizedPath = (route: string, language: Language) => {
  if (language === 'en') return route;

  return route === '/' ? `/${language}` : `/${language}${route}`;
};

const absoluteUrl = (pathname: string) => new URL(pathname, `${SITE_URL}/`).href;

const updateMeta = (attribute: 'name' | 'property', key: string, content: string) => {
  let element = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);
};

const updateLink = (rel: string, href: string, hreflang?: string) => {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`;

  let element = document.querySelector<HTMLLinkElement>(selector);

  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);

    if (hreflang) {
      element.setAttribute('hreflang', hreflang);
    }

    document.head.appendChild(element);
  }

  element.setAttribute('href', href);
};

/* SEO COMPONENT */
const SEO = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  useEffect(() => {
    const segments = pathname.split('/');
    const pathLanguage = segments[1];

    const language: Language = pathLanguage === 'fr' || pathLanguage === 'es' ? pathLanguage : 'en';

    const basePath = language === 'en' ? pathname : pathname.slice(language.length + 1) || '/';

    const normalizedPath = basePath.replace(/\/+$/, '') || '/';

    const route = routes.find((item) => item.path === normalizedPath);

    document.documentElement.lang = language;

    // UNKNOWN ROUTES / 404
    if (!route) {
      const title = t('seo.notFound.title', {
        lng: language,
        defaultValue: `Page Not Found | ${SITE_NAME}`,
      });

      const description = t('seo.notFound.description', {
        lng: language,
        defaultValue: 'The requested page could not be found.',
      });

      document.title = title;

      updateMeta('name', 'description', description);
      updateMeta('name', 'robots', 'noindex, follow');

      // REMOVE CANONICAL & HREFLANG
      document.querySelector('link[rel="canonical"]')?.remove();

      document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => {
        link.remove();
      });

      // REMOVE PREVIOUS PAGE SOCIAL METADATA
      document.querySelectorAll('meta[property^="og:"]').forEach((meta) => {
        meta.remove();
      });

      document.querySelectorAll('meta[name^="twitter:"]').forEach((meta) => {
        meta.remove();
      });

      return;
    }

    // REMOVE 404 ROBOTS META
    document.querySelector('meta[name="robots"]')?.remove();

    // TRANSLATIONS
    const title = t(`seo.${route.key}.title`, { lng: language });
    const description = t(`seo.${route.key}.description`, { lng: language });

    // URLS
    const pageUrl = absoluteUrl(getLocalizedPath(route.path, language));
    const imageUrl = absoluteUrl(route.image || DEFAULT_IMAGE);

    // BASIC SEO
    document.title = title;

    updateMeta('name', 'description', description);

    // OPEN GRAPH
    updateMeta('property', 'og:type', route.type || 'website');
    updateMeta('property', 'og:site_name', SITE_NAME);
    updateMeta('property', 'og:title', title);
    updateMeta('property', 'og:description', description);
    updateMeta('property', 'og:url', pageUrl);
    updateMeta('property', 'og:image', imageUrl);
    updateMeta('property', 'og:locale', locales[language]);

    // OG ALTERNATE LOCALES
    document.querySelectorAll('meta[property="og:locale:alternate"]').forEach((meta) => {
      meta.remove();
    });

    languages
      .filter((lang) => lang !== language)
      .forEach((lang) => {
        const element = document.createElement('meta');
        element.setAttribute('property', 'og:locale:alternate');
        element.setAttribute('content', locales[lang]);
        document.head.appendChild(element);
      });

    // TWITTER / X
    updateMeta('name', 'twitter:card', 'summary_large_image');
    updateMeta('name', 'twitter:title', title);
    updateMeta('name', 'twitter:description', description);
    updateMeta('name', 'twitter:image', imageUrl);

    // CANONICAL
    updateLink('canonical', pageUrl);

    // HREFLANG
    languages.forEach((lang) => {
      const url = absoluteUrl(getLocalizedPath(route.path, lang));

      updateLink('alternate', url, lang);
    });

    updateLink('alternate', absoluteUrl(getLocalizedPath(route.path, 'en')), 'x-default');
  }, [pathname, t]);

  return null;
};

export default SEO;
