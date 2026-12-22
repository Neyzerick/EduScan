const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const { createServer } = require('node:http');
const path = require('node:path');
const next = require('next');
const { calcularHashClave } = require('../../api/dist/identidad/credenciales');
const { fixture, variant } = require('../../api/test/learning.fixture.cjs');

test('F08 • de diagnóstico a informe en ambos grados', async (t) => {
  const { db, call, comp, admin, institutionId, url, prefix, kid, peer } =
    await fixture(t);
  for (const grade of [5, 6]) {
    const competencyId = await comp(grade);
    const variants = [8, 12, 16, 20, 24, 28].map(variant);
    for (const v of variants.slice(2)) delete v.rubric;
    await call(
      'catalog/competencies/' + competencyId + '/questions',
      { objective: 'Calcular repartos', difficulty: 2, variants },
      201,
      admin,
    );
  }
  const password = randomBytes(20).toString('hex');
  const users = ['kid', 'peer'].map((s) => prefix.toLowerCase() + s);
  await db.usuario.updateMany({
    where: { username: { in: users } },
    data: { passwordHash: await calcularHashClave(password) },
  });
  const teacher = prefix.toLowerCase() + 'teacher';
  const teacherAccount = await db.usuario.create({
    data: {
      username: teacher,
      passwordHash: await calcularHashClave(password),
      memberships: { create: { institutionId, role: 'TEACHER' } },
    },
  });
  const students = await Promise.all(
    [kid, peer].map((token) => call('auth/me', undefined, 200, token)),
  );
  const group = await db.grupoEscolar.create({
    data: {
      institutionId,
      name: 'Grupo piloto',
      members: {
        create: [teacherAccount, ...students].map((u) => ({ userId: u.id })),
      },
    },
  });
  process.env.API_URL = url.slice(0, -1);
  const web = next({ dev: false });
  await web.prepare();
  const server = createServer(web.getRequestHandler());
  t.after(async () => {
    server.close();
    await web.close();
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const child = spawn(process.env.PYTHON ?? 'python', ['test/student.py'], {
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
  child.stdin.end(JSON.stringify({ origin, users, password }));
  assert.equal(await exit, 0);
  const { token } = await call(
    'auth/login',
    { username: teacher, password },
    200,
    null,
  );
  const query =
    '?institutionId=' +
    institutionId +
    '&groupId=' +
    group.id +
    '&from=2020-01-01&to=2099-12-31';
  const report = await call('reports' + query, undefined, 200, token);
  assert.deepEqual(
    report.topics.map((c) => [c.title, c.attempts, c.verify, c.mastered]),
    [
      ['5.º · División', 6, 2, 1],
      ['6.º · División', 6, 2, 1],
    ],
  );
  assert.equal(report.totals.attempts, 12);
  assert.equal(report.totals.missions, 2);
  assert.equal(report.totals.correct, 8);
  for (const suffix of ['', ...students.map((s) => '&studentId=' + s.id)]) {
    const pdf = await fetch(url + 'reports/pdf' + query + suffix, {
      headers: { Authorization: 'Bearer ' + token },
    });
    assert.equal(pdf.status, 200);
    assert.match(pdf.headers.get('cache-control'), /no-store/);
    assert.equal(
      Buffer.from(await pdf.arrayBuffer())
        .subarray(0, 5)
        .toString(),
      '%PDF-',
    );
  }
  assert.equal(
    await db.misionCompletada.count({ where: { institutionId } }),
    2,
  );
  assert.equal(
    await db.recuperacion.count({
      where: { diagnostic: { institutionId }, state: 'MASTERED' },
    }),
    2,
  );
});
