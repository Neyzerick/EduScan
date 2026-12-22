const { fixture, variant } = require('./learning.fixture.cjs');
const { randomBytes, randomUUID } = require('node:crypto');
const { calcularHashClave } = require('../dist/identidad/credenciales');
async function reportFixture(t) {
  const source = await fixture(t);
  const { db, comp, admin, kid, peer, institutionId, call, prefix } = source;
  const password = randomBytes(20).toString('hex');
  const passwordHash = await calcularHashClave(password);
  const username = (s) => prefix.toLowerCase() + s;
  await db.usuario.update({
    where: { username: username('admin') },
    data: { passwordHash },
  });
  async function create(role) {
    const user = username('role' + role.toLowerCase());
    const { id } = await db.usuario.create({
      data: {
        username: user,
        passwordHash,
        memberships: { create: { institutionId, role } },
      },
    });
    const { token } = await call(
      'auth/login',
      { username: user, password },
      200,
      null,
    );
    return { id, token, user };
  }
  const teacher = await create('TEACHER'),
    family = await create('FAMILY'),
    center = await create('ADMIN');
  const student = (await call('auth/me')).id;
  const other = (await call('auth/me', undefined, 200, peer)).id;
  const group = async (name, users) =>
    db.grupoEscolar.create({
      data: {
        name,
        institutionId,
        members: { create: users.map((userId) => ({ userId })) },
      },
    });
  const a = await group('Sexto A', [student, teacher.id]),
    b = await group('Sexto B', [other]);
  const link = { institutionId, familyId: family.id, studentId: student };
  await db.vinculoFamiliar.create({ data: link });
  const competencyId = await comp(6);
  await call(
    'catalog/competencies/' + competencyId + '/questions',
    {
      difficulty: 2,
      objective: 'División',
      variants: [variant(8), variant(12)],
    },
    201,
    admin,
  );
  async function diagnose(token) {
    let d = await call(
      'diagnostics',
      { institutionId, competencyId },
      201,
      token,
    );
    while (d.next) {
      d = await call(
        'diagnostics/' + d.id + '/answers',
        {
          requestId: randomUUID(),
          number: d.number,
          step: d.next.step,
          choice: d.number === 1 && d.next.step === 'operation' ? 1 : 0,
        },
        200,
        token,
      );
    }
    return d.id;
  }
  const diagnosticId = await diagnose(kid);
  const otherId = await diagnose(peer);
  await call('student/' + institutionId + '/quests/mercado', { answer: 32 });
  return {
    ...source,
    password,
    teacher,
    family,
    center,
    student,
    other,
    a,
    b,
    link,
    competencyId,
    diagnosticId,
    otherId,
  };
}
module.exports = { reportFixture };
