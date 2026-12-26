const test = require('node:test');
const assert = require('node:assert/strict');
const { classifyStatus, crawlerAllowed } = require('../scripts/check-live-urls.cjs');

test('live audit classifies successful, redirected, broken and transient responses', () => {
  assert.equal(classifyStatus(200), 'ok');
  assert.equal(classifyStatus(301), 'redirect');
  assert.equal(classifyStatus(404), 'broken');
  assert.equal(classifyStatus(410), 'broken');
  assert.equal(classifyStatus(503), 'transient-or-server-error');
});

test('wildcard robots policy allows Googlebot and Bingbot at the public root', () => {
  const robots = 'User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: https://usetoolbench.in/sitemap.xml';
  assert.equal(crawlerAllowed(robots, 'Googlebot', '/'), true);
  assert.equal(crawlerAllowed(robots, 'Bingbot', '/'), true);
  assert.equal(crawlerAllowed(robots, 'Googlebot', '/admin/'), false);
});

test('explicit crawler group is evaluated without accidentally inheriting unrelated wildcard blocks', () => {
  const robots = 'User-agent: *\nDisallow: /\nUser-agent: Googlebot\nAllow: /';
  assert.equal(crawlerAllowed(robots, 'Googlebot', '/'), true);
  assert.equal(crawlerAllowed(robots, 'Bingbot', '/'), false);
});

test('live audit detects Cloudflare challenge responses', () => {
  const { isCloudflareChallenge } = require('../scripts/check-live-urls.cjs');
  assert.equal(isCloudflareChallenge({ status: 403, cfMitigated: 'challenge', text: '' }), true);
  assert.equal(isCloudflareChallenge({ status: 403, text: '<title>Just a moment...</title>' }), true);
  assert.equal(isCloudflareChallenge({ status: 404, text: 'Not found' }), false);
  assert.equal(isCloudflareChallenge({ status: 403, text: 'Forbidden' }), false);
});

test('live audit fails closed when errors or blockers exist', () => {
  const { auditHasBlockers } = require('../scripts/check-live-urls.cjs');
  assert.equal(auditHasBlockers([], []), false);
  assert.equal(auditHasBlockers(['404'], []), true);
  assert.equal(auditHasBlockers([], ['Cloudflare challenge']), true);
});

test('live audit detects SPA fallback soft-404s by mismatched homepage canonical', () => {
  const { isSoft404 } = require('../scripts/check-live-urls.cjs');
  const response = {
    status: 200,
    type: 'text/html; charset=utf-8',
    finalUrl: 'https://usetoolbench.in/missing-tool/',
    text: '<html><head><link rel="canonical" href="https://usetoolbench.in/"></head><body>Homepage</body></html>'
  };
  assert.equal(isSoft404('https://usetoolbench.in/missing-tool/', response), true);
  assert.equal(isSoft404('https://usetoolbench.in/', response), false);
  assert.equal(isSoft404('https://usetoolbench.in/missing-tool/', { ...response, status: 404 }), false);
});
