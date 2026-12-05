import 'dotenv/config';
import assert from 'node:assert/strict';
import app from './src/app.js';
import pool from './src/db/pool.js';

function extractCookie(res) {
  const cookies = res.headers.getSetCookie?.() || [];
  if (cookies.length === 0) {
    const single = res.headers.get('set-cookie');
    return single ? single.split(';')[0] : '';
  }
  return cookies.map((c) => c.split(';')[0]).join('; ');
}

async function request(baseUrl, path, { method = 'GET', cookie = '', body } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, cookie: extractCookie(res), data };
}

async function main() {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  const createdUserIds = [];

  try {
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;
    const stamp = Date.now();

    const regA = await request(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: { identifier: `idor_a_${stamp}`, password: 'strongpassword123' },
    });
    assert.equal(regA.status, 201, `Register A expected 201, got ${regA.status}`);
    createdUserIds.push(regA.data.user.id);

    const regB = await request(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: { identifier: `idor_b_${stamp}`, password: 'strongpassword123' },
    });
    assert.equal(regB.status, 201, `Register B expected 201, got ${regB.status}`);
    createdUserIds.push(regB.data.user.id);

    const createRes = await request(baseUrl, '/api/incidents', {
      method: 'POST',
      cookie: regA.cookie,
      body: { title: 'Test incident', platform: 'Telegram' },
    });
    assert.equal(createRes.status, 201, `Create incident expected 201, got ${createRes.status}`);
    const incidentId = createRes.data.incident.id;

    const getB = await request(baseUrl, `/api/incidents/${incidentId}`, {
      method: 'GET',
      cookie: regB.cookie,
    });
    assert.equal(getB.status, 404, `B GET expected 404, got ${getB.status}`);

    const patchB = await request(baseUrl, `/api/incidents/${incidentId}`, {
      method: 'PATCH',
      cookie: regB.cookie,
      body: { title: 'Tampered' },
    });
    assert.equal(patchB.status, 404, `B PATCH expected 404, got ${patchB.status}`);

    const delB = await request(baseUrl, `/api/incidents/${incidentId}`, {
      method: 'DELETE',
      cookie: regB.cookie,
    });
    assert.equal(delB.status, 404, `B DELETE expected 404, got ${delB.status}`);

    console.log('PASS');
  } finally {
    if (createdUserIds.length > 0) {
      await pool.query('DELETE FROM users WHERE id = ANY($1::uuid[])', [createdUserIds]).catch(() => {});
    }
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  }
}

main().catch((err) => {
  console.error('FAIL:', err.message);
  process.exit(1);
});
