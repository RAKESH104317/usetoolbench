const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('homepage explicitly references the bundled SVG favicon', () => {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'frontend', 'index.html'), 'utf8');
  const icon = fs.readFileSync(path.join(root, 'frontend', 'public', 'favicon.svg'), 'utf8');
  assert.match(html, /<link rel="icon" type="image\/svg\+xml" href="\/favicon\.svg"\/>/);
  assert.match(icon, /<svg\b[\s\S]*<\/svg>/);
});

const generator = fs.readFileSync(path.join(__dirname, '..', 'frontend', 'generate-tools.mjs'), 'utf8');
const liveAudit = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'check-live-urls.cjs'), 'utf8');
test('frontend build emits a standards-shaped ICO and live audit checks it', () => {
  assert.match(generator, /Emit a real ICO for legacy browsers/);
  assert.match(generator, /writeUInt16LE\(1, 2\)/);
  assert.match(generator, /writeFileSync\(path\.join\(root, 'favicon\.ico'\), ico\)/);
  assert.match(liveAudit, /favicon\.ico/);
});
