const test = require('node:test');
const assert = require('node:assert/strict');
const { classifyStatus, crawlerAllowed, isCloudflareChallenge, auditHasBlockers } = require('../scripts/check-live-urls.cjs');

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

test('Cloudflare challenge is classified as an audit blocker, not a clean pass', () => {\n  assert.equal(isCloudflareChallenge({ status: 403, cfMitigated: 'challenge' }), true);\n  assert.equal(isCloudflareChallenge({ status: 403, cfMitigated: null, text: 'Just a moment...' }), true);\n  assert.equal(isCloudflareChallenge({ status: 200, cfMitigated: null, text: 'OK' }), false);\n  assert.equal(auditHasBlockers({ errors: [], blockers: ['Cloudflare challenge'] }), true);\n  assert.equal(auditHasBlockers({ errors: [], blockers: [] }), false);\n});\n