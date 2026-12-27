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
