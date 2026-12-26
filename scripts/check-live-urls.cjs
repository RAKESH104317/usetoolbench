// Bounded public production audit. No credentials, cookies, ad interaction or quota writes.
const fs = require('node:fs');
const origin = 'https://usetoolbench.in';
const backend = 'https://usetoolbench-deals.onrender.com';
const report = { checkedAt: new Date().toISOString(), origin, backend, endpoints: [], pages: [], links: [], assets: [], duplicates: [], blockers: [], errors: [] };
const headers = { 'User-Agent': 'USETOOLBENCH-owner-live-audit/2.0', Accept: 'text/html,application/xml,text/plain,application/json;q=0.9,*/*;q=0.1' };
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const errors = [];
const blockers = [];
function attr(tag, name) {
  return tag.match(new RegExp('\\b' + name + '\\s*=\\s*["\\x27]([^"\\x27]*)["\\x27]', 'i'))?.[1] || '';
}
function classifyStatus(status) {
  if (status >= 200 && status < 300) return 'ok';
  if (status >= 300 && status < 400) return 'redirect';
  if (status === 404 || status === 410) return 'broken';
  if (status === 429 || status >= 500) return 'transient-or-server-error';
  return 'http-error';
}
function crawlerAllowed(robots, agent, pathname = '/') {
  const groups = [];
  let group = null;
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const match = line.match(/^User-agent:\s*(.+)$/i);
    if (match) {
      if (!group || group.hasRules) { group = { agents: [], rules: [], hasRules: false }; groups.push(group); }
      group.agents.push(match[1].trim().toLowerCase());
    } else if (group && /^(Allow|Disallow):/i.test(line)) {
      group.hasRules = true;
      const m = line.match(/^(Allow|Disallow):\s*(.*)$/i);
      if (m && m[2]) group.rules.push({ allow: m[1].toLowerCase() === 'allow', path: m[2].trim() });
    }
  }
  const named = groups.filter(g => g.agents.some(a => a !== '*' && agent.toLowerCase().includes(a)));
  const selected = named.length ? named : groups.filter(g => g.agents.includes('*'));
  const matches = selected.flatMap(g => g.rules).filter(r => pathname.startsWith(r.path));
  if (!matches.length) return true;
  matches.sort((a,b) => b.path.length - a.path.length);
  const longest = matches.filter(r => r.path.length === matches[0].path.length);
  return longest.some(r => r.allow);
}
function isCloudflareChallenge(r) { return r.status === 403 && (r.cfMitigated === 'challenge' || /Just a moment|cf-chl-/i.test(r.text || '')); }
function isSoft404(requestedUrl, response) {
  if (!response || response.status < 200 || response.status >= 300 || !(response.type || '').toLowerCase().includes('text/html')) return false;
  try {
    const requested = new URL(requestedUrl);
    const finalUrl = new URL(response.finalUrl || requestedUrl);
    const html = response.text || '';
    const lower = html.toLowerCase();
    const headStart = lower.indexOf('<head');
    const headOpenEnd = headStart >= 0 ? lower.indexOf('>', headStart) : -1;
    const headEnd = headOpenEnd >= 0 ? lower.indexOf('</head>', headOpenEnd) : -1;
    const head = headEnd >= 0 ? html.slice(headOpenEnd + 1, headEnd) : '';
    const tags = head.split(/<link\\b/i).slice(1).map(part => '<link' + part.split('>')[0] + '>');
    const canonicalTag = tags.find(tag => attr(tag, 'rel').toLowerCase().split(/\\s+/).includes('canonical'));
    if (!canonicalTag) return false;
    const canonical = new URL(attr(canonicalTag, 'href'), finalUrl);
    return requested.pathname !== '/' && canonical.origin === origin && canonical.pathname === '/' && finalUrl.pathname === requested.pathname;
  } catch { return false; }
}
async function fetchPublic(url, attempts = 5) {
  let last;
  for (let i = 0; i < attempts; i++) {
    try {
      const response = await fetch(url, { headers, redirect: 'follow', signal: AbortSignal.timeout(18000) });
      const result = { status: response.status, finalUrl: response.url, redirected: response.redirected, type: response.headers.get('content-type') || '', cacheControl: response.headers.get('cache-control'), cfCacheStatus: response.headers.get('cf-cache-status'), cfRay: response.headers.get('cf-ray'), cfMitigated: response.headers.get('cf-mitigated'), server: response.headers.get('server'), text: await response.text() };
      if ((response.status === 404 || response.status === 410 || response.status === 429 || response.status >= 500) && i < attempts - 1) {
        await sleep(response.status >= 500 || response.status === 429 ? 1500 * (i + 1) : 1200);
        continue;
      }
      return result;
    } catch (error) {
      last = error;
      if (i < attempts - 1) await sleep(800 * (i + 1));
    }
  }
  throw last || new Error('Request failed');
}
async function checkEndpoint(url, validate) {
  try {
    const r = await fetchPublic(url);
    const issues = [];
    if (isCloudflareChallenge(r)) blockers.push('Cloudflare challenge prevented automated inspection of ' + url + '; no crawler rule was bypassed.');
    else if (r.status !== 200) issues.push('HTTP ' + r.status);
    if (r.status === 200 && validate) issues.push(...validate(r.text, r.type));
    report.endpoints.push({ url, status: r.status, finalUrl: r.finalUrl, redirected: r.redirected, type: r.type, issues, cacheControl: r.cacheControl, cfCacheStatus: r.cfCacheStatus, cfRay: r.cfRay, cfMitigated: r.cfMitigated });
    errors.push(...issues.map(x => url + ': ' + x));
    return r;
  } catch (e) {
    const issue = e.message || 'Request failed';
    report.endpoints.push({ url, issues: [issue] });
    errors.push(url + ': ' + issue);
    return null;
  }
}
async function main() {
  const [home, robotsResponse, sitemapResponse, pdf] = await Promise.all([
    checkEndpoint(origin + '/', (body, type) => [/text\/html/i.test(type) ? null : 'Homepage is not HTML', /<title[\s>]/i.test(body) ? null : 'Homepage title missing'].filter(Boolean)),
    checkEndpoint(origin + '/robots.txt', (body, type) => [/text\/plain/i.test(type) ? null : 'robots.txt is not plain text', /Sitemap:\s*https:\/\/usetoolbench\.in\/sitemap\.xml/i.test(body) ? null : 'Canonical sitemap reference missing'].filter(Boolean)),
    checkEndpoint(origin + '/sitemap.xml', (body, type) => [/<urlset\b/i.test(body) && /xml/i.test(type) ? null : 'Invalid sitemap response'].filter(Boolean)),
    checkEndpoint(origin + '/edit-pdf/', (body, type) => [/text\/html/i.test(type) ? null : 'PDF editor is not HTML', /pdf/i.test(body) ? null : 'PDF editor content marker missing'].filter(Boolean))
  ]);
  const health = await checkEndpoint(backend + '/health', (body, type) => {
    try {
      if (!/application\/json/i.test(type)) return ['Health endpoint is not JSON'];
      const data = JSON.parse(body);
      if (data.ok !== true) return ['Backend liveness is not healthy'];
      if (data.database !== true) blockers.push('Render backend is live but PostgreSQL readiness is false; quota and database-backed analytics remain fail-closed.');
      return [];
    } catch { return ['Invalid health JSON']; }
  });
  report.backendHealth = health ? { status: health.status, finalUrl: health.finalUrl, body: (() => { try { const d = JSON.parse(health.text); return { ok: d.ok, database: d.database, visitorCounterConfigured: d.visitorCounterConfigured }; } catch { return null; } })() } : null;
  const robots = robotsResponse?.text || '';
  for (const bot of ['Googlebot', 'Bingbot']) {
    const allowed = crawlerAllowed(robots, bot, '/');
    report.endpoints.push({ url: origin + '/robots.txt#' + bot, status: robotsResponse?.status, allowed });
    if (!allowed) errors.push('robots.txt blocks ' + bot + ' at site root');
  }
  const sitemap = sitemapResponse?.text || '';
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gi)].map(m => m[1].trim());
  const unique = [...new Set(urls)];
  if (sitemapResponse?.status === 200 && !unique.length) errors.push('Sitemap contains no URLs');
  if (unique.length !== urls.length) errors.push('Sitemap contains duplicate URLs');
  if (unique.length > 600) blockers.push('Sitemap exceeds safe live-audit limit of 600 URLs; split into batches.');
  const seenTitles = new Map();
  const localLinks = new Set();
  for (const url of unique.slice(0, 600)) {
    let parsed;
    try { parsed = new URL(url); } catch { errors.push('Invalid sitemap URL: ' + url); continue; }
    if (parsed.origin !== origin || parsed.search || parsed.hash || !parsed.pathname.endsWith('/') || parsed.pathname.startsWith('/admin')) {
      errors.push('Noncanonical or disallowed sitemap URL: ' + url); continue;
    }
    const item = { url, issues: [] };
    try {
      const r = await fetchPublic(url);
      item.status = r.status; item.finalUrl = r.finalUrl; item.redirected = r.redirected;
      if (isCloudflareChallenge(r)) { item.challenge = true; blockers.push('Cloudflare challenge prevented automated page inspection: ' + url); } else if (r.status < 200 || r.status >= 300) item.issues.push('HTTP ' + r.status);
      if (r.status >= 200 && r.status < 300) {
        if (!/text\/html/i.test(r.type)) item.issues.push('Non-HTML content type');
        const head = r.text.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || '';
        const title = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || '';
        const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map(x => x[0]);
        const links = [...head.matchAll(/<link\b[^>]*>/gi)].map(x => x[0]);
        const canonical = links.filter(x => attr(x, 'rel').toLowerCase().split(/\s+/).includes('canonical')).map(x => attr(x, 'href'));
        const description = metas.find(x => attr(x, 'name').toLowerCase() === 'description');
        item.title = title;
        item.canonical = canonical;
        if (!title) item.issues.push('Missing title');
        if (!description || !attr(description, 'content')) item.issues.push('Missing meta description');
        if (canonical.length !== 1 || canonical[0] !== url) item.issues.push('Canonical mismatch');
        if (metas.some(x => /^(robots|googlebot)$/i.test(attr(x, 'name')) && /\b(noindex|none)\b/i.test(attr(x, 'content')))) item.issues.push('Sitemap page marked noindex');
        if (title) {
          const key = title.toLowerCase().replace(/\s+/g, ' ');
          if (seenTitles.has(key)) report.duplicates.push({ title, urls: [seenTitles.get(key), url] });
          else seenTitles.set(key, url);
        }
        for (const tag of [...r.text.matchAll(/<a\b[^>]*>/gi)].map(x => x[0])) {
          const href = attr(tag, 'href').trim();
          if (!href || /^(mailto:|tel:|javascript:|#)/i.test(href)) continue;
          try {
            const target = new URL(href, r.finalUrl);
            if (target.origin === origin && !target.pathname.startsWith('/admin/')) { target.hash = ''; localLinks.add(target.href); }
          } catch {}
        }
      }
    } catch (e) { item.issues.push(e.message || 'Fetch failed'); }
    report.pages.push(item);
    errors.push(...item.issues.map(x => url + ': ' + x));
    await sleep(180);
  }
  for (const url of localLinks) {
    const item = { url, issues: [] };
    try {
      const r = await fetchPublic(url);
      item.status = r.status; item.finalUrl = r.finalUrl; item.redirected = r.redirected;
      if (isCloudflareChallenge(r)) { item.challenge = true; blockers.push('Cloudflare challenge prevented automated link inspection: ' + url); } else if (r.status === 404 || r.status === 410 || r.status >= 500 || r.status === 429) item.issues.push('Broken/transient HTTP ' + r.status);
      else if (r.status < 200 || r.status >= 400) item.issues.push('HTTP ' + r.status);
      else if (isSoft404(url, r)) item.issues.push('Soft 404: server returned HTML with homepage canonical for a different path');
    } catch (e) { item.issues.push(e.message || 'Fetch failed'); }
    report.links.push(item);
    errors.push(...item.issues.map(x => url + ': ' + x));
    await sleep(100);
  }
  const assetUrls = new Set();
  for (const source of [home?.text, pdf?.text]) {
    if (!source) continue;
    for (const m of source.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/gi)) {
      try { const u = new URL(m[1], origin); if (u.origin === origin) assetUrls.add(u.href); } catch {}
    }
  }
  for (const url of [...assetUrls].slice(0, 8)) {
    try {
      const r = await fetchPublic(url);
      const item = { url, status: r.status, cacheControl: r.cacheControl, cfCacheStatus: r.cfCacheStatus };
      if (r.status !== 200) item.issue = 'HTTP ' + r.status;
      report.assets.push(item);
      if (item.issue) errors.push(url + ': ' + item.issue);
    } catch (e) { errors.push(url + ': ' + e.message); }
  }
  report.summary = {
    sitemapURLs: unique.length, pagesChecked: report.pages.length,
    pageErrors: report.pages.filter(x => x.issues.length).length,
    internalLinksChecked: report.links.length,
    brokenInternalLinks: report.links.filter(x => x.issues.length).length,
    staticAssetsChecked: report.assets.length,
    duplicateTitlePairs: report.duplicates.length,
    endpointErrors: report.endpoints.filter(x => x.issues?.length).length,
    blockers: blockers.length, errors: errors.length
  };
}
if (require.main === module) main().catch(e => errors.push(e.message || 'Audit failed')).finally(() => {
  report.errors = errors; report.blockers = blockers;
  fs.writeFileSync('live-url-audit.json', JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report.summary || {}, null, 2));
  for (const b of blockers) console.warn('BLOCKER: ' + b);
  for (const e of errors) console.error(e);
  if (auditHasBlockers(errors, blockers)) process.exitCode = 1;
});
function auditHasBlockers(errorsList = [], blockersList = []) { return errorsList.length > 0 || blockersList.length > 0; }
module.exports = { classifyStatus, crawlerAllowed, isCloudflareChallenge, isSoft404, auditHasBlockers };
