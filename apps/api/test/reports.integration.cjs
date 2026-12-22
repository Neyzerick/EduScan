const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { reportFixture } = require('./reports.fixture.cjs');
test('F07 • ámbitos, período boliviano, actividades y PDF protegidos', async (t) => {
  const {
    db,
    admin,
    kid,
    peer,
    call,
    url,
    institutionId,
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
  } = await reportFixture(t);
  const begin = new Date('2026-05-03T04:00:00Z'),
    end = new Date('2026-05-04T04:00:00Z');
  await db.respuestaDiagnostico.updateMany({
    where: { diagnosticId, number: 1 },
    data: { createdAt: begin },
  });
  await db.respuestaDiagnostico.updateMany({
    where: { diagnosticId, number: 2 },
    data: { createdAt: end },
  });
  await db.respuestaDiagnostico.updateMany({
    where: { diagnosticId: otherId },
    data: { createdAt: begin },
  });
  await db.misionCompletada.updateMany({
    where: { institutionId },
    data: { completedAt: begin },
  });
  const period =
    '?institutionId=' + institutionId + '&from=2026-05-03&to=2026-05-03';
  const group = period + '&groupId=' + a.id;
  const person = period + '&studentId=' + student;
  const view = (token, query, status = 200) =>
    call('reports' + query, undefined, status, token);
  const pdf = (token, query) =>
    fetch(url + 'reports/pdf' + query, {
      headers: { authorization: 'Bearer ' + token },
    });
  const report = await view(teacher.token, group);
  assert.equal(report.studentCount, 1);
  assert.equal(report.totals.attempts, 1);
  assert.equal(report.totals.operation, 1);
  assert.equal(report.totals.correct, 0);
  assert.equal(report.totals.missions, 1);
  assert.equal(
    (await view(teacher.token, group.replaceAll('05-03', '05-04'))).totals
      .correct,
    1,
  );
  assert.equal((await view(center.token, period)).totals.attempts, 3);
  assert.deepEqual((await view(family.token, person)).totals, report.totals);
  const global = await view(admin, period);
  assert.equal(global.totals.attempts, 3);
  assert.deepEqual(global.students, []);
  assert.ok(!JSON.stringify(global).includes(student));
  await view(teacher.token, period + '&groupId=' + b.id, 404);
  await view(teacher.token, group + '&studentId=' + other, 404);
  await view(teacher.token, group.replace(institutionId, randomUUID()), 403);
  await view(center.token, period.replace('from=2026', 'from=2027'), 400);
  await view(family.token, period + '&studentId=' + other, 404);
  await view(kid, person, 403);
  for (const [token, query] of [
    [family.token, group],
    [admin, person],
    [admin, period],
    [peer, person],
    [teacher.token, period + '&groupId=' + b.id],
  ]) {
    assert.ok([403, 404].includes((await pdf(token, query)).status));
  }
  for (const [token, query] of [
    [teacher.token, group],
    [center.token, group + '&studentId=' + student],
    [family.token, person],
  ]) {
    const response = await pdf(token, query);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'application/pdf');
    assert.equal(
      Buffer.from(await response.arrayBuffer())
        .subarray(0, 5)
        .toString(),
      '%PDF-',
    );
  }
  const post = (suffix, body, token, status = 201) =>
    call('reports/' + institutionId + '/' + suffix, body, status, token);
  await post(
    'assignments',
    { groupId: b.id, competencyId },
    teacher.token,
    404,
  );
  await post('assignments', { groupId: a.id, competencyId }, teacher.token);
  assert.equal(
    (await call('student/' + institutionId)).catalog.find(
      (c) => c.id === competencyId,
    ).assigned,
    true,
  );
  assert.equal(
    (await call('student/' + institutionId, undefined, 200, peer)).catalog.find(
      (c) => c.id === competencyId,
    ).assigned,
    false,
  );
  await post(
    'activities',
    { activity: 'paper', studentId: other },
    family.token,
    404,
  );
  for (let i = 0; i < 2; i++)
    await post(
      'activities',
      { activity: 'paper', studentId: student },
      family.token,
    );
  assert.equal(await db.actividadFamiliar.count({ where: link }), 1);
  await db.vinculoFamiliar.deleteMany({ where: link });
  assert.equal((await pdf(family.token, person)).status, 404);
});
