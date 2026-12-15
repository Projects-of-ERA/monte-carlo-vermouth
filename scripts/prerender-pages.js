import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const BUILD_DIR = path.resolve(__dirname, '../dist');

const HOST = '127.0.0.1';
const PORT = 4173;
const BASE_URL = `http://${HOST}:${PORT}`;

const ROOT_PATTERN = /<div id="root"><\/div>/;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
};

const EXCLUDED_DIRECTORIES = new Set(['assets', 'images', 'favicons']);

const selectedRoutes = process.env.PRERENDER_ROUTES
  ? process.env.PRERENDER_ROUTES.split(',').map((route) => route.trim())
  : null;

/* DISCOVER GENERATED SEO PAGES */
const getPages = (directory = BUILD_DIR) => {
  const pages = [];

  const entries = fs.readdirSync(directory, {
    withFileTypes: true,
  });

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRECTORIES.has(entry.name)) {
        pages.push(...getPages(fullPath));
      }

      continue;
    }

    if (!entry.isFile() || entry.name !== 'index.html') {
      continue;
    }

    const html = fs.readFileSync(fullPath, 'utf8');

    // INCLUDE ONLY GENERATED SEO PAGES
    if (!html.includes('rel="canonical"')) {
      continue;
    }

    if (!ROOT_PATTERN.test(html)) {
      throw new Error(`Empty root container not found: ${fullPath}`);
    }

    const relativePath = path.relative(BUILD_DIR, path.dirname(fullPath)).split(path.sep).join('/');

    const route = relativePath ? `/${relativePath}` : '/';

    const language =
      route === '/fr' || route.startsWith('/fr/')
        ? 'fr'
        : route === '/es' || route.startsWith('/es/')
          ? 'es'
          : 'en';

    pages.push({
      route,
      language,
      htmlPath: fullPath,
    });
  }

  return pages;
};

/* LOCAL SERVER */
const server = http.createServer((req, res) => {
  let pathname;

  try {
    pathname = decodeURIComponent(new URL(req.url, BASE_URL).pathname);
  } catch {
    res.writeHead(400);
    res.end('Bad request');
    return;
  }

  let filePath = path.resolve(BUILD_DIR, `.${pathname}`);

  if (filePath !== BUILD_DIR && !filePath.startsWith(`${BUILD_DIR}${path.sep}`)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const extension = path.extname(filePath).toLowerCase();

  res.writeHead(200, {
    'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
  });

  fs.createReadStream(filePath).pipe(res);
});

/* PRERENDER */
const prerender = async () => {
  const indexPath = path.join(BUILD_DIR, 'index.html');

  if (!fs.existsSync(indexPath)) {
    throw new Error('Build not found. Run npm run build first.');
  }

  const allPages = getPages();

  if (allPages.length !== 54) {
    throw new Error(`Expected 54 SEO pages, found ${allPages.length}.`);
  }

  const pages = selectedRoutes
    ? allPages.filter(({ route }) => selectedRoutes.includes(route))
    : allPages;

  if (selectedRoutes && pages.length !== new Set(selectedRoutes).size) {
    throw new Error('One or more selected routes were not found.');
  }

  console.log(`Found ${allPages.length} SEO pages.`);
  console.log(`Pages selected for prerender: ${pages.length}`);

  let browser;
  const results = [];

  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(PORT, HOST, resolve);
    });

    console.log(`Local server started: ${BASE_URL}`);

    /* LAUNCH CHROMIUM */
    if (process.env.VERCEL === '1') {
      console.log('Launching Sparticuz Chromium on Vercel.');

      const { default: sparticuzChromium } = await import('@sparticuz/chromium');

      browser = await chromium.launch({
        args: sparticuzChromium.args.filter((arg) => arg !== '--single-process'),
        executablePath: await sparticuzChromium.executablePath(),
        headless: true,
      });
    } else {
      console.log('Launching local Playwright Chromium.');

      browser = await chromium.launch({
        headless: true,
      });
    }

    /* PRERENDER PAGES */
    for (const { route, language, htmlPath } of pages) {
      const page = await browser.newPage({
        viewport: {
          width: 1440,
          height: 900,
        },
        locale: language === 'fr' ? 'fr-FR' : language === 'es' ? 'es-ES' : 'en-US',
      });

      try {
        /* BLOCK EXTERNAL REQUESTS AND MEDIA */
        await page.route('**/*', (requestRoute) => {
          const request = requestRoute.request();
          const url = new URL(request.url());

          if (
            url.origin !== BASE_URL ||
            url.pathname.startsWith('/api/') ||
            request.resourceType() === 'media'
          ) {
            return requestRoute.abort();
          }

          return requestRoute.continue();
        });

        const pageErrors = [];

        page.on('pageerror', (error) => {
          pageErrors.push(error.message);
          console.error(`Browser error [${route}]: ${error.message}`);
        });

        console.log(`\nPrerendering: ${route}`);

        const response = await page.goto(`${BASE_URL}${route}`, {
          waitUntil: 'domcontentloaded',
        });

        if (!response || !response.ok()) {
          throw new Error(`Failed to load page: ${route}`);
        }

        /* WAIT FOR REACT CONTENT */
        await page.waitForSelector('#root main h1', {
          state: 'attached',
          timeout: 30000,
        });

        await page.waitForSelector('#root footer', {
          state: 'attached',
          timeout: 30000,
        });

        const rootHtml = await page.locator('#root').innerHTML();

        if (!rootHtml.trim()) {
          throw new Error(`Rendered root is empty: ${route}`);
        }

        if (pageErrors.length) {
          throw new Error(`Browser errors detected: ${route}`);
        }

        const originalHtml = fs.readFileSync(htmlPath, 'utf8');

        if (!ROOT_PATTERN.test(originalHtml)) {
          throw new Error(`Empty root container not found: ${route}`);
        }

        /* INSERT RENDERED BODY */
        const prerenderedHtml = originalHtml.replace(
          ROOT_PATTERN,
          () => `<div id="root">${rootHtml}</div>`,
        );

        results.push({
          htmlPath,
          html: prerenderedHtml,
        });

        console.log(`Prerendered: ${route}`);
        console.log(`Original: ${Buffer.byteLength(originalHtml)} bytes`);
        console.log(`Prerendered: ${Buffer.byteLength(prerenderedHtml)} bytes`);
      } finally {
        await page.close();
      }
    }

    /* WRITE ONLY AFTER SUCCESS */
    for (const { htmlPath, html } of results) {
      fs.writeFileSync(htmlPath, html, 'utf8');
    }

    console.log(`\nPrerendering complete: ${results.length}/${pages.length} pages.`);
  } finally {
    if (browser) {
      await browser.close();
    }

    if (server.listening) {
      await new Promise((resolve) => server.close(resolve));
    }
  }
};

prerender().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
