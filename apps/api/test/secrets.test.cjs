const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

test('F08 • archivos privados fuera del código y de Git', () => {
  const cwd = resolve(__dirname, '../../..');
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' });
  const privateFiles = [
    '.local/admin.key',
    '.local/grupo.pdf',
    'apps/api/.env',
    'apps/web/.env.local',
  ];
  assert.deepEqual(
    git('check-ignore', '--', ...privateFiles)
      .trim()
      .split(/\r?\n/),
    privateFiles,
  );
  const files = git('ls-files', '-co', '--exclude-standard', '-z')
    .split('\0')
    .filter(Boolean);
  const findings = [];
  for (const file of files) {
    if (
      /(^|\/)(\.local\/|\.env(?!\.example$)|[^/]+\.(?:pem|pfx|key)$)/.test(file)
    )
      findings.push(file);
    if (
      !/^(apps\/|docs\/|package\.json$)/.test(file) ||
      !/(\.(?:[cm]?[jt]sx?|py|prisma|json|sql|md)|\.env\.example)$/.test(file)
    )
      continue;
    const text = readFileSync(resolve(cwd, file), 'utf8');
    if (
      /BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|postgres(?:ql)?:\/\/[^\s:]+:(?!REEMPLAZAR@)[^\s@]+@|Bearer [a-f0-9]{64}|npm_[a-zA-Z0-9]{36}/.test(
        text,
      )
    )
      findings.push(file);
  }
  assert.deepEqual(
    findings,
    [],
    'Archivos que requieren revisión: ' + findings.join(', '),
  );
});
