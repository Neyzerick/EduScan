const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes, createHash, randomUUID } = require('node:crypto');
const { crearAplicacion } = require('../dist/app');
const { ServicioPrisma } = require('../dist/datos/prisma.service');

const fifth = {
  objective: 'Completar una fracción equivalente',
  difficulty: 1,
  variants: [
    {
      prompt:
        'Ana reparte media naranja en gajos iguales. ¿Cuántos cuartos de naranja tiene?',
      steps: [
        'Representar la mitad como 1/2',
        'Multiplicar ambos términos por 2',
      ],
      solution: '2 cuartos',
      hints: [
        'Expresa la mitad en cuartos.',
        '¿Por cuánto multiplicas 2 para obtener 4?',
      ],
    },
    {
      prompt: 'Se ocupa media cancha. ¿Cuántos sextos de la cancha se ocupan?',
      steps: [
        'Representar la mitad como 1/2',
        'Multiplicar ambos términos por 3',
      ],
      solution: '3 sextos',
      hints: ['Imagina seis partes iguales.', 'Calcula la mitad de seis.'],
    },
  ],
};
const sixth = {
  objective: 'Sumar fracciones de distinto denominador',
  difficulty: 2,
  variants: [
    {
      prompt: 'Luz caminó 1/2 km y luego 1/4 km. ¿Cuánto caminó en total?',
      steps: ['Convertir 1/2 en 2/4', 'Sumar 2/4 y 1/4'],
      solution: '3/4 km',
      hints: [
        'Busca un denominador común.',
        'Expresa la primera distancia en cuartos.',
      ],
    },
    {
      prompt:
        'Una jarra contiene 1/3 L de agua y se añade 1/6 L. ¿Cuánto contiene ahora?',
      steps: ['Convertir 1/3 en 2/6', 'Sumar 2/6 y 1/6', 'Simplificar 3/6'],
      solution: '1/2 L',
      hints: ['Expresa todo en sextos.', 'Suma los numeradores.'],
    },
  ],
};

test('F03 • catálogo, grafo y versiones en PostgreSQL', async (t) => {
  const app = await crearAplicacion();
  const db = app.get(ServicioPrisma).db;
  const prefix = 'F' + randomBytes(8).toString('hex').toUpperCase();
  const ids = [];
  t.after(async () => {
    try {
      await db.$transaction([
        db.pregunta.deleteMany({ where: { competencyId: { in: ids } } }),
        db.prerrequisito.deleteMany({ where: { dependentId: { in: ids } } }),
        db.competencia.deleteMany({ where: { code: { startsWith: prefix } } }),
        db.usuario.deleteMany({
          where: { username: { startsWith: prefix.toLowerCase() } },
        }),
      ]);
    } finally {
      await app.close();
    }
  });
  await app.listen(0, '127.0.0.1');
  const base = (await app.getUrl()) + '/api/v1/catalog/';
  async function session(platformAdmin) {
    const token = randomBytes(32).toString('hex');
    await db.usuario.create({
      data: {
        username: prefix.toLowerCase() + String(platformAdmin),
        passwordHash: 'disabled',
        platformAdmin,
        sessions: {
          create: {
            digest: createHash('sha256').update(token).digest('hex'),
            expiresAt: new Date(Date.now() + 60000),
          },
        },
      },
    });
    return token;
  }
  const admin = await session(true),
    reader = await session(false);
  async function call(
    path,
    body,
    status = body ? 201 : 200,
    token = admin,
    method = body ? 'POST' : 'GET',
  ) {
    const res = await fetch(base + path, {
      method,
      headers: {
        authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    if (status === null) return res.status;
    assert.equal(
      res.status,
      status,
      method + ' ' + path + ' ' + text.slice(0, 160),
    );
    return text ? JSON.parse(text) : null;
  }
  const comp = (code, title, grade) => ({
    code: prefix + code,
    title,
    grade,
    objective: 'Resolver problemas de ' + title,
  });
  const samples = [
    comp('A', 'Equivalencias', 5),
    comp('B', 'Comparación', 5),
    comp('C', 'Denominador común', 6),
    comp('D', 'Suma de fracciones', 6),
  ];
  await call('competencies', undefined, 401, '');
  await call('competencies', samples[0], 403, reader);
  await call('competencies', { ...samples[0], grade: 4 }, 400);
  for (const item of samples) ids.push((await call('competencies', item)).id);
  const [a, b, c, d] = ids;
  await call('competencies', samples[0], 409);
  const list = await call('competencies?grade=5', undefined, 200, reader);
  assert.deepEqual(
    list.filter((x) => x.code.startsWith(prefix)).map((x) => x.id),
    [a, b],
  );
  const route = (id) => 'competencies/' + id + '/prerequisites';
  const add = (priorId, id, status = 201) =>
    call(route(id), { priorId }, status);
  await add(a, a, 400);
  await add(randomUUID(), a, 404);
  await add(a, b);
  await add(a, b, 409);
  await add(a, c);
  await add(c, d);
  await add(b, d);
  await add(d, a, 409);
  const order = async (id) =>
    (await call(route(id), undefined, 200, reader)).map((x) => x.id);
  assert.deepEqual(await order(d), [a, b, c]);
  assert.deepEqual(await order(a), []);
  const pair = await Promise.all([add(b, c, null), add(c, b, null)]);
  assert.deepEqual(pair.slice().sort(), [201, 409]);
  await call(
    route(pair[0] === 201 ? c : b) + '/' + (pair[0] === 201 ? b : c),
    undefined,
    200,
    admin,
    'DELETE',
  );
  const path = (id) => 'competencies/' + id + '/questions';
  await call(path(a), fifth, 403, reader);
  await call(path(a), undefined, 403, reader);
  await call(
    path(a),
    { ...fifth, variants: [fifth.variants[0], fifth.variants[0]] },
    400,
  );
  await call(path(a), { ...fifth, difficulty: 4 }, 400);
  await call(
    path(a),
    {
      ...fifth,
      variants: [fifth.variants[0], { ...fifth.variants[1], steps: [] }],
    },
    400,
  );
  const original = await call(path(a), fifth);
  const other = await call(path(d), sixth);
  assert.equal(other.versions[0].variants[1].solution, '1/2 L');
  const versions = 'questions/' + original.id + '/versions';
  await call(versions, undefined, 403, reader);
  const changes = await Promise.all(
    [2, 3].map((difficulty) => call(versions, { ...fifth, difficulty })),
  );
  assert.deepEqual(changes.map((v) => v.version).sort(), [2, 3]);
  const history = await call(versions);
  assert.deepEqual(
    history.versions.map((v) => v.version),
    [3, 2, 1],
  );
  assert.deepEqual(history.versions[2], original.versions[0]);
  assert.deepEqual((await call(path(a)))[0].versions, [history.versions[0]]);
});
