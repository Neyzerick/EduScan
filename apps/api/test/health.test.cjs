const { test } = require('node:test');
const assert = require('node:assert/strict');
const { crearAplicacion } = require('../dist/app.js');

test('health REST con base sin configurar', async (t) => {
  delete process.env.DATABASE_URL;
  const app = await crearAplicacion();
  t.after(() => app.close());
  await app.listen(0, '127.0.0.1');
  const url = (await app.getUrl()) + '/api/v1/health';
  const live = await fetch(url + '?mode=live');
  assert.equal(live.status, 200);
  assert.deepEqual(await live.json(), { status: 'ok' });
  for (const query of ['?mode=invalid', '?extra=1']) {
    assert.equal((await fetch(url + query)).status, 400);
  }
  const ready = await fetch(url);
  assert.equal(ready.status, 503);
  assert.deepEqual(await ready.json(), {
    status: 'degraded',
    database: 'down',
  });
});
