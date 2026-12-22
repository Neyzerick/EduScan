const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes, createHash } = require('node:crypto');
const { crearAplicacion } = require('../dist/app');
const { ServicioPrisma } = require('../dist/datos/prisma.service');
const { calcularHashClave } = require('../dist/identidad/credenciales');

test('F02 • cinco roles, dos instituciones y revocación', async (t) => {
  const app = await crearAplicacion();
  const db = app.get(ServicioPrisma).db;
  const prefix = 'test' + randomBytes(10).toString('hex');
  const password = randomBytes(20).toString('hex');
  const schools = [];
  t.after(async () => {
    try {
      await db.$transaction([
        db.usuario.deleteMany({ where: { username: { startsWith: prefix } } }),
        db.grupoEscolar.deleteMany({
          where: { institutionId: { in: schools } },
        }),
        db.institucion.deleteMany({ where: { id: { in: schools } } }),
      ]);
    } finally {
      await app.close();
    }
  });
  await app.listen(0, '127.0.0.1');
  const base = (await app.getUrl()) + '/api/v1/';
  async function call(
    token,
    path,
    status = 200,
    body,
    method = body ? 'POST' : 'GET',
  ) {
    const res = await fetch(base + path, {
      method,
      headers: {
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: JSON.stringify(body),
    });
    assert.equal(res.status, status, method + ' ' + path + ' → ' + res.status);
    const text = await res.text();
    assert.ok(!text.includes('passwordHash') && !text.includes(password));
    return text ? JSON.parse(text) : null;
  }
  const account = (name) => ({ username: prefix + name, password });
  const login = async (name) =>
    (await call(null, 'auth/login', 200, account(name))).token;
  await db.usuario.create({
    data: {
      username: prefix + 'root',
      passwordHash: await calcularHashClave(password),
      platformAdmin: true,
    },
  });
  await call(null, 'auth/me', 401);
  await call(null, 'auth/login', 401, {
    ...account('root'),
    password: 'incorrecta-12345',
  });
  const root = await login('root');
  assert.equal((await call(root, 'auth/me')).platformAdmin, true);
  async function school(name) {
    const { id } = await call(root, 'institutions', 201, { name });
    schools.push(id);
    const url = 'institutions/' + id;
    await call(root, url + '/members', 201, {
      ...account(name),
      role: 'ADMIN',
    });
    return [url, await login(name)];
  }
  for (const name of [
    '   ',
    ' A ',
    '---',
    '<texto>',
    'Colegio\nCentral',
    'a'.repeat(81),
  ]) {
    await call(root, 'institutions', 400, { name });
  }
  const [a, admin] = await school('centro1');
  const [b, other] = await school('centro2');
  const members = a + '/members';
  const add = async (name, role) =>
    (await call(admin, members, 201, { ...account(name), role })).userId;
  for (const username of ['ab', '_invalido', 'CON ESPACIOS', 'a'.repeat(41)]) {
    await call(admin, members, 400, { username, password, role: 'STUDENT' });
  }
  for (const clave of [' '.repeat(12), 'a'.repeat(129)]) {
    await call(admin, members, 400, {
      ...account('nuevo'),
      password: clave,
      role: 'STUDENT',
    });
  }
  const teacher = await add('doc', 'TEACHER');
  const family = await add('fam', 'FAMILY');
  const student = await add('uno', 'STUDENT');
  const peer = await add('dos', 'STUDENT');
  const foreign = (
    await call(other, b + '/members', 201, {
      ...account('tres'),
      role: 'STUDENT',
    })
  ).userId;
  await call(admin, members, 409, { ...account('uno'), role: 'STUDENT' });
  await call(admin, members, 403, { ...account('nuevo'), role: 'ADMIN' });
  await call(admin, members, 400, {
    ...account('nuevo'),
    role: 'STUDENT',
    platformAdmin: true,
  });
  await call(admin, members, 400, {
    ...account('nuevo'),
    role: 'STUDENT',
    password: 'breve',
  });
  await call(admin, b + '/members', 403);
  await call(root, members, 403);
  assert.equal((await call(admin, members)).length, 5);
  const doc = await login('doc'),
    fam = await login('fam'),
    kid = await login('uno');
  const groups = a + '/groups';
  const normalizado = await call(admin, groups, 201, {
    name: '  6.º   Águilas  ',
  });
  assert.equal(normalizado.name, '6.º Águilas');
  await call(admin, groups, 409, { name: '6.º Águilas' });
  const group =
    groups + '/' + (await call(admin, groups, 201, { name: 'Sexto' })).id;
  const second =
    groups + '/' + (await call(admin, groups, 201, { name: 'Quinto' })).id;
  const put = (id, status = 200) =>
    call(admin, group + '/members/' + id, status, undefined, 'PUT');
  await put(teacher);
  await put(student);
  await put(foreign, 404);
  await put(family, 400);
  await call(doc, group);
  await call(doc, second, 404);
  await call(doc, b + '/groups', 403);
  await call(kid, group, 403);
  await call(doc, members, 403);
  const students = a + '/students/';
  for (const token of [admin, kid, doc]) await call(token, students + student);
  for (const token of [kid, doc]) await call(token, students + peer, 404);
  await call(admin, students + foreign, 404);
  await call(root, students + student, 403);
  const links = a + '/families';
  await call(fam, students + student, 404);
  await call(admin, links, 404, { familyId: family, studentId: foreign });
  await call(admin, links, 201, { familyId: family, studentId: student });
  await call(fam, students + student);
  await call(fam, students + peer, 404);
  await call(
    admin,
    links + '/' + family + '/' + student,
    200,
    undefined,
    'DELETE',
  );
  await call(fam, students + student, 404);
  await call(admin, group + '/members/' + teacher, 200, undefined, 'DELETE');
  await call(doc, students + student, 404);
  await call(admin, members + '/' + teacher, 200, undefined, 'DELETE');
  await call(doc, 'auth/me', 401);
  await call(null, 'auth/login', 401, account('doc'));
  await call(kid, 'auth/logout', 204, undefined, 'POST');
  await call(kid, 'auth/me', 401);
  await db.sesion.update({
    where: { digest: createHash('sha256').update(fam).digest('hex') },
    data: { expiresAt: new Date(0) },
  });
  await call(fam, 'auth/me', 401);
});
