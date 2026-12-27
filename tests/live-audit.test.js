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

test('live audit passes only when pages were inspected with no errors or blockers', () => {
  const { auditExitCode } = require('../scripts/check-live-urls.cjs');
  assert.equal(auditExitCode({ errors: [], blockers: [], summary: { sitemapURLs: 2, pagesChecked: 2 } }), 0);
});

test('live audit fails closed when a Cloudflare challenge blocks inspection', () => {
  const { auditExitCode } = require('../scripts/check-live-urls.cjs');
  assert.equal(auditExitCode({ errors: [], blockers: ['Cloudflare challenge'], summary: { sitemapURLs: 0, pagesChecked: 0 } }), 1);
});

test('live audit fails closed when sitemap contains zero URLs without another error', () => {
  const { auditExitCode } = require('../scripts/check-live-urls.cjs');
  assert.equal(auditExitCode({ errors: [], blockers: [], summary: { sitemapURLs: 0, pagesChecked: 0 } }), 1);
});

test('live audit fails when page inspection reports errors', () => {
  const { auditExitCode } = require('../scripts/check-live-urls.cjs');
  assert.equal(auditExitCode({ errors: ['Missing canonical'], blockers: [], summary: { sitemapURLs: 1, pagesChecked: 1 } }), 1);
});

test('live audit fails closed when sitemap inspection is partial', () => {
  const { auditExitCode } = require('../scripts/check-live-urls.cjs');
  assert.equal(auditExitCode({ errors: [], blockers: [], summary: { sitemapURLs: 12, pagesChecked: 11 } }), 1);
});

test('live audit fails closed when the summary is missing', () => {
  const { auditExitCode } = require('../scripts/check-live-urls.cjs');
  assert.equal(auditExitCode({ errors: [], blockers: [] }), 1);
});
