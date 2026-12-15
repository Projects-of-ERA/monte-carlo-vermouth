import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BUILD_DIR = path.resolve(__dirname, '../dist');

const sourceFile = path.join(BUILD_DIR, 'index.html');
const outputFile = path.join(BUILD_DIR, '404.html');

if (!fs.existsSync(sourceFile)) {
  throw new Error('Build not found. Run npm run build first.');
}

let html = fs.readFileSync(sourceFile, 'utf8');

// Remove metadata belonging to the homepage.
html = html
  .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '')
  .replace(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/gi, '')
  .replace(/<meta\b(?=[^>]*\bproperty=["']og:[^"']+["'])[^>]*>/gi, '')
  .replace(/<meta\b(?=[^>]*\bname=["']twitter:[^"']+["'])[^>]*>/gi, '')
  .replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi, '')
  .replace(/<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=)[^>]*>/gi, '')
  .replace(/<script\b(?=[^>]*\bid=["']mc-json-ld["'])[^>]*>[\s\S]*?<\/script>/gi, '');

// Remove empty SEO section comments and extra blank lines.
html = html
  .replace(/<!--\s*(CANONICAL|HREFLANG|BASIC SEO|OPEN GRAPH|TWITTER \/ X)\s*-->/gi, '')
  .replace(/^[ \t]*\r?\n(?:[ \t]*\r?\n)+/gm, '\n');

html = html.replace(
  /<\/head>/i,
  `  <title>404 - Page Not Found | Monte Carlo Vermouth</title>
  <meta name="robots" content="noindex, follow" />
</head>`,
);

fs.writeFileSync(outputFile, html, 'utf8');

console.log('404.html generated successfully.');
