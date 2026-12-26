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

test('live audit fails when Cloudflare or backend blockers prevent complete inspection', () => {\n  const { auditFailed } = require('../scripts/check-live-urls.cjs');\n  assert.equal(auditFailed({ errors: [], blockers: ['Cloudflare challenge'] }), true);\n  assert.equal(auditFailed({ errors: [], blockers: [] }), false);\n});\n