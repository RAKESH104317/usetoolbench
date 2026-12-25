const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');

const root = path.join(__dirname, '..');

async function unusedPort() {
  return await new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      server.close(error => error ? reject(error) : resolve(port));
    });
  });
}

test('backend stays available in degraded mode when Postgres DNS/connection fails and database APIs fail closed', async t => {
  const port = await unusedPort();
  const child = spawn(process.execPath, ['server.js'], {
    cwd: root,
    env: {
      ...process.env,
      PORT: String(port),
      NODE_ENV: 'test',
      RENDER: 'false',
      DATABASE_URL: 'postgres://test:test@127.0.0.1:1/usetoolbench?connect_timeout=1',
      ADMIN_TOKEN: 'test-only-token'
    },
    stdio: 'ignore'
  });
  t.after(() => { if (!child.killed) child.kill('SIGTERM'); });

  let health;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null) throw new Error('Backend exited before health check');
    try {
      health = await fetch('http://127.0.0.1:' + port + '/health', { signal: AbortSignal.timeout(1000) });
      if (health.ok) break;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(health?.ok, 'health endpoint should remain available');
  const healthBody = await health.json();
  assert.equal(healthBody.ok, true);
  assert.equal(healthBody.database, false);

  const readiness = await fetch('http://127.0.0.1:' + port + '/ready');
  assert.equal(readiness.status, 503, 'readiness must expose unavailable PostgreSQL without taking liveness down');
  assert.deepEqual(await readiness.json(), { ready: false, database: false });

  const allowance = await fetch('http://127.0.0.1:' + port + '/api/pdf/allowance', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pages: 1, visitorId: 'a'.repeat(32) })
  });
  assert.equal(allowance.status, 503, 'quota must fail closed when the database is unavailable');

  const traffic = await fetch('http://127.0.0.1:' + port + '/api/traffic/landing', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{}'
  });
  assert.equal(traffic.status, 503, 'visitor counter must not fabricate counts');
});
