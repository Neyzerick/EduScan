const test = require('node:test');
const assert = require('node:assert/strict');
const { reportFixture } = require('./reports.fixture.cjs');

test('F08 • aislamiento de informes y exportación entre dos instituciones', async (t) => {
  const left = await reportFixture(t);
  const right = await reportFixture(t);
  const period = '&from=2020-01-01&to=2099-12-31';
  const query = '?institutionId=' + right.institutionId + period;
  const group = query + '&groupId=' + right.a.id;
  const student = query + '&studentId=' + right.student;
  const download = (suffix, token) =>
    fetch(left.url + 'reports/pdf' + suffix, {
      headers: token ? { authorization: 'Bearer ' + token } : {},
    });
  for (const [filters, token] of [
    [group, left.teacher.token],
    [group, left.center.token],
    [student, left.family.token],
    [student, left.kid],
    [group, left.admin],
  ]) {
    const res = await download(filters, token);
    assert.equal(res.status, 403);
    assert.doesNotMatch(await res.text(), new RegExp(right.prefix, 'i'));
  }
  assert.equal((await download(group)).status, 401);
  const teacher = right.teacher.token;
  const response = await download(group, teacher);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control'), /no-store/i);
  assert.equal(
    response.headers.get('content-disposition'),
    'attachment; filename="EduScan.pdf"',
  );
  assert.ok((await response.arrayBuffer()).byteLength > 500);
  await right.call('auth/logout', {}, 204, teacher);
  assert.equal((await download(group, teacher)).status, 401);
  const general = await left.call(
    'reports' + query,
    undefined,
    200,
    left.admin,
  );
  assert.deepEqual(general.students, []);
  assert.equal(general.totals.attempts, 4);
  assert.equal(general.totals.missions, 1);
  assert.ok(!JSON.stringify(general).includes(right.student));
});
