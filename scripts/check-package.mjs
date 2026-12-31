// Verifica o pacote como quem instala o vê: empacota, extrai em um projeto
// temporário (offline) e compila um consumidor com `strict` e sem
// `skipLibCheck`. Use `--skip-build` quando o `dist` já estiver gerado.
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, '..');
const require = createRequire(import.meta.url);
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const tsc = require.resolve('typescript/bin/tsc', { paths: [root] });
const skipBuild = process.argv.includes('--skip-build');
const keepTarballIndex = process.argv.indexOf('--keep-tarball');
const keepTarball =
  keepTarballIndex >= 0 ? process.argv[keepTarballIndex + 1] : undefined;
const temp = mkdtempSync(join(tmpdir(), 'asaas-package-'));

function run(command, args, cwd, capture = false) {
  return execFileSync(command, args, {
    cwd,
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
    timeout: 180000,
    shell: process.platform === 'win32' && command === npm,
  });
}

function check() {
  if (keepTarballIndex >= 0 && !keepTarball) {
    throw new Error('Informe o caminho após --keep-tarball');
  }
  if (!skipBuild) {
    rmSync(join(root, 'dist'), { recursive: true, force: true });
    run(process.execPath, [tsc, '-p', 'tsconfig.build.json'], root);
    run(process.execPath, [join(scriptDir, 'build-esm.mjs')], root);
  }

  // --ignore-scripts: o build já rodou e o `prepare` mexeria nos hooks do git.
  const [packed] = JSON.parse(
    run(
      npm,
      ['pack', '--json', '--ignore-scripts', '--pack-destination', temp],
      root,
      true,
    ),
  );
  const tests = packed.files
    .map((file) => file.path)
    .filter((filePath) => filePath.split('/').includes('tests'));
  if (tests.length > 0) {
    throw new Error(`O pacote contém testes:\n${tests.join('\n')}`);
  }

  const tarball = join(temp, packed.filename);
  if (keepTarball) {
    copyFileSync(tarball, keepTarball);
  }

  const nodeModules = join(temp, 'node_modules');
  const pkgDir = join(nodeModules, 'asaas');
  mkdirSync(pkgDir, { recursive: true });
  run(
    'tar',
    ['-xzf', tarball, '--strip-components=1', '-C', pkgDir],
    temp,
  );

  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const linkType = process.platform === 'win32' ? 'junction' : 'dir';
  for (const dep of Object.keys(pkg.dependencies ?? {})) {
    symlinkSync(
      join(root, 'node_modules', dep),
      join(nodeModules, dep),
      linkType,
    );
  }

  writeFileSync(
    join(temp, 'package.json'),
    JSON.stringify({ name: 'asaas-consumer', private: true }),
  );
  const consumerSource = join(scriptDir, 'package-types', 'consumer.ts');
  for (const file of ['consumer.ts', 'consumer.cts', 'consumer.mts']) {
    copyFileSync(consumerSource, join(temp, file));
  }

  for (const [file, module, moduleResolution] of [
    ['consumer.ts', 'commonjs', 'node10'],
    ['consumer.cts', 'node16', 'node16'],
    ['consumer.mts', 'node16', 'node16'],
    ['consumer.ts', 'es2022', 'bundler'],
  ]) {
    console.log(`tsc --strict --skipLibCheck false (${file}, ${moduleResolution})`);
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

  copyFileSync(join(scriptDir, 'package-smoke.mjs'), join(temp, 'smoke.mjs'));
  run(process.execPath, ['smoke.mjs'], temp);
}

try {
  check();
  console.log('Pacote verificado.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  rmSync(temp, { recursive: true, force: true });
}
