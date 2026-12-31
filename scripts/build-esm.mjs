// Gera a entrada ESM do pacote. Ela só reexporta o build CommonJS: com uma
// implementação única, `instanceof AsaasError` funciona mesmo quando um
// projeto usa `import` e uma dependência dele usa `require`.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const dist = new URL('../dist/', import.meta.url);
const names = Object.keys(createRequire(dist)('./index.js'))
  .filter((name) => name !== 'default')
  .sort();

writeFileSync(
  new URL('index.mjs', dist),
  [
    "import sdk from './index.js';",
    '',
    ...names.map((name) => `export const ${name} = sdk.${name};`),
    '',
  ].join('\n'),
);
writeFileSync(
  new URL('index.d.mts', dist),
  "export * from './index.js';\n",
);
