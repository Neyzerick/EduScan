const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const next = require('next');
const { crearAplicacion } = require('../../api/dist/app.js');

test('Next.js → NestJS → Prisma → PostgreSQL', async (t) => {
  const api = await crearAplicacion();
  t.after(() => api.close());
  await api.listen(0, '127.0.0.1');
  process.env.API_URL = (await api.getUrl()) + '/api/v1';
  const response = await fetch(process.env.API_URL + '/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok', database: 'up' });
  const web = next({ dev: false });
  await web.prepare();
  const server = createServer(web.getRequestHandler());
  t.after(async () => {
    server.close();
    await web.close();
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const page = await fetch(origin + '/health');
  assert.equal(page.status, 200);
  assert.equal(page.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(page.headers.get('referrer-policy'), 'same-origin');
  assert.match(
    page.headers.get('content-security-policy'),
    /frame-ancestors 'none'/,
  );
  assert.match(await page.text(), /API y PostgreSQL conectados/);
  const { randomBytes } = require('node:crypto');
  const {
    calcularHashClave,
  } = require('../../api/dist/identidad/credenciales');
  const { ServicioPrisma } = require('../../api/dist/datos/prisma.service');
  const db = api.get(ServicioPrisma).db;
  const username = 'web' + randomBytes(10).toString('hex');
  const password = randomBytes(16).toString('hex');
  const user = await db.usuario.create({
    data: {
      username,
      passwordHash: await calcularHashClave(password),
      platformAdmin: true,
    },
  });
  t.after(async () => {
    await db.usuario.delete({ where: { id: user.id } });
    await db.$disconnect();
  });
  const post = (fields, headers = {}) =>
    fetch(origin + '/session', {
      method: 'POST',
      redirect: 'manual',
      headers: { origin, ...headers },
      body: new URLSearchParams(fields),
    });
  assert.equal((await post({}, { origin: 'https://example.org' })).status, 403);
  const login = await post({ username, password });
  assert.equal(login.status, 303);
  const header = login.headers.get('set-cookie');
  assert.match(header, /HttpOnly/i);
  assert.match(header, /SameSite=Strict/i);
  const cookie = header.split(';')[0];
  const protectedPage = await fetch(origin, { headers: { cookie } });
  assert.match(protectedPage.headers.get('cache-control'), /no-store/);
  assert.ok(!(await protectedPage.text()).includes(cookie.split('=')[1]));
  const view = async () =>
    (await fetch(origin, { headers: { cookie } })).text();
  assert.match(await view(), /Administrador general/);
  assert.equal((await post({ action: 'logout' }, { cookie })).status, 303);
  assert.match(await view(), /Inicia sesión/);
});
