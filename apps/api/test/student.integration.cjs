const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { fixture } = require('./learning.fixture.cjs');
test('F06 • EduQuest acredita una vez sin modificar autonomía', async (t) => {
  const { db, call, institutionId, admin, peer } = await fixture(t);
  const path = 'student/' + institutionId;
  const submit = path + '/quests/mercado';
  await call(path, undefined, 403, admin);
  await call('student/' + randomUUID(), undefined, 403);
  await call(submit, { answer: '32' }, 400);
  const before = await call(path);
  assert.ok(before.quests.every((q) => !q.completedAt && !('answer' in q)));
  assert.equal((await call(submit, { answer: 0 })).correct, false);
  assert.deepEqual(await call(path), before);
  const pair = await Promise.all([
    call(submit, { answer: 32 }),
    call(submit, { answer: 32 }),
  ]);
  assert.deepEqual(pair[0], pair[1]);
  const after = await call(path);
  assert.equal(after.quests.filter((q) => q.completedAt).length, 1);
  assert.equal(
    await db.misionCompletada.count({ where: { institutionId } }),
    1,
  );
  assert.deepEqual(after.catalog, before.catalog);
  assert.deepEqual(after.sessions, before.sessions);
  assert.deepEqual(await call(path, undefined, 200, peer), before);
});
