/* eslint-disable @typescript-eslint/no-var-requires */
// Verifica o pacote como quem instala o vê: empacota, instala em um projeto
// temporário e compila um consumidor com `strict` e sem `skipLibCheck`.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.resolve(__dirname, '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const tsc = require.resolve('typescript/bin/tsc', { paths: [root] });
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'asaas-package-'));

function run(command, args, cwd) {
  execFileSync(command, args, {
    cwd,
    stdio: 'inherit',
    timeout: 180000,
    shell: process.platform === 'win32' && command === npm,
  });
}

function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(file) : [file];
  });
}

function check() {
  run(npm, ['run', 'build'], root);
  // --ignore-scripts: o build já rodou e o `prepare` mexeria nos hooks do git.
  run(npm, ['pack', '--ignore-scripts', '--pack-destination', temp], root);
  const tarball = fs.readdirSync(temp).find((file) => file.endsWith('.tgz'));

  fs.writeFileSync(
    path.join(temp, 'package.json'),
    JSON.stringify({ name: 'asaas-consumer', private: true }),
  );
  run(
    npm,
    ['install', '--no-audit', '--no-fund', '--ignore-scripts', `./${tarball}`],
    temp,
  );

  const dist = path.join(temp, 'node_modules', 'asaas', 'dist');
  const tests = listFiles(dist).filter((file) =>
    path.relative(dist, file).split(path.sep).includes('tests'),
  );
  if (tests.length > 0) {
    throw new Error(`O pacote contém testes:\n${tests.join('\n')}`);
  }

  const consumer = path.join(__dirname, 'package-types', 'consumer.ts');
  // `.mts` resolve a condição `import` de `exports`; `.cts`, a `require`.
  for (const extension of ['ts', 'mts', 'cts']) {
    fs.copyFileSync(consumer, path.join(temp, `consumer.${extension}`));
  }
  for (const [file, module, moduleResolution] of [
    ['consumer.ts', 'commonjs', 'node10'],
    ['consumer.cts', 'node16', 'node16'],
    ['consumer.mts', 'node16', 'node16'],
    ['consumer.ts', 'es2022', 'bundler'],
  ]) {
    console.log(`tsc --strict ${file} (${moduleResolution})`);
    run(
      process.execPath,
      [
        tsc,
        file,
        '--noEmit',
        '--strict',
        '--skipLibCheck',
        'false',
        '--target',
        'es2020',
        '--module',
        module,
        '--moduleResolution',
        moduleResolution,
      ],
      temp,
    );
  }

  // Pelo nome do pacote, como o consumidor faz: passa por `exports`.
  const checkClient = "new AsaasClient('key').payments.list";
  run(
    process.execPath,
    ['-e', `const { AsaasClient } = require('asaas'); ${checkClient}`],
    temp,
  );
  run(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `import { AsaasClient } from 'asaas'; ${checkClient}`,
    ],
    temp,
  );
  run(process.execPath, [path.join(__dirname, 'package-smoke.mjs')], temp);
}

try {
  check();
  console.log('Pacote verificado.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
