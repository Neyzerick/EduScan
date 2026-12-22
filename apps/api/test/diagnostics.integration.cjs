const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { variant, fixture } = require('./learning.fixture.cjs');
test('F04 • diagnóstico, EduRead, aislamiento, límites e idempotencia', async (t) => {
  const { db, call, comp, admin, peer, institutionId } = await fixture(t);
  const prior = await comp(5),
    competencyId = await comp(6);
  const root = 'catalog/competencies/' + competencyId;
  await call(root + '/prerequisites', { priorId: prior }, 201, admin);
  const start = { institutionId, competencyId };
  await call('diagnostics', start, 403, admin);
  await call('diagnostics', { ...start, institutionId: randomUUID() }, 403);
  const create = (level, n) => ({
    objective: 'Distribuir por igual',
    difficulty: level,
    variants: [variant(n), variant(n + 4)],
  });
  const bad = create(2, 24);
  bad.variants[0].rubric.data.correct = 4;
  await call(root + '/questions', bad, 400, admin);
  const old = create(2, 48);
  for (const v of old.variants) delete v.rubric;
  await call(root + '/questions', old, 201, admin);
  await call('diagnostics', start, 409);
  const mid = await call(root + '/questions', create(2, 24), 201, admin);
  await call(root + '/questions', create(1, 16), 201, admin);
  await call(root + '/questions', create(3, 36), 201, admin);
  await call(
    'catalog/competencies/' + prior + '/questions',
    create(1, 8),
    201,
    admin,
  );
  let state = await call('diagnostics', start, 201);
  const path = 'diagnostics/' + state.id;
  assert.equal(state.next.difficulty, 2);
  assert.equal(state.next.area, 'EduRead');
  await call(path, undefined, 404, peer);
  await call(path + '/pause', {}, 404, peer);
  assert.equal((await call('diagnostics'))[0].id, state.id);
  const send = (body) => call(path + '/answers', body);
  const first = {
    number: 1,
    requestId: randomUUID(),
    step: 'interpretation',
    choice: 0,
  };
  await call(path + '/answers', { ...first, choice: 2 }, 400);
  await call(path + '/answers', { ...first, choice: undefined }, 400);
  const [one, two] = await Promise.all([send(first), send(first)]);
  assert.deepEqual(one, two);
  assert.equal(one.next.step, 'data');
  await call(path + '/answers', { ...first, choice: 1 }, 409);
  await call(path + '/answers', { ...first, requestId: randomUUID() }, 409);
  await call(
    'catalog/questions/' + mid.id + '/versions',
    create(2, 56),
    201,
    admin,
  );
  const paused = await call(path + '/pause', {});
  assert.equal(paused.state, 'PAUSED');
  await call(
    path + '/answers',
    { ...first, requestId: randomUUID(), step: 'data' },
    409,
  );
  state = await call(path + '/resume', {});
  assert.deepEqual(state.next, one.next);
  await db.diagnostico.update({
    where: { id: state.id },
    data: { deadline: new Date(0) },
  });
  const late = await send({ ...first, requestId: randomUUID(), step: 'data' });
  assert.equal(late.accepted, false);
  assert.equal(late.reason, 'time_limit');
  state = await call(path + '/resume', {});
  assert.deepEqual(state.next, one.next);
  async function finish(wrong, expected) {
    const number = state.number;
    let last;
    do {
      const step = state.next.step;
      last = {
        number,
        step,
        requestId: randomUUID(),
        choice:
          step === wrong
            ? 1
            : wrong === 'skip' && step === 'operation'
              ? null
              : 0,
      };
      state = await send(last);
    } while (state.number === number && state.next);
    assert.equal(state.decision.finding, expected);
    assert.deepEqual(await send(last), state);
  }
  await finish('vocabulary', 'COMPREHENSION');
  assert.equal(state.next.area, 'EduRead');
  assert.match(state.next.prompt, /56 estudiantes/);
  await finish('operation', 'OPERATION');
  assert.equal(state.next.difficulty, 1);
  await finish('calculation', 'CALCULATION');
  assert.match(state.next.prompt, /8 estudiantes/);
  await finish('skip', 'INSUFFICIENT');
  await finish(null, 'CORRECT');
  assert.equal(state.reason, 'item_limit');
  assert.equal(state.state, 'PAUSED');
  assert.equal(state.next.difficulty, 2);
  const next = state.next;
  state = await call(path + '/resume', {});
  assert.deepEqual(state.next, next);
  await finish(null, 'CORRECT');
  assert.equal(state.next.difficulty, 3);
  await finish(null, 'CORRECT');
  await finish(null, 'CORRECT');
  assert.equal(state.state, 'FINISHED');
  assert.equal(state.next, null);
  assert.equal(state.reason, 'catalog_exhausted');
  assert.equal(
    await db.respuestaDiagnostico.count({ where: { diagnosticId: state.id } }),
    40,
  );
  assert.deepEqual(await send(first), one);
});
