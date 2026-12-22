const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { fixture, variant } = require('./learning.fixture.cjs');

test('F05 • refuerzo, EduThink, EduVerify y catálogo pendiente', async (t) => {
  const { db, call, comp, admin, peer, institutionId } = await fixture(t);
  const prior = await comp(5),
    target = await comp(6);
  const base = 'catalog/competencies/';
  await call(base + target + '/prerequisites', { priorId: prior }, 201, admin);
  const revision = (values) => ({
    objective: 'Distribuir por igual',
    difficulty: 2,
    variants: values.map(variant),
  });
  await call(
    base + prior + '/questions',
    { ...revision([8, 12, 16, 20, 24, 28, 32, 36]), difficulty: 1 },
    201,
    admin,
  );
  const q = await call(
    base + target + '/questions',
    revision([40, 44]),
    201,
    admin,
  );
  let d = await call(
    'diagnostics',
    { institutionId, competencyId: target },
    201,
  );
  const path = 'recovery/' + d.id;
  await call(path + '/start', {}, 409);
  while (d.next) {
    d = await call('diagnostics/' + d.id + '/answers', {
      requestId: randomUUID(),
      step: d.next.step,
      number: d.number,
      choice: d.next.step === 'operation' ? 1 : 0,
    });
  }
  let r = await call(path + '/start', {});
  assert.deepEqual(
    r.nodes.map((n) => n.competencyId),
    [prior, target],
  );
  assert.equal(r.nodes[1].finding, 'OPERATION');
  assert.equal(r.nodes[0].difficulty, 1);
  assert.equal((await call(path + '/start', {})).task.id, r.task.id);
  await call(path, undefined, 404, peer);
  await call(path + '/start', {}, 404, admin);
  const hint = (level, status) =>
    call(path + '/hints', { taskId: r.task.id, level }, status);
  await hint(2, 409);
  const both = await Promise.all([hint(1), hint(1)]);
  assert.deepEqual(both[0].task.hints, both[1].task.hints);
  await hint(2);
  r = await hint(3);
  assert.equal(r.task.hints.length, 3);
  assert.equal(
    await db.pistaRecuperacion.count({ where: { taskId: r.task.id } }),
    3,
  );
  function solution() {
    return String(Number(r.task.prompt.match(/\d+/)[0]) / 4);
  }
  async function submit(answer = solution()) {
    r = await call(path + '/answers', { taskId: r.task.id, answer });
  }
  const firstId = r.task.id;
  await submit();
  assert.equal(r.task.mode, 'PRACTICE');
  assert.equal(r.nodes[0].streak, 0);
  await call(path + '/answers', { taskId: firstId, answer: '2' }, 409);
  await submit();
  assert.equal(r.task.mode, 'VERIFY');
  assert.deepEqual(Object.keys(r.task).sort(), [
    'id',
    'mode',
    'number',
    'prompt',
  ]);
  await hint(1, 403);
  await call(
    path + '/answers',
    { taskId: r.task.id, choices: [0, 0, 0, 0, 0] },
    400,
  );
  await call(
    path + '/answers',
    { taskId: r.task.id, answer: solution(), assisted: false },
    400,
  );
  const challenge = r.task;
  assert.equal((await call(path + '/pause', {})).task, null);
  r = await call(path + '/resume', {});
  assert.deepEqual(r.task, challenge);
  await submit();
  assert.equal(r.nodes[0].streak, 1);
  assert.equal(r.nodes[0].mastered, false);
  assert.notEqual(r.task.prompt, challenge.prompt);
  await submit('999');
  assert.equal(r.nodes[0].streak, 0);
  assert.equal(r.task.mode, 'RECHECK');
  assert.equal(r.task.checks.length, 5);
  r = await call(path + '/answers', {
    taskId: r.task.id,
    choices: [0, 0, 0, 1, 0],
  });
  assert.equal(r.nodes[0].finding, 'OPERATION');
  assert.equal(r.task.mode, 'PRACTICE');
  await submit();
  await submit();
  assert.equal(r.reason, 'item_limit');
  assert.equal(r.nodes[0].streak, 1);
  r = await call(path + '/resume', {});
  await submit();
  assert.equal(r.nodes[0].mastered, true);
  assert.equal(r.nodes[1].mastered, false);
  assert.equal(r.task.mode, 'PRACTICE');
  await submit();
  assert.equal(r.state, 'PENDING');
  assert.equal(r.reason, 'no_unseen_equivalent');
  assert.equal(r.nodes[1].mastered, false);
  assert.equal(r.task, null);
  await call(
    'catalog/questions/' + q.id + '/versions',
    revision([40, 44, 48, 52]),
    201,
    admin,
  );
  r = await call(path + '/resume', {});
  assert.match(r.task.prompt, /48 estudiantes/);
  await submit();
  assert.match(r.task.prompt, /52 estudiantes/);
  await submit();
  assert.equal(r.state, 'MASTERED');
  assert.equal(r.task, null);
  assert.ok(r.nodes.every((node) => node.streak === 2 && node.mastered));
  const tasks = await db.tareaRecuperacion.findMany({
    where: { diagnosticId: d.id, mode: 'VERIFY' },
    include: { variant: true, hints: true },
  });
  assert.equal(tasks.length, 6);
  assert.equal(new Set(tasks.map((t) => t.variant.prompt)).size, 6);
  assert.ok(tasks.every((t) => t.hints.length === 0));
  let another = await call(
    'diagnostics',
    { institutionId, competencyId: target },
    201,
  );
  for (let i = 0; i < 5; i++) {
    another = await call('diagnostics/' + another.id + '/answers', {
      requestId: randomUUID(),
      step: another.next.step,
      number: another.number,
      choice: 0,
    });
  }
  await call('diagnostics/' + another.id + '/pause', {});
  const followup = await call('recovery/' + another.id + '/start', {});
  assert.deepEqual(
    followup.nodes.map((n) => n.competencyId),
    [target],
  );
  assert.equal(followup.state, 'PENDING');
});
