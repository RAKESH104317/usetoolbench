// SEO crawlability quality gate for generated public pages.
// Run after: npm run build (from repository root).
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', 'frontend', 'dist');
const origin = 'https://usetoolbench.in';
const fail = [];
const exists = p => fs.existsSync(path.join(root, p));
if (!exists('sitemap.xml')) fail.push('Missing sitemap.xml');
if (!exists('robots.txt')) fail.push('Missing robots.txt');
const sitemap = exists('sitemap.xml') ? fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8') : '';
const robots = exists('robots.txt') ? fs.readFileSync(path.join(root, 'robots.txt'), 'utf8') : '';
if (!/Sitemap:\s*https:\/\/usetoolbench\.in\/sitemap\.xml/i.test(robots)) fail.push('robots.txt lacks canonical sitemap reference');
if (!/Disallow:\s*\/admin/i.test(robots)) fail.push('Admin disallow rule missing');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (!urls.length) fail.push('Sitemap has no URLs');
if (new Set(urls).size !== urls.length) fail.push('Duplicate sitemap URLs');
let checked = 0;
const seenTitles = new Map();
for (const url of urls) {
  let parsed;
  try { parsed = new URL(url); } catch { fail.push('Invalid sitemap URL: ' + url); continue; }
  if (parsed.origin !== origin || !parsed.pathname.endsWith('/') || parsed.search || parsed.hash) {
    fail.push('Noncanonical sitemap URL: ' + url); continue;
  }
  if (parsed.pathname.startsWith('/admin')) { fail.push('Admin route in sitemap: ' + url); continue; }
  const file = path.join(root, decodeURIComponent(parsed.pathname.slice(1)), 'index.html');
  if (!fs.existsSync(file)) { fail.push('Missing sitemap target: ' + url); continue; }
  const html = fs.readFileSync(file, 'utf8');
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim();
  const desc = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)/i)?.[1];
  const canon = [...html.matchAll(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)/gi)].map(m => m[1]);
  if (!title) fail.push('Missing title: ' + url);
  if (title && /\| USETOOLBENCH \| USETOOLBENCH/.test(title)) fail.push('Duplicated title suffix: ' + url);
  if (title) { if (seenTitles.has(title)) fail.push('Duplicate title: ' + title + ' (' + seenTitles.get(title) + ', ' + url + ')'); else seenTitles.set(title, url); }
  if (parsed.pathname.startsWith('/blog/') && parsed.pathname !== '/blog/') {
    if (!/"@type":"Article"/.test(html)) fail.push('Blog Article schema missing: ' + url);
    if (!/<meta property="og:type" content="article">/.test(html)) fail.push('Blog og:type article missing: ' + url);
  }
  if (!desc) fail.push('Missing description: ' + url);
  if (canon.length !== 1 || canon[0] !== url) fail.push('Canonical mismatch: ' + url);
  if (!/max-image-preview:large/i.test(html)) fail.push('Discover image-preview directive missing: ' + url);
  if (/og:image[^>]*\.svg/i.test(html)) fail.push('og:image must be a raster image, not SVG: ' + url);
  if (/href=["']\/(?:pdf-editing-checklist|calculator-result-checklist)\//.test(html)) fail.push('Internal link to retired checklist redirect: ' + url);
  if (!/application\/ld\+json/i.test(html)) fail.push('Missing structured data: ' + url);
  checked++;
}
// PR-1 flagship guards: exam preset pages in sitemap, cluster related links, presets present.
for (const route of ['/ssc-signature-resizer/', '/ibps-photo-signature-resizer/']) {
  if (!urls.includes(origin + route)) fail.push('Flagship preset page missing from sitemap: ' + route);
}
for (const route of ['/ssc-signature-resizer/', '/ibps-photo-signature-resizer/', '/resize-image-to-20kb/', '/signature-resizer/']) {
  const file = path.join(root, route.slice(1), 'index.html');
  if (!fs.existsSync(file)) { fail.push('Flagship page missing: ' + route); continue; }
  const html = fs.readFileSync(file, 'utf8');
  if (!html.includes('exam-preset')) fail.push('Exam preset buttons missing: ' + route);
  if (!html.includes('photo-min-kb')) fail.push('Min-max range input missing: ' + route);
  const related = html.match(/Related tools and resources[\s\S]*?<\/section>/)?.[0] || '';
  if (/bmi-calculator|area-converter/.test(related)) fail.push('Alphabetical junk related links on flagship page: ' + route);
  if (!/ssc-signature-resizer|ibps-photo-signature-resizer/.test(related)) fail.push('Cluster related links missing exam pages: ' + route);
}
const compressFile = path.join(root, 'compress-pdf', 'index.html');
if (fs.existsSync(compressFile)) {
  const html = fs.readFileSync(compressFile, 'utf8');
  if (!html.includes('pdf-target')) fail.push('Compress PDF target presets missing');
  if (!html.includes('PDF size kam')) fail.push('Compress PDF Hindi block missing');
}
// Flagship PDF tool guards: Hindi guide + FAQ present on top-demand pages.
for (const route of ['/jpg-to-pdf/', '/pdf-to-word/', '/pdf-to-jpg/', '/merge-pdf/']) {
  const file = path.join(root, route.slice(1), 'index.html');
  if (!fs.existsSync(file)) { fail.push('Flagship PDF page missing: ' + route); continue; }
  const html = fs.readFileSync(file, 'utf8');
  if (!/kaise (?:banayein|karein)/.test(html)) fail.push('Flagship Hindi guide missing: ' + route);
  if (!html.includes('Frequently asked questions')) fail.push('Flagship FAQ missing: ' + route);
  if (!/compress-pdf|jpg-to-pdf|merge-pdf|resize-image-to-20kb/.test(html)) fail.push('Flagship cluster links missing: ' + route);
}
console.log('Checked ' + checked + ' public sitemap pages.');
if (fail.length) { console.error(fail.slice(0,80).join('\n')); console.error(fail.length + ' SEO errors'); process.exitCode = 1; }
else console.log('SEO discovery quality gate passed.');
