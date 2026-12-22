const test = require('node:test');
const assert = require('node:assert/strict');
const { clasificar, planificar } = require('../dist/diagnosticos/reglas');
const { pasos: steps } = require('../dist/catalogo/pasos');
const rubric = Object.fromEntries(steps.map((step) => [step, { correct: 0 }]));
for (const [index, finding] of [
  'COMPREHENSION',
  'COMPREHENSION',
  'COMPREHENSION',
  'OPERATION',
  'CALCULATION',
  'CORRECT',
].entries()) {
  test('Diagnóstico ' + (steps[index] ?? 'completo'), () => {
    const answers = steps.map((step, i) => ({
      step,
      choice: i >= index ? 1 : 0,
    }));
    assert.equal(clasificar(rubric, answers).finding, finding);
    assert.deepEqual(
      clasificar(rubric, answers.reverse()),
      clasificar(rubric, answers.slice().reverse()),
    );
  });
}
test('Un resultado aislado no identifica una causa', () => {
  assert.equal(
    clasificar(rubric, [{ step: 'calculation', choice: 1 }]).finding,
    'INSUFFICIENT',
  );
  assert.equal(planificar('CORRECT', 3).level, 3);
  assert.equal(planificar('OPERATION', 1).level, 1);
});
