// What changes when the app runs behind a hosting proxy. Needs no database.
process.env.JWT_SECRET = 'test-only-secret';
process.env.CLIENT_IP_HEADER = 'cf-connecting-ip';

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import express from 'express';

const { app } = await import('../src/app.js');
const { frontend } = await import('../src/frontend.js');

async function listen(t, target) {
  const server = target.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => server.close());
  return `http://127.0.0.1:${server.address().port}`;
}

test('each visitor behind the proxy has their own attempt limit', async (t) => {
  const base = await listen(t, app);
  const attempt = async (ip) => (await fetch(`${base}/api/auth/signup`, {
    method: 'POST', headers: { 'CF-Connecting-IP': ip, 'X-Forwarded-For': ip },
  })).status;
  for (let i = 0; i < 20; i++) assert.equal(await attempt('203.0.113.1'), 400);
  assert.equal(await attempt('203.0.113.1'), 429);
  assert.equal(await attempt('203.0.113.2'), 400);
});

test('the built frontend opens on any page, without hiding missing files or API errors', async (t) => {
  const dir = mkdtempSync(path.join(tmpdir(), 'laundry-mate-'));
  t.after(() => rmSync(dir, { recursive: true }));
  mkdirSync(path.join(dir, 'assets'));
  writeFileSync(path.join(dir, 'index.html'), '<title>Site</title>');
  writeFileSync(path.join(dir, 'assets', 'app-1a2b.js'), '1');
  const base = await listen(t, express().use(frontend(dir)));

  for (const page of ['/', '/login', '/owner/orders/5']) {
    const res = await fetch(base + page);
    assert.match(await res.text(), /Site/);
    assert.equal(res.headers.get('cache-control'), 'no-cache');
  }
  assert.match((await fetch(`${base}/assets/app-1a2b.js`)).headers.get('cache-control'), /immutable/);
  assert.equal((await fetch(`${base}/assets/old.js`)).status, 404);
  assert.equal((await fetch(`${base}/api/unknown`)).status, 404);
});

test('a missing frontend build is reported clearly', () => {
  assert.throws(() => frontend('no-such-folder'), /not built/);
});
