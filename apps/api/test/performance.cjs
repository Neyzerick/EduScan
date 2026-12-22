const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('../dist/generated/prisma/client');
const { ServicioInformes } = require('../dist/informes/informes.service');
const { reportFixture } = require('./reports.fixture.cjs');

test('F08 • 30 estudiantes y 600 intentos', async (t) => {
  const {
    db,
    teacher,
    institutionId,
    a,
    student,
    diagnosticId,
    competencyId,
    prefix,
  } = await reportFixture(t);
  const users = Array.from({ length: 29 }, (_, i) => ({
    id: randomUUID(),
    username: prefix.toLowerCase() + 'bench' + i,
    passwordHash: 'disabled',
  }));
  const ids = [student, ...users.map((u) => u.id)];
  const sessions = ids.map((studentId) => ({
    id: randomUUID(),
    institutionId,
    studentId,
    competencyId,
    reason: 'fixture',
    rules: 'test',
    limitSeconds: 600,
    limitItems: 5,
    initialDifficulty: 2,
    deadline: new Date(),
    state: 'FINISHED',
  }));
  const { questionId, version, position } =
    await db.ejercicioDiagnostico.findFirstOrThrow({ where: { diagnosticId } });
  const items = sessions.flatMap((s) =>
    Array.from({ length: 20 }, (_, i) => ({
      diagnosticId: s.id,
      number: i + 1,
      questionId,
      version,
      position,
      selection: 'fixture',
      finding: i % 2 ? 'CORRECT' : 'OPERATION',
    })),
  );
  const answers = items.map(({ diagnosticId, number }) => ({
    diagnosticId,
    number,
    step: 'calculation',
    requestId: randomUUID(),
    response: {},
    createdAt: new Date('2024-05-15T12:00:00Z'),
  }));
  await db.$transaction([
    db.usuario.createMany({ data: users }),
    db.membresia.createMany({
      data: users.map((u) => ({
        institutionId,
        userId: u.id,
        role: 'STUDENT',
      })),
    }),
    db.miembroGrupo.createMany({
      data: users.map((u) => ({ institutionId, groupId: a.id, userId: u.id })),
    }),
    db.diagnostico.createMany({ data: sessions }),
    db.ejercicioDiagnostico.createMany({ data: items }),
    db.respuestaDiagnostico.createMany({ data: answers }),
  ]);
  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
    log: [{ emit: 'event', level: 'query' }],
  });
  t.after(() => client.$disconnect());
  let reads = 0;
  client.$on('query', (event) => {
    if (/^\s*(SELECT|WITH)/i.test(event.query)) reads++;
  });
  const service = new ServicioInformes({ db: client });
  const actor = {
    id: teacher.id,
    memberships: [{ institutionId, role: 'TEACHER' }],
  };
  const filters = {
    institutionId,
    groupId: a.id,
    from: '2024-05-01',
    to: '2024-05-31',
  };
  const times = [],
    counts = [];
  for (let i = 0; i < 35; i++) {
    reads = 0;
    const start = performance.now();
    const report = await service.informe(actor, filters);
    const elapsed = performance.now() - start;
    assert.equal(report.studentCount, 30);
    assert.equal(report.totals.attempts, 600);
    assert.equal(report.totals.correct, 300);
    assert.equal(report.totals.operation, 300);
    assert.ok(
      report.students.every((s) => s.attempts === 20 && s.correct === 10),
    );
    if (i >= 5) {
      times.push(elapsed);
      counts.push(reads);
    }
  }
  times.sort((a, b) => a - b);
  assert.ok(counts.every((n) => n > 0));
  console.log(
    'F08 benchmark',
    JSON.stringify({
      reads: [Math.min(...counts), Math.max(...counts)],
      p50: times[14].toFixed(2),
      p95: times[28].toFixed(2),
    }),
  );
});
