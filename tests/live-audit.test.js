const test = require('node:test');
const assert = require('node:assert/strict');
const { classifyStatus, crawlerAllowed, auditStatus } = require('../scripts/check-live-urls.cjs');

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

test('audit status blocks a Cloudflare-challenged crawl even when there are no errors', () => {
  assert.equal(auditStatus({ sitemapURLs: 12, pagesChecked: 0 }, ['Cloudflare challenge'], []), 'blocked');
});

test('audit status blocks an empty sitemap and zero inspected pages', () => {
  assert.equal(auditStatus({ sitemapURLs: 0, pagesChecked: 0 }, [], []), 'blocked');
});

test('audit status blocks partial inspection', () => {
  assert.equal(auditStatus({ sitemapURLs: 12, pagesChecked: 11 }, [], []), 'blocked');
});

test('audit status passes only a complete, non-empty crawl without blockers or errors', () => {
  assert.equal(auditStatus({ sitemapURLs: 12, pagesChecked: 12 }, [], []), 'passed');
});

test('audit status fails when crawl errors exist', () => {
  assert.equal(auditStatus({ sitemapURLs: 12, pagesChecked: 12 }, [], ['HTTP 500']), 'failed');
});

test('audit status blocks when summary is missing after an incomplete audit', () => {
  assert.equal(auditStatus(undefined, [], []), 'blocked');
});

test('audit status blocks a challenged crawl even when there are no errors', () => {
  assert.equal(auditStatus({ sitemapURLs: 12, pagesChecked: 0 }, ['Cloudflare challenge'], []), 'blocked');
});

test('audit status blocks an empty sitemap and zero inspected pages', () => {
  assert.equal(auditStatus({ sitemapURLs: 0, pagesChecked: 0 }, [], []), 'blocked');
});

test('audit status blocks partial inspection', () => {
  assert.equal(auditStatus({ sitemapURLs: 12, pagesChecked: 11 }, [], []), 'blocked');
});

test('audit status passes only a complete non-empty crawl', () => {
  assert.equal(auditStatus({ sitemapURLs: 12, pagesChecked: 12 }, [], []), 'passed');
});

test('audit status fails when crawl errors exist', () => {
  assert.equal(auditStatus({ sitemapURLs: 12, pagesChecked: 12 }, [], ['HTTP 500']), 'failed');
});

test('audit status blocks when the audit summary is missing', () => {
  assert.equal(auditStatus(undefined, [], []), 'blocked');
});
