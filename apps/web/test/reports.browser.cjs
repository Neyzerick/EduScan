const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createServer } = require('node:http');
const path = require('node:path');
const next = require('next');
const { reportFixture } = require('../../api/test/reports.fixture.cjs');

test('F07 • cuatro paneles y descarga PDF desde el navegador', async (t) => {
  const {
    url,
    teacher,
    center,
    family,
    password,
    institutionId,
    prefix,
    competencyId,
    db,
  } = await reportFixture(t);
  process.env.API_URL = url.slice(0, -1);
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const web = next({
    dev: false,
    hostname: '127.0.0.1',
    port: server.address().port,
  });
  t.after(async () => {
    server.close();
    await web.close();
  });
  await web.prepare();
  server.on('request', web.getRequestHandler());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const child = spawn(process.env.PYTHON ?? 'python', ['test/reports.py'], {
    stdio: ['pipe', 'inherit', 'inherit'],
    env: {
      ...process.env,
      PYTHONPATH: path.resolve('../../.local/python'),
      PYTHONIOENCODING: 'utf-8',
    },
  });
  const exit = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', resolve);
  });
  child.stdin.end(
    JSON.stringify({
      origin,
      password,
      institutionId,
      competencyId,
      users: [
        teacher.user,
        center.user,
        family.user,
        prefix.toLowerCase() + 'admin',
      ],
    }),
  );
  assert.equal(await exit, 0);
  assert.equal(await db.asignacionGrupo.count({ where: { institutionId } }), 1);
  assert.equal(
    await db.actividadFamiliar.count({ where: { institutionId } }),
    1,
  );
});
