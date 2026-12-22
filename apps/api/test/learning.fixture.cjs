const assert = require('node:assert/strict');
const { randomBytes, createHash } = require('node:crypto');
const { crearAplicacion } = require('../dist/app');
const { ServicioPrisma } = require('../dist/datos/prisma.service');

function variant(n) {
  const check = (instruction, a, b) => ({
    instruction,
    options: [a, b],
    correct: 0,
  });
  return {
    prompt:
      'En La Paz, ' +
      n +
      ' estudiantes se reparten por igual en 4 cabinas. El viaje dura 12 minutos. ¿Cuántos van en cada cabina?',
    solution: String(n / 4),
    steps: ['Dividir ' + n + ' entre 4'],
    hints: ['Piensa en grupos iguales'],
    rubric: {
      interpretation: check(
        '¿Qué se busca?',
        'Estudiantes por cabina',
        'Duración',
      ),
      data: check('¿Qué datos necesitas?', n + ' y 4', '4 y 12'),
      vocabulary: check(
        '¿Qué significa por igual?',
        'La misma cantidad',
        'Una cantidad distinta',
      ),
      operation: check('¿Qué operación corresponde?', 'División', 'Suma'),
      calculation: check(
        '¿Cuál es el resultado?',
        String(n / 4),
        String(n + 4),
      ),
    },
  };
}
async function fixture(t) {
  const app = await crearAplicacion();
  const db = app.get(ServicioPrisma).db;
  const prefix = 'D' + randomBytes(8).toString('hex').toUpperCase();
  const school = await db.institucion.create({ data: { name: prefix } });
  const institutionId = school.id;
  t.after(async () => {
    try {
      const scope = { competency: { code: { startsWith: prefix } } };
      await db.$transaction([
        db.diagnostico.deleteMany({ where: { institutionId } }),
        db.grupoEscolar.deleteMany({ where: { institutionId } }),
        db.usuario.deleteMany({
          where: { username: { startsWith: prefix.toLowerCase() } },
        }),
        db.institucion.delete({ where: { id: institutionId } }),
        db.pregunta.deleteMany({ where: scope }),
        db.prerrequisito.deleteMany({
          where: { dependent: { code: { startsWith: prefix } } },
        }),
        db.competencia.deleteMany({ where: { code: { startsWith: prefix } } }),
      ]);
    } finally {
      await app.close();
    }
  });
  await app.listen(0, '127.0.0.1');
  const url = (await app.getUrl()) + '/api/v1/';
  async function session(name, admin = false) {
    const token = randomBytes(32).toString('hex');
    await db.usuario.create({
      data: {
        username: prefix.toLowerCase() + name,
        passwordHash: 'disabled',
        platformAdmin: admin,
        memberships: admin
          ? undefined
          : { create: { institutionId, role: 'STUDENT' } },
        sessions: {
          create: {
            digest: createHash('sha256').update(token).digest('hex'),
            expiresAt: new Date(Date.now() + 120000),
          },
        },
      },
    });
    return token;
  }
  const admin = await session('admin', true),
    kid = await session('kid'),
    peer = await session('peer');
  async function call(path, body, status = 200, token = kid) {
    const res = await fetch(url + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    assert.equal(res.status, status, path + ' ' + text.slice(0, 140));
    if (
      token === kid &&
      !path.startsWith('recovery/') &&
      !path.startsWith('student/')
    )
      assert.doesNotMatch(
        text,
        /"(correct|solution|hints|rubric|answers)"\s*:/,
      );
    return text ? JSON.parse(text) : null;
  }
  const comp = async (grade) =>
    (
      await call(
        'catalog/competencies',
        {
          grade,
          title: 'División',
          objective: 'Repartir en partes iguales',
          code: prefix + grade,
        },
        201,
        admin,
      )
    ).id;
  return { db, call, comp, admin, kid, peer, institutionId, url, prefix };
}
module.exports = { fixture, variant };
