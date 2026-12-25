const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createPdfQuotaKey } = require('../lib/pdf-quota');

const root = path.join(__dirname, '..');

test('two browsers on the same public IP share one PDF quota key', () => {
  const firstBrowser = createPdfQuotaKey('203.0.113.10', 'test-secret');
  const secondBrowser = createPdfQuotaKey('203.0.113.10', 'test-secret');
  assert.equal(firstBrowser, secondBrowser);
});

test('a browser on a different public IP gets a separate PDF quota key', () => {
  const homeWifi = createPdfQuotaKey('203.0.113.10', 'test-secret');
  const mobileNetwork = createPdfQuotaKey('203.0.113.11', 'test-secret');
  assert.notEqual(homeWifi, mobileNetwork);
});

test('PDF quota key is a keyed digest, not a raw IP address', () => {
  const key = createPdfQuotaKey('203.0.113.10', 'test-secret');
  assert.match(key, /^[a-f0-9]{64}$/);
  assert.ok(!key.includes('203.0.113.10'));
});

test('PDF allowance endpoint derives the shared key from the server-observed client IP', () => {
  const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
  assert.match(server, /createPdfQuotaKey\(req\.ip,\s*process\.env\.ADMIN_TOKEN\)/);
  assert.doesNotMatch(server, /visitorId/);
  const editor = fs.readFileSync(path.join(root, 'frontend', 'public', 'pdf-editor.mjs'), 'utf8');
  assert.doesNotMatch(editor, /pdfVisitorId|visitorId/);
});
