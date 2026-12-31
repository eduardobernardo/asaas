// Copiado e executado por scripts/check-package.mjs e pelo CI dentro de um
// projeto que tem o pacote instalado: carrega via `exports` por `import` e
// por `require` e faz uma chamada a um servidor local.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import * as esm from 'asaas';

const cjs = createRequire(import.meta.url)('asaas');

assert.deepEqual(
  Object.keys(esm).sort(),
  Object.keys(cjs).sort(),
  'import e require exportam nomes diferentes',
);
assert.equal(esm.AsaasError, cjs.AsaasError);

const server = createServer((request, response) => {
  response.writeHead(request.url === '/customers/1' ? 200 : 404, {
    'content-type': 'application/json',
  });
  response.end(JSON.stringify({ id: '1', errors: [{ code: 'not_found' }] }));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
try {
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  for (const { AsaasClient } of [esm, cjs]) {
    const asaas = new AsaasClient('key', { baseUrl });
    assert.equal((await asaas.customers.getById('1')).id, '1');
    await assert.rejects(asaas.customers.getById('2'), (error) => {
      assert.ok(error instanceof esm.AsaasError);
      assert.equal(error.status, 404);
      return true;
    });
  }
} finally {
  server.close();
}
console.log(`import e require funcionam no Node ${process.version}`);
